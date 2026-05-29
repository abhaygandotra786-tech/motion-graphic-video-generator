// Quick Node.js script to auto-build manifest.json from /assets contents
// Run with: node _build_manifest.js
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const VID_DIR = path.join(ROOT, 'videos');
const IMG_DIR = path.join(ROOT, 'images');
const SND_DIR = path.join(ROOT, 'sounds');
const FONT_DIR = path.join(ROOT, 'fonts');
const LOTTIE_DIR = path.join(ROOT, 'lottie');
const REELS_DIR = path.join(ROOT, 'reels');
const TRANS_DIR = path.join(ROOT, 'transitions');

// ---- Smart tag dictionary (filename token → keyword tags) ----
const TAG_RULES = [
  { match: /access|card|key|lock|secure|login/i, cat: 'ui', tags: ['access','security','login','key','card','unlock','enter'] },
  { match: /ad|advert|market|brand|business/i, cat: 'launch', tags: ['ad','marketing','brand','promo','business','launch'] },
  { match: /angel|baby|cute|innocent/i, cat: 'graphics', tags: ['baby','cute','sweet','innocent','angel'] },
  { match: /arrow|target|bullseye|aim|bow/i, cat: 'graphics', tags: ['arrow','target','goal','aim','focus','speed','direction'] },
  { match: /ayurveda|yoga|wellness|health|medical|calm|peace/i, cat: 'graphics', tags: ['health','wellness','calm','healing','peace','medical'] },
  { match: /bait|trap|catch|hunt/i, cat: 'graphics', tags: ['bait','trap','catch','hunt','clickbait'] },
  { match: /balance|scale|weigh|fair/i, cat: 'graphics', tags: ['balance','scale','fair','equal','choice','decision'] },
  { match: /ball|bounce|jump|run|sport/i, cat: 'graphics', tags: ['ball','bounce','sport','energy','play','run'] },
  { match: /bowling|strike|pin/i, cat: 'graphics', tags: ['bowl','strike','game','play','knock'] },
  { match: /book|study|read|learn|edu|shelf/i, cat: 'graphics', tags: ['book','learn','study','education','knowledge','read'] },
  { match: /domino|fall|cascade|chain/i, cat: 'graphics', tags: ['domino','fall','chain','cascade','sequence','effect'] },
  { match: /building|tower|home|house|castle|architect/i, cat: 'graphics', tags: ['building','home','structure','foundation','architecture'] },
  { match: /candle|fire|flame|burn|light/i, cat: 'graphics', tags: ['fire','flame','warmth','candle','light'] },
  { match: /car|race|speed|fast|drive|vehicle/i, cat: 'graphics', tags: ['speed','fast','race','car','drive','quick'] },
  { match: /character|select|person|people/i, cat: 'graphics', tags: ['person','character','people','choose','select'] },
  { match: /chess|checkmate|game|strategy/i, cat: 'graphics', tags: ['game','play','strategy','win','chess','smart'] },
  { match: /chemistry|atom|science|chem|tech/i, cat: 'ui', tags: ['tech','science','chemistry','experiment'] },
  { match: /cherry|tree|nature|leaf|plant|grow/i, cat: 'graphics', tags: ['nature','tree','growth','organic','plant','grow'] },
  { match: /choice|option|select|decide/i, cat: 'graphics', tags: ['choice','option','decision','select','pick'] },
  { match: /circle|loop|round|orbit/i, cat: 'graphics', tags: ['circle','loop','round','complete','infinite','cycle'] },
  { match: /click|button|press|tap/i, cat: 'ui', tags: ['click','tap','button','interact','action'] },
  { match: /celebration|celebrate|party|firework|confetti/i, cat: 'graphics', tags: ['celebrate','party','win','milestone','success'] },
  { match: /breaking|border|break/i, cat: 'graphics', tags: ['break','barrier','overcome','breakthrough'] },
  { match: /neon|glow|effect|vfx/i, cat: 'graphics', tags: ['neon','glow','light','effect','cyber','vfx'] },
  { match: /pie|chart|graph/i, cat: 'data', tags: ['pie','chart','data','stats','percent','share'] },
  { match: /string|wire|line|connection/i, cat: 'graphics', tags: ['line','wire','connection','link','minimal'] },
  { match: /motion|animation/i, cat: 'graphics', tags: ['motion','animation','dynamic'] },
  { match: /note|bad/i, cat: 'graphics', tags: ['note','wrong','warn','danger','fail'] },
  { match: /balance/i, cat: 'graphics', tags: ['balance','equal','choice'] }
];

function pretty(s) {
  return s.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildEntry(file, dir) {
  const lower = file.toLowerCase();
  let cat = 'graphics';
  let tags = [];
  for (const r of TAG_RULES) {
    if (r.match.test(lower)) {
      cat = r.cat;
      tags = tags.concat(r.tags);
    }
  }
  // Add filename tokens as fallback tags
  const tokens = pretty(file).toLowerCase().split(/\s+/).filter(t => t.length >= 3 && !/\d/.test(t));
  tags = Array.from(new Set(tags.concat(tokens)));
  return { file, name: pretty(file), cat, tags };
}

function listFiles(dir, exts) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter(f => exts.some(e => f.toLowerCase().endsWith(e)))
    .sort();
}

const videos = listFiles(VID_DIR, ['.mp4', '.webm', '.mov']);
const images = listFiles(IMG_DIR, ['.png', '.jpg', '.jpeg', '.svg', '.webp']);
const sounds = listFiles(SND_DIR, ['.mp3', '.wav', '.ogg']);
const fonts  = listFiles(FONT_DIR, ['.woff2', '.woff', '.ttf', '.otf']);
const lottie = listFiles(LOTTIE_DIR, ['.json']);
const reels  = listFiles(REELS_DIR, ['.mp4', '.webm']);
const transitions = listFiles(TRANS_DIR, ['.mp4', '.webm']);

const manifest = {
  _comment: 'Auto-generated by _build_manifest.js. Re-run after adding/removing files.',
  videos: videos.map(f => buildEntry(f, 'videos')),
  images: images.map(f => buildEntry(f, 'images')),
  sounds: sounds.map(f => ({ file: f, name: pretty(f) })),
  fonts:  fonts.map(f => ({ file: f, family: pretty(f) })),
  lottie: lottie.map(f => buildEntry(f, 'lottie')),
  reels:  reels.map(f => ({ file: f, name: pretty(f) })),
  transitions: transitions.map(f => ({ file: f, name: pretty(f) }))
};

fs.writeFileSync(path.join(ROOT, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('Manifest built:');
console.log('  videos:', videos.length);
console.log('  images:', images.length);
console.log('  sounds:', sounds.length);
console.log('  fonts:', fonts.length);
console.log('  lottie:', lottie.length);
console.log('  reels:', reels.length);
console.log('  transitions:', transitions.length);
