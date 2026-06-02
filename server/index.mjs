// Local web server for the Motion Graphic Video Generator.
//
// - Serves a simple UI to type a script, pick a format, and generate a video.
// - Renders on demand using Remotion's programmatic API.
// - Lets you download (or preview) any rendered video.
//
// Runs on http://localhost:3002 and binds to localhost only, so it is not
// exposed to your network. There is no authentication by design (local use).
import http from "node:http";
import { readFile, readdir, mkdir, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { selectComposition, renderMedia } from "@remotion/renderer";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "out");
const ENTRY = path.join(ROOT, "src", "index.ts");
const PORT = 3002;

await mkdir(OUT_DIR, { recursive: true });

// Bundle once and reuse for every render (bundling is the slow part).
let bundlePromise = null;
const getBundle = () => {
  if (!bundlePromise) {
    console.log("Bundling project (first render only, please wait)...");
    bundlePromise = bundle({
      entryPoint: ENTRY,
      // Keep webpack overrides default.
    });
  }
  return bundlePromise;
};

const send = (res, status, body, headers = {}) => {
  res.writeHead(status, { "Cache-Control": "no-store", ...headers });
  res.end(body);
};

const sanitizeName = (name) =>
  (name || "video")
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "video";

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 5_000_000) reject(new Error("Body too large"));
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });

// Render a video for a given script + format + template, return the filename.
// Renders are serialized (one at a time) and retried once if the headless
// browser drops mid-render (ECONNRESET / crash under load).
const doRender = async ({ inputProps, compositionId, outputLocation }) => {
  const serveUrl = await getBundle();
  const composition = await selectComposition({
    serveUrl,
    id: compositionId,
    inputProps,
    timeoutInMilliseconds: 120000,
  });

  await renderMedia({
    composition,
    serveUrl,
    codec: "h264",
    outputLocation,
    inputProps,
    timeoutInMilliseconds: 120000,
    // Limit parallel browser tabs so we don't exhaust memory and crash Chrome.
    concurrency: 2,
    onProgress: ({ progress }) => {
      process.stdout.write(`\r  ${Math.round(progress * 100)}%   `);
    },
  });
};

const isTransientBrowserError = (err) => {
  const msg = String(err?.message || err);
  return (
    msg.includes("ECONNRESET") ||
    msg.includes("ECONNREFUSED") ||
    msg.includes("close browser") ||
    msg.includes("Target closed") ||
    msg.includes("Protocol error") ||
    msg.includes("Navigation failed") ||
    msg.includes("socket hang up")
  );
};

// Serialize renders: only one render runs at a time. Concurrent renders spawn
// competing Chrome instances and are the main cause of ECONNRESET crashes.
let renderChain = Promise.resolve();
const queueRender = (job) => {
  const run = renderChain.then(job, job);
  // Keep the chain alive even if a job rejects.
  renderChain = run.catch(() => {});
  return run;
};

const renderVideo = ({ script, format, name, template }) =>
  queueRender(async () => {
    const compositionId = format === "reel" ? "Reel" : "YouTube";
    const inputProps = { script, format, template: template || "bold" };
    const fileName = `${sanitizeName(name)}-${format}-${Date.now()}.mp4`;
    const outputLocation = path.join(OUT_DIR, fileName);

    console.log(`Rendering ${compositionId} (${inputProps.template}) -> ${fileName}`);

    try {
      await doRender({ inputProps, compositionId, outputLocation });
    } catch (err) {
      if (isTransientBrowserError(err)) {
        console.warn(`\nRender hit a transient browser error, retrying once...`);
        await new Promise((r) => setTimeout(r, 1500));
        await doRender({ inputProps, compositionId, outputLocation });
      } else {
        throw err;
      }
    }

    process.stdout.write("\n");
    return fileName;
  });

const listVideos = async () => {
  try {
    const files = await readdir(OUT_DIR);
    const mp4s = files.filter((f) => f.endsWith(".mp4"));
    const withTimes = await Promise.all(
      mp4s.map(async (f) => {
        const s = await stat(path.join(OUT_DIR, f));
        return { name: f, size: s.size, mtime: s.mtimeMs };
      })
    );
    return withTimes.sort((a, b) => b.mtime - a.mtime);
  } catch {
    return [];
  }
};

const serveFile = (res, filePath, download) => {
  const fileName = path.basename(filePath);
  const headers = {
    "Content-Type": "video/mp4",
    "Cache-Control": "no-store",
  };
  if (download) {
    headers["Content-Disposition"] = `attachment; filename="${fileName}"`;
  }
  res.writeHead(200, headers);
  const stream = createReadStream(filePath);
  stream.pipe(res);
  stream.on("error", () => send(res, 500, "Read error"));
};

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const pathname = decodeURIComponent(url.pathname);

    // Home page
    if (req.method === "GET" && pathname === "/") {
      const html = await readFile(path.join(__dirname, "ui.html"), "utf8");
      return send(res, 200, html, { "Content-Type": "text/html; charset=utf-8" });
    }

    // List rendered videos
    if (req.method === "GET" && pathname === "/api/videos") {
      const videos = await listVideos();
      return send(res, 200, JSON.stringify(videos), {
        "Content-Type": "application/json",
      });
    }

    // List available templates (kept in sync with src/templates.ts)
    if (req.method === "GET" && pathname === "/api/templates") {
      const templates = [
        { id: "bold", label: "Bold Punch", description: "Heavy condensed type, high energy." },
        { id: "elegant", label: "Elegant Editorial", description: "Serif headings, airy and premium." },
        { id: "corporate", label: "Clean Corporate", description: "Crisp sans-serif, cool tones, data-friendly." },
        { id: "minimal", label: "Minimal Mono", description: "Monochrome, restrained, lots of space." },
        { id: "sport", label: "Sport Headline", description: "Tall condensed caps, warm punch." },
      ];
      return send(res, 200, JSON.stringify(templates), {
        "Content-Type": "application/json",
      });
    }

    // Render a new video
    if (req.method === "POST" && pathname === "/api/render") {
      const body = await readBody(req);
      const { script, format, name, template } = JSON.parse(body || "{}");
      if (!script || !script.trim()) {
        return send(res, 400, JSON.stringify({ error: "Script is required" }), {
          "Content-Type": "application/json",
        });
      }
      const fmt = format === "reel" ? "reel" : "youtube";
      const fileName = await renderVideo({
        script,
        format: fmt,
        name,
        template,
      });
      return send(
        res,
        200,
        JSON.stringify({
          file: fileName,
          preview: `/out/${fileName}`,
          download: `/download/${fileName}`,
        }),
        { "Content-Type": "application/json" }
      );
    }

    // Preview (inline) or download (attachment) a rendered file
    if (
      req.method === "GET" &&
      (pathname.startsWith("/out/") || pathname.startsWith("/download/"))
    ) {
      const download = pathname.startsWith("/download/");
      const fileName = path.basename(pathname);
      const filePath = path.join(OUT_DIR, fileName);
      // Prevent path traversal: resolved path must stay inside OUT_DIR.
      if (!filePath.startsWith(OUT_DIR) || !fileName.endsWith(".mp4")) {
        return send(res, 400, "Bad request");
      }
      try {
        await stat(filePath);
      } catch {
        return send(res, 404, "Not found");
      }
      return serveFile(res, filePath, download);
    }

    send(res, 404, "Not found");
  } catch (err) {
    console.error(err);
    send(res, 500, JSON.stringify({ error: String(err?.message || err) }), {
      "Content-Type": "application/json",
    });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`\nMotion Graphic Video Generator running:`);
  console.log(`  http://localhost:${PORT}\n`);
});
