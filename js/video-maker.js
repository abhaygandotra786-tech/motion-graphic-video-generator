/* ============================================================
   Swishly — Video Maker
   Composes multi-scene motion graphic videos from text prompts.
   Each scene = Lottie + text overlay + background + transition.
   ============================================================ */
(function (global) {
  'use strict';

  // ============================================================
   // LOTTIE LIBRARY — verified URLs tagged with rich keywords
   // ============================================================
  var LIBRARY = [
    // === SUCCESS / WIN / GROWTH ===
    { url: 'https://assets10.lottiefiles.com/packages/lf20_pwohahvd.json', name: 'Success Check', tags: ['success','done','complete','approved','correct','win','check','tick','yes','accept'], cat: 'graphics' },
    { url: 'https://assets1.lottiefiles.com/packages/lf20_zw0djhar.json', name: 'Trophy', tags: ['trophy','win','winner','champion','first','goal','achievement','success','prize','award'], cat: 'graphics' },
    { url: 'https://assets10.lottiefiles.com/packages/lf20_zw0djhar.json', name: 'Trophy 2', tags: ['trophy','win','winner','champion','goal','achievement'], cat: 'graphics' },
    { url: 'https://assets1.lottiefiles.com/packages/lf20_obhph3sh.json', name: 'Confetti Burst', tags: ['confetti','celebrate','win','party','achievement','milestone','success'], cat: 'graphics' },
    { url: 'https://assets3.lottiefiles.com/packages/lf20_w51pcehl.json', name: 'Bar Chart Growth', tags: ['chart','growth','data','stats','metric','number','revenue','increase','up','progress'], cat: 'data' },

    // === MONEY / FINANCE ===
    { url: 'https://assets1.lottiefiles.com/packages/lf20_p8bfn5to.json', name: 'Money Falling', tags: ['money','cash','rich','dollar','wealth','income','revenue','profit','earnings','finance'], cat: 'money' },
    { url: 'https://assets1.lottiefiles.com/packages/lf20_dews3j6m.json', name: 'Shopping Cart', tags: ['shop','buy','cart','ecommerce','purchase','order','retail','sale'], cat: 'money' },
    { url: 'https://assets1.lottiefiles.com/packages/lf20_qjosmr4w.json', name: 'Discount Tag', tags: ['discount','sale','offer','deal','price','promo','coupon','save'], cat: 'money' },

    // === SOCIAL / LOVE / EMOTION ===
    { url: 'https://assets5.lottiefiles.com/packages/lf20_jbrw3hcz.json', name: 'Heart Beat', tags: ['heart','love','romance','valentine','care','passion','beat','pulse','emotion'], cat: 'social' },
    { url: 'https://assets10.lottiefiles.com/packages/lf20_jcikwtux.json', name: 'Like Button', tags: ['like','heart','social','engagement','follow','tap','thumb','approve'], cat: 'social' },
    { url: 'https://assets3.lottiefiles.com/packages/lf20_2znxgjyt.json', name: 'Star Rating', tags: ['star','rating','review','5star','rate','feedback','quality','best'], cat: 'social' },
    { url: 'https://assets1.lottiefiles.com/packages/lf20_b88nh30c.json', name: 'Camera Capture', tags: ['camera','photo','picture','capture','snap','shot','image','flash'], cat: 'social' },

    // === LAUNCH / ROCKET / GROWTH ===
    { url: 'https://assets1.lottiefiles.com/packages/lf20_qm8eqzse.json', name: 'Rocket Launch', tags: ['rocket','launch','startup','space','blast','liftoff','mission','fast','boost','grow'], cat: 'launch' },
    { url: 'https://assets1.lottiefiles.com/packages/lf20_pojzngga.json', name: 'Plane Flying', tags: ['plane','fly','travel','airplane','journey','adventure','vacation','trip'], cat: 'launch' },

    // === UI / TECH / DIGITAL ===
    { url: 'https://assets1.lottiefiles.com/packages/lf20_kkflmtur.json', name: 'Loading Spinner', tags: ['loading','wait','spinner','process','progress','syncing','buffer'], cat: 'ui' },
    { url: 'https://assets1.lottiefiles.com/packages/lf20_xlmz9xwm.json', name: 'Loading Dots', tags: ['loading','dots','typing','wait','process','thinking'], cat: 'ui' },
    { url: 'https://assets10.lottiefiles.com/packages/lf20_uwR49r.json', name: 'Notification Bell', tags: ['notification','alert','bell','message','reminder','ping','update','news'], cat: 'ui' },
    { url: 'https://assets1.lottiefiles.com/packages/lf20_2cwDXD.json', name: 'Email Send', tags: ['email','send','mail','message','newsletter','communication','letter'], cat: 'ui' },
    { url: 'https://assets3.lottiefiles.com/packages/lf20_ofa3xwo7.json', name: 'Search Magnifier', tags: ['search','find','look','discover','explore','magnify','query','google'], cat: 'ui' },
    { url: 'https://assets3.lottiefiles.com/packages/lf20_yzoqyyqf.json', name: 'Phone Ringing', tags: ['phone','call','ring','contact','support','dial','mobile','telephone'], cat: 'ui' },
    { url: 'https://assets10.lottiefiles.com/packages/lf20_szviypry.json', name: 'Calendar Date', tags: ['calendar','date','schedule','event','time','appointment','day','meeting'], cat: 'ui' },
    { url: 'https://assets1.lottiefiles.com/packages/lf20_sk5h1kfn.json', name: 'WiFi Connecting', tags: ['wifi','connect','signal','network','internet','online','connection'], cat: 'ui' },
    { url: 'https://assets1.lottiefiles.com/packages/lf20_iwmd6pyr.json', name: 'Pulse Wave', tags: ['pulse','wave','signal','heartbeat','vital','medical','sound'], cat: 'graphics' },
    { url: 'https://assets1.lottiefiles.com/packages/lf20_rwq6ciql.json', name: 'Email Notify', tags: ['email','notification','inbox','message','alert','news'], cat: 'ui' },
    { url: 'https://assets10.lottiefiles.com/packages/lf20_jR229r.json', name: 'Document Scan', tags: ['document','file','scan','paper','contract','report','pdf'], cat: 'ui' },
    { url: 'https://assets10.lottiefiles.com/packages/lf20_5tkzkblw.json', name: 'Speech Bubble', tags: ['chat','message','speech','talk','conversation','bubble','comment'], cat: 'ui' },
    { url: 'https://assets10.lottiefiles.com/packages/lf20_t9gkkhz4.json', name: 'Tech Network', tags: ['tech','network','data','digital','connect','ai','code','algorithm'], cat: 'ui' },
    { url: 'https://assets10.lottiefiles.com/packages/lf20_3rwasyjy.json', name: 'AI Robot', tags: ['ai','robot','tech','artificial','intelligence','machine','automation','future'], cat: 'graphics' },

    // === LIGHTNING / ENERGY / POWER ===
    { url: 'https://assets10.lottiefiles.com/packages/lf20_x62chJ.json', name: 'Lightning Bolt', tags: ['lightning','electric','energy','power','fast','speed','quick','bolt','strike'], cat: 'graphics' },
    { url: 'https://assets1.lottiefiles.com/packages/lf20_3vbOcw.json', name: 'Coffee Steam', tags: ['coffee','morning','warm','drink','cafe','energy','steam','wake'], cat: 'graphics' },
    { url: 'https://assets10.lottiefiles.com/packages/lf20_ystsffqy.json', name: 'Music Notes', tags: ['music','sound','audio','song','melody','play','listen','beat','note'], cat: 'graphics' },

    // === GLOBE / WORLD / CONNECT ===
    { url: 'https://assets10.lottiefiles.com/packages/lf20_x17ybolp.json', name: 'Globe Spinning', tags: ['globe','world','earth','global','international','travel','planet'], cat: 'graphics' },
    { url: 'https://assets10.lottiefiles.com/packages/lf20_h4th9ofg.json', name: 'World Map', tags: ['world','map','global','location','region','country','earth'], cat: 'graphics' },

    // === LOGO / BRAND ===
    { url: 'https://assets10.lottiefiles.com/packages/lf20_jhlaooj5.json', name: 'Animated Logo', tags: ['logo','brand','identity','reveal','intro','company'], cat: 'logo' },

    // === DECORATIVE ===
    { url: 'https://assets3.lottiefiles.com/packages/lf20_4kx2q32n.json', name: 'Geometric Shapes', tags: ['shapes','geometric','abstract','pattern','decoration','minimal','art'], cat: 'graphics' },
    { url: 'https://assets10.lottiefiles.com/packages/lf20_2znxgjyt.json', name: 'Sparkle Stars', tags: ['sparkle','star','magic','shine','glow','glitter','effect','decoration'], cat: 'graphics' }
  ];

  // ============================================================
  // Asset Library — videos + images registered from /assets manifest
  // ============================================================
  var ASSET_VIDEOS = [];   // [{ url, name, cat, tags }]
  var ASSET_IMAGES = [];

  function registerAssetVideo(item) { ASSET_VIDEOS.push(item); }
  function registerAssetImage(item) { ASSET_IMAGES.push(item); }

  function scoreAsset(item, keywords) {
    var s = 0;
    keywords.forEach(function (kw) {
      kw = kw.toLowerCase();
      if (item.name.toLowerCase().indexOf(kw) !== -1) s += 5;
      if (item.tags) item.tags.forEach(function (tag) {
        if (tag === kw) s += 4;
        else if (tag.indexOf(kw) !== -1 || kw.indexOf(tag) !== -1) s += 2;
      });
    });
    return s;
  }

  function pickAssetVideo(keywords, exclude) {
    exclude = exclude || [];
    var scored = ASSET_VIDEOS.map(function (item) {
      return { item: item, score: scoreAsset(item, keywords) };
    }).filter(function (x) { return x.score > 0 && exclude.indexOf(x.item.url) === -1; });
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored[0] ? scored[0].item : null;
  }

  var loaded = false;
  var lottieCache = {}; // url → JSON data

  // Load a Lottie JSON (cached)
  async function loadLottie(url) {
    if (lottieCache[url]) return lottieCache[url];
    try {
      var resp = await fetch(url);
      if (!resp.ok) return null;
      var data = await resp.json();
      lottieCache[url] = data;
      return data;
    } catch (e) { return null; }
  }

  // Score a Lottie against keywords
  function scoreLottie(item, keywords) {
    var s = 0;
    keywords.forEach(function (kw) {
      kw = kw.toLowerCase();
      if (item.name.toLowerCase().indexOf(kw) !== -1) s += 5;
      item.tags.forEach(function (tag) {
        if (tag === kw) s += 4;
        else if (tag.indexOf(kw) !== -1 || kw.indexOf(tag) !== -1) s += 2;
      });
    });
    return s;
  }

  // Pick best Lottie(s) for given keywords (no duplicates across scenes)
  function pickLotties(keywords, count, exclude) {
    exclude = exclude || [];
    var scored = LIBRARY.map(function (item) {
      return { item: item, score: scoreLottie(item, keywords) };
    });
    scored.sort(function (a, b) { return b.score - a.score; });
    var picks = [];
    for (var i = 0; i < scored.length && picks.length < count; i++) {
      if (exclude.indexOf(scored[i].item.url) !== -1) continue;
      // Prefer ones with score > 0; allow zero-score as fallback
      picks.push(scored[i].item);
    }
    return picks;
  }

  // Split prompt into scenes
  function splitScenes(prompt) {
    // Try: explicit scene markers first
    var sceneMarkers = prompt.match(/(?:scene\s*\d+\s*[:\-]\s*[^\n.]+|\d+\)\s*[^\n.]+)/gi);
    if (sceneMarkers && sceneMarkers.length >= 2) {
      return sceneMarkers.map(function (s) {
        return s.replace(/^scene\s*\d+\s*[:\-]\s*/i, '').replace(/^\d+\)\s*/, '').trim();
      });
    }

    // Quoted strings → individual scenes
    var quoted = [];
    var qm; var qre = /["“”']([^"“”']{4,120})["“”']/g;
    while ((qm = qre.exec(prompt)) !== null) quoted.push(qm[1].trim());
    if (quoted.length >= 2) return quoted.slice(0, 5);

    // Sentences
    var sents = prompt.split(/(?<=[.!?])\s+|\n+/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 4; });
    if (sents.length >= 2) return sents.slice(0, 5);

    // Bullet/dash separated
    var bullets = prompt.split(/[\n,;]/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 4; });
    if (bullets.length >= 2) return bullets.slice(0, 5);

    return [prompt.trim()];
  }

  // Extract keywords from a sentence
  function extractKeywords(sentence) {
    var STOP = ['the','a','an','of','to','in','on','at','for','with','and','or','but','is','are','was','were','be','will','that','this','it','as','by','from','your','my','our','their','his','her','its'];
    return sentence.toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(function (w) { return w.length >= 3 && STOP.indexOf(w) === -1; });
  }

  // Detect overall theme/mood — only affects ACCENT color now (bg is always black or white)
  var THEME_HINTS = {
    money:   ['money','cash','dollar','rich','wealth','revenue','profit','sale','buy','income','finance','invest','business'],
    success: ['success','win','grow','achieve','goal','milestone','best','top','dream','victor','champion'],
    love:    ['love','heart','romance','passion','care','wedding','valentine','beloved'],
    tech:    ['tech','code','ai','digital','data','algorithm','app','software','coding','developer'],
    motivate:['motivat','inspir','effort','consist','persist','dream','goal','grind','hustle','journey','progress'],
    travel:  ['travel','journey','adventure','plane','globe','world','vacation','explore'],
    party:   ['party','celebrate','birthday','event','confetti','wedding','anniversary'],
    speed:   ['fast','speed','quick','rapid','instant','lightning','rocket','blast'],
    calm:    ['calm','peace','meditat','sleep','focus','wellness','zen','relax'],
    danger:  ['warn','danger','urgent','stop','critical','mistake','fail','risk']
  };
  function detectTheme(prompt) {
    var p = prompt.toLowerCase();
    var best = 'success', bestScore = 0;
    Object.keys(THEME_HINTS).forEach(function (k) {
      var s = 0;
      THEME_HINTS[k].forEach(function (w) { if (p.indexOf(w) !== -1) s += w.length; });
      if (s > bestScore) { bestScore = s; best = k; }
    });
    return best;
  }
  // Pure black/white palettes — only the accent changes per theme
  var THEME_PALETTES = {
    money:   { mode: 'dark',  bg: '#000000', a1: '#34d399', a2: '#fbbf24', text: '#ffffff' },
    success: { mode: 'dark',  bg: '#000000', a1: '#a78bfa', a2: '#f472b6', text: '#ffffff' },
    love:    { mode: 'dark',  bg: '#000000', a1: '#fb7185', a2: '#facc15', text: '#ffffff' },
    tech:    { mode: 'dark',  bg: '#000000', a1: '#22d3ee', a2: '#a78bfa', text: '#ffffff' },
    motivate:{ mode: 'dark',  bg: '#000000', a1: '#fb7185', a2: '#fbbf24', text: '#ffffff' },
    travel:  { mode: 'dark',  bg: '#000000', a1: '#0ea5e9', a2: '#a7f3d0', text: '#ffffff' },
    party:   { mode: 'dark',  bg: '#000000', a1: '#f472b6', a2: '#fbbf24', text: '#ffffff' },
    speed:   { mode: 'dark',  bg: '#000000', a1: '#22d3ee', a2: '#fbbf24', text: '#ffffff' },
    calm:    { mode: 'light', bg: '#fafafa', a1: '#0ea5e9', a2: '#737373', text: '#0a0a0a' },
    danger:  { mode: 'dark',  bg: '#000000', a1: '#ef4444', a2: '#fbbf24', text: '#ffffff' }
  };

  // ============================================================
  // SCENE MATCHERS — match scene text to a hand-crafted template
  // ============================================================

  // Title-case a sentence and trim length (PRESERVE original casing)
  function makeTitle(sentence, maxWords) {
    var clean = sentence.replace(/^[^a-z0-9]+/i, '').replace(/[.,;:!?]+$/, '');
    var words = clean.split(/\s+/).slice(0, maxWords || 8);
    var result = words.join(' ');
    // Sentence case: capitalize only the first letter, keep others lowercase
    return result.charAt(0).toUpperCase() + result.slice(1).toLowerCase();
  }

  var TEMPLATE_MATCHERS = [
    // High specificity matchers (must score high)
    { id: 'phone-battery',     re: /battery|charging|0%.*100%|persist.*achieve/i },
    { id: 'countdown',         re: /countdown|timer|starts in|launch in \d/i },
    { id: 'logo-reveal',       re: /\blogo\b|brand reveal|brand intro/i },
    { id: 'bar-chart',         re: /bar chart|graph|growth chart|monthly|quarterly/i },
    { id: 'stats-grid',        re: /\bstats\b|kpi|metrics|four numbers|dashboard/i },
    { id: 'pricing-card',      re: /pricing|price card|subscription|tier/i },
    { id: 'audio-viz',         re: /music|song|now playing|spotify|audio/i },
    { id: 'phone-messages',    re: /imessage|chat bubble|sms|text conversation/i },
    { id: 'lower-third',       re: /lower third|name tag|caption|speaker/i },
    { id: 'glitch-hook',       re: /glitch|cyberpunk|hack|stop scroll/i },
    { id: 'particle-burst',    re: /explosion|burst|boom|fireworks/i },
    { id: 'money-counter',     re: /\$\d|revenue|earnings|money counter|count up/i },
    { id: 'apple-reveal',      re: /apple style|introducing|launch announcement/i },
    { id: 'liquid-gradient',   re: /liquid|wellness|meditation|calm loop/i },
    { id: 'confetti-celebrate',re: /confetti|congrats|celebrate|milestone reached/i },
    { id: 'quote-card',        re: /^['"]|said|wisdom|quote/i },
    { id: 'mesh-reel',         re: /reel|instagram post|gradient post/i },
    { id: 'process-steps',     re: /steps|process|how it works|guide|first.*then|step \d/i },
    { id: 'vs-compare',        re: /\bvs\b|versus|compare|comparison|before.*after/i },
    { id: 'web-search',        re: /google|search bar|web search|search for/i },
    { id: 'highlight-text',    re: /highlight|emphasize|underline word/i },
    { id: 'device-mockup',     re: /laptop|macbook|desktop mockup|website on screen|mac/i },
    { id: 'ios-notif',         re: /notification|iphone alert|ios pop|push/i },
    { id: 'kinetic-type',      re: /kinetic|big text|bold typography/i },
    { id: 'split-letters',     re: /per letter|letter by letter|split text/i },
    { id: 'typewriter',        re: /typewriter|terminal|typing|coding/i },
    // 3D
    { id: 'apple-3d-reveal',   re: /3d brand|premium reveal|3d apple/i },
    { id: 'kinetic-3d',        re: /3d kinetic|3d typography/i },
    { id: 'liquid-mercury',    re: /mercury|iridescent|holo/i },
    { id: 'glass-brand',       re: /3d glass|crystal brand/i },
    { id: 'particle-tunnel',   re: /tunnel|hyperspace|warp/i },
    { id: 'floating-shapes-3d',re: /3d shapes|floating shapes|3d minimal/i },
    { id: 'luxury-podium',     re: /luxury|premium podium|wealth/i },
    { id: 'holo-sphere',       re: /sphere|holographic|globe 3d/i },
    // New minimal templates
    { id: 'big-number',        re: /\b\d+%|\b\d+x\b|hit \d|reached \d|increase|grew \d|growth.*\d/i },
    { id: 'title-card-minimal',re: /chapter|begin|start|introducing|reset|new day/i },
    { id: 'word-list',         re: /\d.*things|\d.*ways|five .*?,.*?,|three .*?,.*?,|list of/i },
    { id: 'single-word',       re: /^(focus|believe|create|build|win|learn|grow|stop|start)\b/i },
    { id: 'date-card',         re: /save the date|november|january|february|march|april|may|june|july|august|september|october|december|launch.*\d/i }
  ];

  // Score-based prompt analyzer — picks BEST template, asset video, OR Lottie per scene
  function analyzeScene(sentence, fullPrompt, usedTemplates, usedUrls) {
    var p = (sentence + ' ' + fullPrompt).toLowerCase();

    var templateScores = TEMPLATE_MATCHERS.map(function (m) {
      if (usedTemplates.indexOf(m.id) !== -1) return null;
      var matches = p.match(m.re);
      if (!matches) return null;
      var score = matches.reduce(function (sum, x) { return sum + x.length; }, 0);
      return { kind: 'template', id: m.id, score: score };
    }).filter(Boolean);

    var keywords = extractKeywords(sentence);
    if (keywords.length < 3) keywords = keywords.concat(extractKeywords(fullPrompt));

    var assetScores = ASSET_VIDEOS.map(function (item) {
      if (usedUrls.indexOf(item.url) !== -1) return null;
      var s = scoreAsset(item, keywords);
      return { kind: 'video', url: item.url, name: item.name, score: s };
    }).filter(Boolean);

    var lottieScores = LIBRARY.map(function (item) {
      if (usedUrls.indexOf(item.url) !== -1) return null;
      var s = scoreLottie(item, keywords);
      return { kind: 'lottie', url: item.url, name: item.name, score: s };
    }).filter(Boolean);

    var all = templateScores.concat(assetScores).concat(lottieScores);
    all.sort(function (a, b) { return b.score - a.score; });

    // Strong template match wins
    if (all[0] && all[0].kind === 'template' && all[0].score >= 4) return all[0];

    // Otherwise prefer assets (videos) over Lotties when assets exist and score > 0
    var bestAsset = assetScores.filter(function (x) { return x.score > 0; })[0];
    var bestLottie = lottieScores.filter(function (x) { return x.score > 0; })[0];
    if (bestAsset && (!bestLottie || bestAsset.score >= bestLottie.score)) return bestAsset;
    if (bestLottie) return bestLottie;

    // No keyword matches anywhere — pick a RANDOM unused asset video (never go blank)
    var unusedAssets = ASSET_VIDEOS.filter(function (item) { return usedUrls.indexOf(item.url) === -1; });
    if (unusedAssets.length) {
      var rand = unusedAssets[Math.floor(Math.random() * unusedAssets.length)];
      return { kind: 'video', url: rand.url, name: rand.name, score: 0 };
    }
    var unusedLottie = LIBRARY.filter(function (item) { return usedUrls.indexOf(item.url) === -1; });
    if (unusedLottie.length) {
      var rl = unusedLottie[Math.floor(Math.random() * unusedLottie.length)];
      return { kind: 'lottie', url: rl.url, name: rl.name, score: 0 };
    }
    return null;
  }

  // Build template-derived props from the scene sentence
  function deriveTemplateProps(templateId, sentence, fullPrompt) {
    var tpl = SwishlyTemplates.byId(templateId);
    if (!tpl) return {};
    var props = Object.assign({}, tpl.defaults);
    // Try AI extraction (text quotes go into the first text field, etc.)
    if (typeof SwishlyAI !== 'undefined') {
      try {
        var extracted = SwishlyAI.buildFromPrompt(sentence + ' ' + fullPrompt);
        if (extracted && extracted.props) {
          Object.assign(props, extracted.props);
        }
      } catch (e) {}
    }
    return props;
  }

  // Helper: fallback decorative SVG when no Lottie/video loads
  function fallbackSvg(palette) {
    var sid = 's' + Math.random().toString(36).slice(2, 7);
    return '<svg viewBox="0 0 200 200" width="100%" height="100%" style="overflow:visible">' +
      '<defs><linearGradient id="' + sid + '" x1="0" x2="1" y1="0" y2="1">' +
      '<stop offset="0" stop-color="' + palette.a1 + '"/>' +
      '<stop offset="1" stop-color="' + palette.a2 + '"/></linearGradient></defs>' +
      '<circle cx="100" cy="100" r="70" fill="none" stroke="url(#' + sid + ')" stroke-width="3" stroke-dasharray="20,8"/>' +
      '<circle cx="100" cy="100" r="35" fill="url(#' + sid + ')" opacity="0.4"/></svg>';
  }

  // ============================================================
  // SCENE BUILDER — wecreate-style: ONE hero composition, max negative space
  // Element + text sync as a single unit. Minimal decoration.
  // ============================================================
  function buildScene(stage, scene, palette, w, h) {
    var H = SwishlyTemplates.helpers;
    var isDark = palette.mode === 'dark';
    stage.style.background = palette.bg;

    // Tiny corner timestamp (top-left only — like wecreate's frame info)
    var tcEl = H.el('div', { class: 'sm-timecode', style: {
      position: 'absolute', top: '6%', left: '6%',
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: (w * 0.014) + 'px',
      letterSpacing: '0.2em', textTransform: 'uppercase',
      color: isDark ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)',
      opacity: 0
    }, text: '0' + (scene.idx + 1) + ' / ' + (scene.total || '04') });
    stage.appendChild(tcEl);

    // Subtle film grain (the only ambient layer)
    stage.appendChild(H.el('div', { style: {
      position: 'absolute', inset: 0, pointerEvents: 'none',
      opacity: isDark ? 0.05 : 0.03,
      mixBlendMode: isDark ? 'overlay' : 'multiply',
      backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"
    }}));

    // ===== HERO COMPOSITION: element + text as ONE anchored unit =====
    var hero = H.el('div', { class: 'sm-hero', style: {
      position: 'absolute',
      left: '50%', top: '50%',
      transform: 'translate(-50%, -50%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      gap: (h * 0.02) + 'px',
      color: palette.text,
      textAlign: 'center',
      maxWidth: '84%',
      willChange: 'transform, opacity'
    }});
    stage.appendChild(hero);

    // Visual element (Lottie or Video) — same anchor point
    var visualSize = w * 0.4;
    var visualBox = H.el('div', { class: 'sm-lottie', style: {
      width: visualSize + 'px',
      height: visualSize + 'px',
      opacity: 0,
      willChange: 'transform, opacity, filter',
      flexShrink: 0,
      position: 'relative',
      overflow: 'hidden',
      borderRadius: '12px'
    }});
    hero.appendChild(visualBox);

    if (!isDark) visualBox.style.filter = 'brightness(0)';

    var anim = null;

    // Asset video mode (.mp4 from /assets)
    if (scene.mode === 'video' && scene.videoUrl) {
      visualBox.style.background = '#000';   // dark backing in case video has transparency
      var vid = document.createElement('video');
      vid.src = scene.videoUrl;
      vid.autoplay = true;
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.style.cssText = 'width:100%;height:100%;object-fit:cover;display:block;background:#000;';
      vid.addEventListener('loadeddata', function () {
        // Once loaded, ensure it plays
        try { vid.play(); } catch (e) {}
      });
      vid.addEventListener('error', function (e) {
        console.warn('[VideoMaker] video load failed:', scene.videoUrl, e);
        visualBox.innerHTML = fallbackSvg(palette);
      });
      visualBox.appendChild(vid);
      // Don't apply brightness inversion to videos
      visualBox.style.filter = '';
    } else if (scene.lottieData && typeof lottie !== 'undefined') {
      try {
        anim = lottie.loadAnimation({
          container: visualBox,
          renderer: 'svg', loop: true, autoplay: true,
          animationData: scene.lottieData,
          rendererSettings: { progressiveLoad: true, preserveAspectRatio: 'xMidYMid meet' }
        });
      } catch (e) {}
    }
    if (!anim && scene.mode !== 'video') {
      visualBox.innerHTML = fallbackSvg(palette);
    }

    // Title — minimal, sentence case, in same flex group below element
    var titleEl = H.el('div', { class: 'sm-title', style: {
      fontFamily: "'Inter', sans-serif",
      fontWeight: 500,
      fontSize: (w * 0.06) + 'px',
      lineHeight: 1.2,
      letterSpacing: '-0.01em',
      color: palette.text,
      maxWidth: '90%',
      willChange: 'transform, opacity, filter'
    }, text: scene.title });
    hero.appendChild(titleEl);

    return {
      hero: hero,
      visualBox: visualBox,
      lottieBox: visualBox,    // alias for compatibility
      titleEl: titleEl,
      tcEl: tcEl,
      anim: anim
    };
  }

  // ============================================================
  // COMPOSER — analyzes each scene, picks template OR Lottie based on score
  // ============================================================
  async function compose(prompt, options) {
    options = options || {};
    var sceneTexts = splitScenes(prompt);
    var theme = detectTheme(prompt);
    var palette = THEME_PALETTES[theme];

    var usedUrls = [];
    var usedTemplates = [];
    var scenes = [];

    for (var i = 0; i < sceneTexts.length; i++) {
      var sentence = sceneTexts[i];
      var pick = analyzeScene(sentence, prompt, usedTemplates, usedUrls);

      if (pick && pick.kind === 'template') {
        usedTemplates.push(pick.id);
        var tplProps = deriveTemplateProps(pick.id, sentence, prompt);
        scenes.push({
          mode: 'template',
          templateId: pick.id,
          templateProps: tplProps,
          title: makeTitle(sentence, 8),
          eyebrow: i === 0 ? 'now playing' : ('scene ' + String(i + 1).padStart(2, '0'))
        });
      } else if (pick && pick.kind === 'video') {
        usedUrls.push(pick.url);
        scenes.push({
          mode: 'video',
          videoUrl: pick.url,
          videoName: pick.name,
          title: makeTitle(sentence, 8),
          eyebrow: i === 0 ? 'now playing' : ('scene ' + String(i + 1).padStart(2, '0'))
        });
      } else if (pick && pick.kind === 'lottie') {
        usedUrls.push(pick.url);
        var data = await loadLottie(pick.url);
        scenes.push({
          mode: 'lottie',
          title: makeTitle(sentence, 8),
          eyebrow: i === 0 ? 'now playing' : ('scene ' + String(i + 1).padStart(2, '0')),
          lottieData: data,
          lottieName: pick.name
        });
      } else {
        scenes.push({
          mode: 'lottie', title: makeTitle(sentence, 8), eyebrow: '', lottieData: null
        });
      }
    }
    if (scenes.length === 0) {
      scenes.push({ mode: 'lottie', title: prompt.slice(0, 40), eyebrow: '', lottieData: null });
    }

    return { scenes: scenes, palette: palette, theme: theme };
  }

  // ============================================================
  // TEMPLATE: Multi-Scene Video (renders the composition)
  // ============================================================
  SwishlyTemplates.register({
    id: 'video-maker',
    name: 'AI Video',
    category: 'graphics',
    tier: 'pro',
    duration: 20,
    defaults: {
      prompt: '',
      composition: '',
      bgMode: 'auto'  // auto | dark | light
    },
    schema: [
      { key: 'prompt', label: 'Prompt', type: 'textarea' },
      { key: 'bgMode', label: 'Style', type: 'select', options: [
        { value: 'auto',  label: 'Auto-detect' },
        { value: 'dark',  label: 'Dark (black BG)' },
        { value: 'light', label: 'Light (white BG)' }
      ]}
    ],
    build: function (stage, p) {
      var H = SwishlyTemplates.helpers;
      H.clear(stage);
      var sz = H.stageSize(stage);
      var w = sz.w, h = sz.h;

      var comp;
      try { comp = JSON.parse(p.composition || '{}'); }
      catch (e) { comp = {}; }
      if (!comp.scenes || !comp.scenes.length) {
        var msg = H.el('div', { style: {
          position: 'absolute', inset: 0,
          display: 'grid', placeItems: 'center',
          color: '#fff', fontFamily: 'Inter, sans-serif',
          fontSize: (w * 0.04) + 'px', textAlign: 'center', padding: '10%'
        }, text: 'Type a prompt and hit Generate to create a video.' });
        stage.appendChild(msg);
        return { timeline: gsap.timeline() };
      }

      var palette = comp.palette;
      // Apply user override (dark/light)
      if (p.bgMode === 'dark') {
        palette = Object.assign({}, palette, { mode: 'dark', bg: '#000000', text: '#ffffff' });
      } else if (p.bgMode === 'light') {
        palette = Object.assign({}, palette, { mode: 'light', bg: '#fafafa', text: '#0a0a0a' });
      }
      var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
      var sceneEls = [];
      var sceneMeta = [];

      // Build all scenes upfront, hidden
      comp.scenes.forEach(function (scene, i) {
        scene.idx = i;
        scene.isLast = (i === comp.scenes.length - 1);
        var sceneRoot = H.el('div', { class: 'sm-scene sm-scene-' + i, style: {
          position: 'absolute', inset: 0,
          opacity: 0,
          pointerEvents: 'none',
          willChange: 'transform, opacity'
        }});
        stage.appendChild(sceneRoot);

        var meta;
        if (scene.mode === 'template' && scene.templateId) {
          // Build the scene shell (BG + brackets + HUD + center group with text)
          meta = buildScene(sceneRoot, scene, palette, w, h);

          // Replace the lottie box with a transparent template overlay
          if (meta.lottieBox) {
            var tplOverlay = H.el('div', { class: 'sm-tpl-overlay', style: {
              width: meta.lottieBox.style.width,
              height: meta.lottieBox.style.height,
              position: 'relative',
              background: 'transparent',
              overflow: 'visible'
            }});
            // Replace lottie box in DOM
            meta.lottieBox.parentNode.replaceChild(tplOverlay, meta.lottieBox);
            meta.lottieBox = null;
            meta.tplOverlay = tplOverlay;

            // Render template inside the overlay with bg removed
            var tpl = SwishlyTemplates.byId(scene.templateId);
            if (tpl) {
              try {
                var built = tpl.build(tplOverlay, scene.templateProps);
                tplOverlay.style.background = 'transparent';
                tplOverlay.style.backgroundColor = 'transparent';
                Array.from(tplOverlay.children).forEach(function (child) {
                  if (child.style.background &&
                      /(#[0-9a-f]{3,8}|rgb\()/i.test(child.style.background) &&
                      child.style.position === 'absolute' &&
                      (child.style.inset === '0' || child.style.inset === '0px' ||
                       (child.style.left === '0' && child.style.top === '0'))) {
                    child.style.background = 'transparent';
                    child.style.backgroundColor = 'transparent';
                  }
                });
                meta.tl = built.timeline;
                meta.isTemplate = true;
              } catch (e) {
                console.warn('[VideoMaker] template render failed', scene.templateId, e);
              }
            }
          }
        } else {
          meta = buildScene(sceneRoot, scene, palette, w, h);
        }

        sceneEls.push(sceneRoot);
        sceneMeta.push(meta);

        // Continuous slow drift on the glow blobs
        if (meta.glow1) {
          gsap.to(meta.glow1, {
            x: w * 0.05, y: h * 0.03,
            duration: 12, repeat: -1, yoyo: true, ease: 'sine.inOut'
          });
        }
        if (meta.glow2) {
          gsap.to(meta.glow2, {
            x: -w * 0.04, y: -h * 0.025,
            duration: 14, repeat: -1, yoyo: true, ease: 'sine.inOut'
          });
        }
      });

      // Total scenes count (passed to scene builder for timecode)
      var sceneCount = comp.scenes.length;

      // Sequence scenes — element + text reveal AS ONE unit (wecreate sync)
      var sceneDur = 4.5;
      sceneEls.forEach(function (el, i) {
        var t = i * (sceneDur - 0.5);
        var meta = sceneMeta[i];

        // Set total scene count on timecode
        if (meta.tcEl) {
          meta.tcEl.textContent = '0' + (i + 1) + ' / 0' + sceneCount;
        }

        // SFX: scene start
        tl.add(function () {
          if (window.SwishlySound) SwishlySound.sfx(i === 0 ? 'chime' : 'whoosh');
        }, t);

        // Container fade
        tl.fromTo(el,
          { opacity: 0 },
          { opacity: 1, duration: 0.5, ease: 'power2.out' }, t);

        // Tiny timecode fade
        if (meta.tcEl) {
          tl.to(meta.tcEl, { opacity: 1, duration: 0.5 }, t + 0.4);
        }

        // ===== HERO ENTRANCE: element + text move as ONE unit =====
        if (meta.hero) {
          // Whole hero group fades in + slight rise
          tl.fromTo(meta.hero,
            { y: 30, opacity: 0, filter: 'blur(20px)' },
            { y: 0, opacity: 1, filter: 'blur(0px)', duration: 1.0, ease: 'power3.out' },
            t + 0.2);
        }

        // Visual element pop (inside hero — happens at same time)
        if (meta.visualBox) {
          tl.fromTo(meta.visualBox,
            { scale: 0.7, opacity: 0 },
            { scale: 1, opacity: 1, duration: 1.0, ease: 'power3.out' },
            t + 0.2);
          tl.add(function () {
            if (window.SwishlySound) SwishlySound.sfx('pop');
          }, t + 0.3);
        }

        // Trigger embedded template timeline if present
        if (meta.isTemplate && meta.tl) {
          tl.add(function () {
            try { meta.tl.restart(); } catch (e) {}
          }, t + 0.4);
        }

        // Title sub-reveal — slight stagger AFTER hero starts revealing
        if (meta.titleEl) {
          tl.fromTo(meta.titleEl,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
            t + 0.4);
          tl.add(function () {
            if (window.SwishlySound) SwishlySound.sfx('impact');
          }, t + 0.5);
        }

        // Hero subtle breath (anchor stays put, both element + text breathe together)
        if (meta.hero) {
          tl.to(meta.hero, {
            scale: 1.015, duration: 1.5, ease: 'sine.inOut',
            yoyo: true, repeat: 1
          }, t + 1.5);
        }

        // Crossfade exit — hero translates up + fades, single motion
        if (i < sceneEls.length - 1) {
          if (meta.hero) {
            tl.to(meta.hero, {
              y: -20, opacity: 0, filter: 'blur(10px)',
              duration: 0.6, ease: 'power3.in'
            }, t + sceneDur - 0.6);
          }
          if (meta.tcEl) {
            tl.to(meta.tcEl, { opacity: 0, duration: 0.4 }, t + sceneDur - 0.4);
          }
        } else {
          // Final scene
          tl.add(function () {
            if (window.SwishlySound) SwishlySound.sfx('success');
          }, t + sceneDur - 0.5);
        }
      });

      return { timeline: tl };
    }
  });

  global.SwishlyVideoMaker = {
    compose: compose,
    library: LIBRARY,
    pickLotties: pickLotties,
    splitScenes: splitScenes,
    detectTheme: detectTheme,
    registerAssetVideo: registerAssetVideo,
    registerAssetImage: registerAssetImage,
    assetVideos: ASSET_VIDEOS,
    assetImages: ASSET_IMAGES
  };
})(window);
