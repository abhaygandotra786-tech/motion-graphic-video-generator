/* ============================================================
   Swishly — Asset Loader
   Auto-discovers files in /assets and registers them as templates,
   sounds, images, videos, fonts.
   ============================================================ */
(function (global) {
  'use strict';

  // The browser cannot list directory contents over plain HTTP(S).
  // Instead, we ask the dev server for a manifest the user maintains:
  //   /assets/manifest.json  → { lottie:[], videos:[], images:[], sounds:[], fonts:[] }
  // If the manifest is missing, we still try a small set of common filenames.

  var manifest = null;

  async function loadManifest() {
    try {
      var resp = await fetch('assets/manifest.json', { cache: 'no-cache' });
      if (resp.ok) {
        manifest = await resp.json();
        console.log('[Assets] Manifest loaded', manifest);
        return manifest;
      }
    } catch (e) {}
    // No manifest — try discovering common filenames
    manifest = await autoDiscover();
    return manifest;
  }

  // Try fetching common filenames in each folder. If they 200, they exist.
  async function autoDiscover() {
    var found = { lottie: [], videos: [], images: [], sounds: [], fonts: [] };

    // Best-effort: try a HEAD on the README to confirm the assets folder is reachable
    try {
      var ping = await fetch('assets/README.md', { method: 'HEAD' });
      if (!ping.ok) return found;
    } catch (e) { return found; }

    return found; // just return empty — real discovery requires manifest
  }

  // ---- Lottie ingestion ----
  async function loadLotties() {
    if (!manifest || !manifest.lottie) return 0;
    var H = SwishlyTemplates.helpers;
    var loaded = 0;
    for (var i = 0; i < manifest.lottie.length; i++) {
      var item = manifest.lottie[i];
      var url = typeof item === 'string' ? 'assets/lottie/' + item : 'assets/lottie/' + item.file;
      var name = typeof item === 'string'
        ? prettify(item.replace(/\.json$/i, ''))
        : (item.name || prettify(item.file));
      var category = (item && item.cat) || 'graphics';

      try {
        var resp = await fetch(url);
        if (!resp.ok) continue;
        var data = await resp.json();
        var id = 'asset-lottie-' + slug(name);
        // Use the existing Lottie template registration helper
        if (window.SwishlyLottie && SwishlyLottie.register) {
          SwishlyLottie.register(id, name, category, data);
        }
        // Also add to VideoMaker library so the composer can pick it
        if (window.SwishlyVideoMaker && SwishlyVideoMaker.library) {
          SwishlyVideoMaker.library.push({
            url: url,           // local path
            name: name,
            tags: (item && item.tags) || guessTags(name),
            cat: category,
            local: true,
            data: data           // pre-loaded JSON (skip re-fetch)
          });
        }
        loaded++;
      } catch (e) { console.warn('[Assets] lottie load failed:', url, e); }
    }
    return loaded;
  }

  // ---- Sound ingestion (replaces synthesized SFX if same name) ----
  async function loadSounds() {
    if (!manifest || !manifest.sounds) return 0;
    var loaded = 0;
    if (!window.SwishlySound) return 0;

    manifest.sounds.forEach(function (item) {
      var url = typeof item === 'string' ? 'assets/sounds/' + item : 'assets/sounds/' + item.file;
      var name = typeof item === 'string'
        ? slug(item.replace(/\.(mp3|wav|ogg)$/i, ''))
        : (item.name || slug(item.file));

      // Register as a custom SFX
      if (SwishlySound.registerCustom) {
        SwishlySound.registerCustom(name, url);
        loaded++;
      }
    });
    return loaded;
  }

  // ---- Font ingestion ----
  var loadedFontFamilies = [];
  async function loadFonts() {
    if (!manifest || !manifest.fonts) return 0;
    var loaded = 0;
    var styleEl = document.getElementById('asset-fonts') || document.createElement('style');
    styleEl.id = 'asset-fonts';
    var css = '';

    manifest.fonts.forEach(function (item) {
      var url = typeof item === 'string' ? 'assets/fonts/' + item : 'assets/fonts/' + item.file;
      url = url.split('/').map(function (seg, idx) { return idx === url.split('/').length - 1 ? encodeURIComponent(seg) : seg; }).join('/');
      var family = typeof item === 'string'
        ? prettify(item.replace(/\.(woff2|woff|ttf|otf)$/i, ''))
        : (item.family || prettify(item.file));
      css += '@font-face{font-family:"' + family + '";src:url("' + url + '") format("' +
        guessFontFormat(url) + '");font-display:swap;}\n';
      if (window.SwishlyTemplates && SwishlyTemplates.fonts) {
        SwishlyTemplates.fonts.push({ value: '"' + family + '", sans-serif', label: family });
      }
      loadedFontFamilies.push('"' + family + '", sans-serif');
      loaded++;
    });
    styleEl.textContent = css;
    if (!styleEl.parentNode) document.head.appendChild(styleEl);
    // Expose for templates to use
    if (window.SwishlyVideoMaker) SwishlyVideoMaker.assetFonts = loadedFontFamilies;
    return loaded;
  }

  // ---- Transitions ----
  function loadTransitions() {
    if (!manifest || !manifest.transitions) return 0;
    var list = manifest.transitions.map(function (item) {
      var file = typeof item === 'string' ? item : item.file;
      return 'assets/transitions/' + encodeURIComponent(file);
    });
    if (window.SwishlyVideoMaker) SwishlyVideoMaker.assetTransitions = list;
    return list.length;
  }

  // ---- Reels (background video reels for Reel Remix template) ----
  function loadReels() {
    if (!manifest || !manifest.reels) return 0;
    var reels = manifest.reels;
    if (!reels.length) return 0;
    // Inject reel filenames into the reel-remix template's schema
    var tpl = window.SwishlyTemplates && SwishlyTemplates.byId('reel-remix');
    if (tpl) {
      var reelField = tpl.schema.find(function (s) { return s.key === 'reelFile'; });
      if (reelField) {
        reelField.options = reels.map(function (item) {
          var file = typeof item === 'string' ? item : item.file;
          return { value: file, label: prettify(file) };
        });
      }
      // Set the first reel as default
      var firstFile = typeof reels[0] === 'string' ? reels[0] : reels[0].file;
      tpl.defaults.reelFile = firstFile;
    }
    // Also expose the list for the video-maker compose to use
    if (window.SwishlyVideoMaker) {
      SwishlyVideoMaker.assetReels = reels.map(function (item) {
        return typeof item === 'string' ? item : item.file;
      });
    }
    return reels.length;
  }

  // ---- Videos: register with VideoMaker so composer can pick them ----
  function loadVideos() {
    if (!manifest || !manifest.videos) return 0;
    var loaded = 0;
    if (!window.SwishlyVideoMaker || !SwishlyVideoMaker.registerAssetVideo) return 0;
    manifest.videos.forEach(function (item) {
      var file = typeof item === 'string' ? item : item.file;
      // Skip green-screen / VFX overlay clips — they look bad as standalone scenes
      if (window.SwishlyChromaKey && SwishlyChromaKey.isGreenScreen(file)) {
        console.log('[Assets] skipping green-screen clip:', file);
        return;
      }
      var url = 'assets/videos/' + encodeURIComponent(file);
      var name = typeof item === 'string' ? prettify(file) : (item.name || prettify(file));
      var cat = (item && item.cat) || 'graphics';
      var tags = (item && item.tags) || guessTags(name);
      SwishlyVideoMaker.registerAssetVideo({ url: url, name: name, cat: cat, tags: tags });
      loaded++;
    });
    return loaded;
  }

  function loadImages() {
    if (!manifest || !manifest.images) return 0;
    var loaded = 0;
    if (!window.SwishlyVideoMaker || !SwishlyVideoMaker.registerAssetImage) return 0;
    manifest.images.forEach(function (item) {
      var file = typeof item === 'string' ? item : item.file;
      var url = 'assets/images/' + encodeURIComponent(file);
      var name = typeof item === 'string' ? prettify(file) : (item.name || prettify(file));
      SwishlyVideoMaker.registerAssetImage({
        url: url, name: name,
        cat: (item && item.cat) || 'graphics',
        tags: (item && item.tags) || guessTags(name)
      });
      loaded++;
    });
    return loaded;
  }

  // ---- Images: keep getImages helper for editor use ----
  function getImages() {
    if (!manifest || !manifest.images) return [];
    return manifest.images.map(function (item) {
      var file = typeof item === 'string' ? item : item.file;
      return {
        name: typeof item === 'string' ? prettify(item) : (item.name || prettify(file)),
        url: 'assets/images/' + file
      };
    });
  }

  // ---- Videos: expose paths ----
  function getVideos() {
    if (!manifest || !manifest.videos) return [];
    return manifest.videos.map(function (item) {
      var file = typeof item === 'string' ? item : item.file;
      return {
        name: typeof item === 'string' ? prettify(item) : (item.name || prettify(file)),
        url: 'assets/videos/' + file,
        loop: item && item.loop !== false
      };
    });
  }

  // ---- Helpers ----
  function prettify(s) {
    return s.replace(/[-_]/g, ' ').replace(/\.[^.]+$/, '').trim();
  }
  function slug(s) {
    return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  }
  function guessFontFormat(url) {
    if (/\.woff2$/i.test(url)) return 'woff2';
    if (/\.woff$/i.test(url)) return 'woff';
    if (/\.ttf$/i.test(url)) return 'truetype';
    if (/\.otf$/i.test(url)) return 'opentype';
    return 'woff2';
  }
  function guessTags(name) {
    var t = name.toLowerCase().split(/[\s_-]+/).filter(function (w) { return w.length >= 3; });
    return t;
  }

  // ---- Init: load everything in parallel ----
  async function init() {
    await loadManifest();
    if (!manifest) return;
    var results = await Promise.all([
      loadLotties(),
      loadSounds(),
      loadFonts(),
      Promise.resolve(loadVideos()),
      Promise.resolve(loadImages()),
      Promise.resolve(loadReels()),
      Promise.resolve(loadTransitions())
    ]);
    var lotties = results[0];
    var sounds = results[1];
    var fonts = results[2];
    var videos = results[3];
    var imgs = results[4];
    var reels = results[5];
    var trans = results[6];
    var totalAssets = lotties + sounds + fonts + videos + imgs + reels + trans;
    if (totalAssets > 0) {
      console.log('[Assets] loaded', { lotties: lotties, videos: videos, images: imgs, sounds: sounds, fonts: fonts, reels: reels, transitions: trans });
      if (window.SwishlyEditor && SwishlyEditor.toast) {
        SwishlyEditor.toast(totalAssets + ' assets · ' + videos + ' clips · ' + fonts + ' fonts · ' + sounds + ' sounds', 'success');
      }
    }
  }

  global.SwishlyAssets = {
    init: init,
    getImages: getImages,
    getVideos: getVideos,
    getManifest: function () { return manifest; }
  };

  // Auto-init after page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
