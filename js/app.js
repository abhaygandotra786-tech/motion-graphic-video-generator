/* ============================================================
   Swishly — App shell, routing, gallery, generation
   ============================================================ */
(function (global) {
  'use strict';

  var dom = {};

  function init() {
    dom.views = document.querySelectorAll('.view');
    dom.navItems = document.querySelectorAll('.nav-item');

    dom.btnNew = document.getElementById('btn-new');
    dom.btnGenerate = document.getElementById('btn-generate');
    dom.promptInput = document.getElementById('prompt-input');
    dom.multiScene = document.getElementById('multi-scene');
    dom.chips = document.getElementById('prompt-chips');

    dom.gallery = document.getElementById('gallery');
    dom.gallery2 = document.getElementById('gallery-2');
    dom.galleryCommunity = document.getElementById('gallery-community');
    dom.projectsGrid = document.getElementById('projects-grid');
    dom.cats = document.getElementById('cats');
    dom.cats2 = document.getElementById('cats-2');

    dom.genOverlay = document.getElementById('gen-overlay');
    dom.genTitle = document.getElementById('gen-title');
    dom.genSub = document.getElementById('gen-sub');
    dom.genBar = document.getElementById('gen-bar');

    // Sidebar nav
    dom.navItems.forEach(function (n) {
      n.addEventListener('click', function () { go(n.dataset.route); });
    });
    document.querySelector('.brand').addEventListener('click', function () { go('home'); });

    // Top bar
    dom.btnNew.addEventListener('click', function () {
      dom.promptInput.focus();
      go('home');
    });

    // Hero generate
    dom.btnGenerate.addEventListener('click', function () {
      var prompt = dom.promptInput.value.trim();
      if (!prompt) { dom.promptInput.focus(); return; }
      generateFromPrompt(prompt);
    });
    dom.promptInput.addEventListener('keydown', function (e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') dom.btnGenerate.click();
    });

    // Chips → prefill prompt
    dom.chips.querySelectorAll('.chip').forEach(function (c) {
      c.addEventListener('click', function () {
        var prompts = {
          auto: 'Stop scrolling — your future self is watching this exact moment',
          kinetic: 'Kinetic typography animation with three big bold lines',
          logo: 'Clean logo reveal for "VELOCITY" with a soft purple-pink gradient',
          countdown: 'Countdown from 5 with circular progress ring, "STARTING SOON"',
          chart: 'Bar chart showing Q4 growth with five months',
          notif: 'iOS notification pop up saying "Have a great day"',
          glitch: 'Cyberpunk glitch hook with neon cyan and magenta',
          liquid: 'Liquid gradient ambient loop with calm purple cyan blobs',
          cube: '3D rotating cube with words on each face',
          pricing: 'Pricing card for the PRO plan at $29 a month',
          quote: 'Quote card with a memorable line and author name',
          stats: 'Stats grid showing 4 KPIs for a SaaS dashboard',
          confetti: 'Confetti celebration for hitting 10K subscribers',
          typewriter: 'Terminal typewriter showing 3 lines of code typing in',
          split: 'Per-letter split typography with a 3D flip in',
          reel: 'Mesh gradient instagram reel hook with bold title and CTA pill',
          yt: 'YouTube title card with mesh gradient background and bold two-line title',
          battery: 'Phone battery charging from 0% to 100% with motivational milestones: 10% - Start, 25% - Learn, 50% - Practice, 75% - Persist, 100% - Achieve. Final messages: "Success does not happen instantly." "Just like a phone needs time to charge, success needs consistent effort." "Keep charging your dreams every day."'
        };
        dom.promptInput.value = prompts[c.dataset.style] || dom.promptInput.value;
        dom.promptInput.focus();
      });
    });

    // Cat filters
    [dom.cats, dom.cats2].forEach(function (catsBar) {
      if (!catsBar) return;
      catsBar.querySelectorAll('.cat').forEach(function (c) {
        c.addEventListener('click', function () {
          catsBar.querySelectorAll('.cat').forEach(function (x) { x.classList.remove('active'); });
          c.classList.add('active');
          var grid = catsBar === dom.cats ? dom.gallery : dom.gallery2;
          renderGallery(grid, c.dataset.cat);
        });
      });
    });

    // Init editor
    SwishlyEditor.init();
    SwishlyVariations.init();

    // Auto-import curated Lottie animations is now lazy — done on first generate
    // (was causing major lag on every page load)

    // Lottie import button
    var lottieInput = document.getElementById('lottie-file-input');
    var btnImportLottie = document.getElementById('btn-import-lottie');
    if (btnImportLottie) {
      btnImportLottie.addEventListener('click', function () { lottieInput.click(); });
      lottieInput.addEventListener('change', function () {
        var files = Array.from(lottieInput.files);
        var count = 0;
        files.forEach(function (f) {
          SwishlyLottie.importFromFile(f).then(function (result) {
            count++;
            if (count === files.length) {
              renderGallery(dom.gallery2, 'all');
              renderGallery(dom.gallery, 'all');
              SwishlyEditor.toast(count + ' Lottie animation(s) imported', 'success');
            }
          }).catch(function (e) {
            SwishlyEditor.toast('Failed to import: ' + e.message, 'error');
          });
        });
        lottieInput.value = '';
      });
    }

    // Batch generate button
    var btnBatch = document.getElementById('btn-batch-generate');
    if (btnBatch) {
      btnBatch.addEventListener('click', batchGenerate);
    }

    // Load curated Lottie button (force re-import)
    var btnCurated = document.getElementById('btn-load-curated');
    if (btnCurated) {
      btnCurated.addEventListener('click', async function () {
        btnCurated.textContent = 'Loading…';
        btnCurated.disabled = true;
        // Reset the one-time flag so it re-imports
        localStorage.removeItem('swishly.curated.imported.v1');
        var count = await SwishlyLottie.autoImportCurated();
        renderGallery(dom.gallery, 'all');
        renderGallery(dom.gallery2, 'all');
        SwishlyEditor.toast('Loaded ' + (count || 0) + ' free animations', 'success');
        btnCurated.textContent = '📦 Load 30 free animations';
        btnCurated.disabled = false;
      });
    }

    // Render galleries
    renderGallery(dom.gallery, 'all');
    renderGallery(dom.gallery2, 'all');
    renderCommunity();
    renderProjects();

    // Default route
    go('home');
  }

  // ------- Routing -------
  function go(route) {
    dom.views.forEach(function (v) { v.classList.toggle('active', v.dataset.view === route); });
    dom.navItems.forEach(function (n) { n.classList.toggle('active', n.dataset.route === route); });
    if (route === 'projects') renderProjects();
    if (route === 'editor') {
      // applySize after the view becomes visible
      setTimeout(function () {
        var ev = new Event('resize');
        window.dispatchEvent(ev);
      }, 50);
    }
  }

  // ------- Gallery (lazy + perf-optimized) -------
  var galleryActive = null; // currently-playing tile timeline (for pause-others)
  var galleryObserver = null;

  function renderGallery(grid, cat) {
    if (!grid) return;
    var H = SwishlyTemplates.helpers;
    H.clear(grid);
    var list = SwishlyTemplates.byCategory(cat);

    // IntersectionObserver: only build a tile's preview when it scrolls into view
    if (galleryObserver) galleryObserver.disconnect();
    galleryObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !entry.target._built) {
          entry.target._built = true;
          var tpl = entry.target._tpl;
          var preview = entry.target._preview;
          renderStaticThumb(preview, tpl);
        }
      });
    }, { rootMargin: '300px' });

    list.forEach(function (tpl) {
      var tile = H.el('div', { class: 'tile', 'data-id': tpl.id });
      var preview = H.el('div', { class: 'tile-preview' });
      var meta = H.el('div', { class: 'tile-meta' });
      meta.appendChild(H.el('div', { class: 'tile-name', text: tpl.name }));
      meta.appendChild(H.el('div', { class: 'tile-cat', text: catLabel(tpl.category) }));
      var tier = H.el('div', { class: 'tile-tier', text: tpl.tier.toUpperCase() });
      tile.appendChild(preview);
      tile.appendChild(tier);
      tile.appendChild(meta);
      grid.appendChild(tile);

      tile._tpl = tpl;
      tile._preview = preview;
      galleryObserver.observe(tile);

      // Hover plays — but pauses any other playing tile first
      tile.addEventListener('mouseenter', function () {
        // Pause the previous active tile
        if (galleryActive && galleryActive !== preview) {
          if (galleryActive._tl) galleryActive._tl.pause(0.3);
        }
        // Play this one
        if (!preview._tl) {
          renderPlayingThumb(preview, tpl);
        } else {
          preview._tl.play();
        }
        galleryActive = preview;
      });
      tile.addEventListener('mouseleave', function () {
        if (preview._tl) preview._tl.pause();
      });

      tile.addEventListener('click', function () {
        openTemplate(tpl);
      });
    });
  }

  // Static thumbnail (paused at 30% — much cheaper than playing)
  function renderStaticThumb(host, tpl) {
    var H = SwishlyTemplates.helpers;
    H.clear(host);
    var s = document.createElement('div');
    Object.assign(s.style, {
      position: 'absolute', left: '0', top: '0',
      width: '1080px', height: '1440px',
      transformOrigin: 'top left'
    });
    host.appendChild(s);
    var rect = host.getBoundingClientRect();
    if (!rect.width) return;
    var k = Math.min(rect.width / 1080, rect.height / 1440);
    s.style.transform = 'scale(' + k + ')';
    try {
      var built = tpl.build(s, tpl.defaults);
      built.timeline.progress(0.3).pause();
      host._tl = built.timeline;
    } catch (e) {
      // silent fail — show empty preview
    }
  }

  // Playing thumbnail (only when hovered)
  function renderPlayingThumb(host, tpl) {
    var H = SwishlyTemplates.helpers;
    H.clear(host);
    var s = document.createElement('div');
    Object.assign(s.style, {
      position: 'absolute', left: '0', top: '0',
      width: '1080px', height: '1440px',
      transformOrigin: 'top left'
    });
    host.appendChild(s);
    var rect = host.getBoundingClientRect();
    if (!rect.width) return;
    var k = Math.min(rect.width / 1080, rect.height / 1440);
    s.style.transform = 'scale(' + k + ')';
    try {
      var built = tpl.build(s, tpl.defaults);
      built.timeline.repeat(-1).repeatDelay(0.5).play();
      host._tl = built.timeline;
    } catch (e) {}
  }

  function catLabel(c) {
    var map = {
      text: 'Text', graphics: 'Graphics', overlay: 'Overlays',
      logo: 'Logos', social: 'Social Media', data: 'Data',
      money: 'Money', ui: 'UI Elements', launch: 'Launch'
    };
    return map[c] || c;
  }

  // Default canvas size by template
  var SIZE_BY_TEMPLATE = {
    'yt-title':       'landscape',
    'lower-third':    'landscape',
    'bar-chart':      'landscape',
    'stats-grid':     'landscape',
    'audio-viz':      'landscape',
    'cube-3d':        'square',
    'pricing-card':   'portrait',
    'mesh-reel':      'portrait',
    'phone-messages': 'portrait',
    'phone-battery':  'portrait',
    'ios-notif':      'portrait',
    'glitch-hook':    'portrait',
    'apple-reveal':   'landscape'
  };

  // Open template helper used by both gallery click and generated prompt flows
  function openTemplate(tpl) {
    var preferred = SIZE_BY_TEMPLATE[tpl.id] || 'portrait';
    var project = {
      id: SwishlyStorage.newId(),
      name: tpl.name,
      templateId: tpl.id,
      props: Object.assign({}, tpl.defaults),
      size: preferred,
      transparent: false,
      scenes: [{ name: tpl.name, duration: tpl.duration }],
      chat: []
    };
    go('editor');
    setTimeout(function () { SwishlyEditor.open(project); }, 80);
  }

  // ------- Generate from prompt → show 4 variations (Hera-style) -------
  function generateFromPrompt(prompt) {
    showOverlay('Generating animation…', 'Creating 4 unique variations');
    animateOverlayBar(2200);
    setTimeout(function () {
      hideOverlay();
      SwishlyVariations.show(prompt);
    }, 2200);
  }

  // ------- Projects -------
  function renderProjects() {
    if (!dom.projectsGrid) return;
    var H = SwishlyTemplates.helpers;
    H.clear(dom.projectsGrid);
    var list = SwishlyStorage.list();
    if (!list.length) {
      var empty = H.el('div', { class: 'proj-empty' });
      empty.appendChild(H.el('h3', { text: 'No projects yet' }));
      empty.appendChild(H.el('p', { text: 'Pick a template or describe an animation on the home page to get started.' }));
      dom.projectsGrid.appendChild(empty);
      return;
    }
    list.forEach(function (proj) {
      var tpl = SwishlyTemplates.byId(proj.templateId);
      if (!tpl) return;
      var tile = H.el('div', { class: 'tile' });
      var preview = H.el('div', { class: 'tile-preview' });
      var meta = H.el('div', { class: 'tile-meta' });
      meta.appendChild(H.el('div', { class: 'tile-name', text: proj.name || 'Untitled' }));
      meta.appendChild(H.el('div', { class: 'tile-cat', text: catLabel(tpl.category) + ' · ' + tpl.name }));
      tile.appendChild(preview);
      tile.appendChild(meta);
      dom.projectsGrid.appendChild(tile);

      requestIdle(function () {
        var s = document.createElement('div');
        Object.assign(s.style, {
          position: 'absolute', left: '0', top: '0',
          width: '1080px', height: '1440px', transformOrigin: 'top left'
        });
        preview.appendChild(s);
        var rect = preview.getBoundingClientRect();
        s.style.transform = 'scale(' + Math.min(rect.width / 1080, rect.height / 1440) + ')';
        var built = tpl.build(s, proj.props);
        built.timeline.progress(0.4).pause();
      });

      tile.addEventListener('click', function () {
        go('editor');
        setTimeout(function () { SwishlyEditor.open(proj); }, 80);
      });
    });
  }

  // ------- Community (just template gallery for now) -------
  function renderCommunity() {
    if (!dom.galleryCommunity) return;
    renderGallery(dom.galleryCommunity, 'all');
  }

  // ------- Overlay -------
  function showOverlay(title, sub) {
    dom.genTitle.textContent = title;
    dom.genSub.textContent = sub;
    dom.genBar.style.width = '0%';
    dom.genOverlay.classList.add('active');
  }
  function hideOverlay() { dom.genOverlay.classList.remove('active'); }
  function animateOverlayBar(ms) {
    var start = performance.now();
    function step() {
      var p = Math.min(1, (performance.now() - start) / ms);
      dom.genBar.style.width = (p * 100) + '%';
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function requestIdle(cb) {
    if ('requestIdleCallback' in window) requestIdleCallback(cb, { timeout: 200 });
    else setTimeout(cb, 1);
  }

  // ---- Batch generate templates via Gemini (rate-limit aware) ----
  async function batchGenerate() {
    var PROMPTS = [
      'Logo reveal for a tech startup with glowing particles',
      'Instagram story countdown timer 3 2 1 with neon ring',
      'Product launch teaser with floating 3D box and spotlight',
      'Subscribe button animation with bell notification pop',
      'Money counter going from $0 to $1M with green particles',
      'Motivational quote with sunrise gradient and floating words',
      'App store rating 5 stars filling in one by one',
      'Social media follower count growing with confetti burst',
      'Email notification popup sliding in from top with glow',
      'Loading progress bar filling to 100% with shimmer effect',
      'Before and after comparison with sliding divider',
      'Calendar flipping pages to show a date with particles',
      'Music equalizer bars bouncing with neon glow',
      'Trophy rising up with golden sparkles celebration',
      'Typing animation in a code editor with syntax highlighting',
      'Map pin dropping with ripple effect on location',
      'Shopping cart adding items with bounce animation',
      'Clock hands spinning fast then stopping dramatically',
      'Lightbulb turning on with idea spark particles',
      'Rocket launching with smoke trail and stars',
      'Heart rate monitor with pulse line animation',
      'Battery charging with lightning bolt and energy waves',
      'Book pages flipping open to reveal text',
      'Camera shutter click with flash effect',
      'Download progress with file icon and checkmark',
      'Wifi signal bars connecting one by one',
      'Fingerprint scan with green approval glow',
      'Chat bubbles appearing in conversation sequence',
      'Pie chart segments animating in with percentages',
      'Toggle switch flipping on with color change',
      'Notification stack sliding in from right side',
      'QR code building itself pixel by pixel',
      'Compass needle spinning then pointing north',
      'Hourglass sand flowing with time text',
      'Microphone with audio waveform visualization',
      'Planet Earth rotating with orbit ring',
      'DNA helix rotating with glowing nodes',
      'Speedometer needle going from 0 to max',
      'Puzzle pieces assembling together',
      'Magnifying glass searching then finding result',
      'Thermometer rising with color gradient change',
      'Stopwatch counting with milliseconds',
      'Gift box unwrapping with ribbon animation',
      'Stairs climbing up with footstep indicators',
      'Chain links connecting together',
      'Target with arrow hitting bullseye',
      'Gear wheels turning in sync',
      'Lightning bolt strike with flash',
      'Snowflake forming with crystallization effect',
      'Fire flames flickering with ember particles'
    ];

    showOverlay('Batch generating templates…', 'This takes 3-5 minutes (rate limit: 15/min)');
    var generated = 0;
    var failed = 0;
    var total = PROMPTS.length;

    for (var i = 0; i < total; i++) {
      dom.genSub.textContent = 'Generating ' + (i + 1) + '/' + total + '… (' + generated + ' done, ' + failed + ' failed)';
      dom.genBar.style.width = ((i / total) * 100) + '%';

      try {
        var result = await SwishlyLLM.generate(PROMPTS[i]);
        if (result && result.code) {
          var id = 'batch-' + Date.now().toString(36) + '-' + i;
          var name = PROMPTS[i].split(' ').slice(0, 4).join(' ');
          SwishlyTemplates.register({
            id: id,
            name: name,
            category: detectCat(PROMPTS[i]),
            tier: 'ai',
            duration: 10,
            defaults: { code: result.code, prompt: PROMPTS[i] },
            schema: [
              { key: 'prompt', label: 'Prompt', type: 'textarea' },
              { key: 'code', label: 'Code', type: 'textarea' }
            ],
            build: SwishlyTemplates.byId('ai-code').build
          });
          generated++;
        } else {
          failed++;
        }
      } catch (e) {
        failed++;
      }

      // Rate limit: wait 4.5 seconds between calls (15/min = 1 every 4s)
      if (i < total - 1) {
        await new Promise(function (r) { setTimeout(r, 4500); });
      }
    }

    hideOverlay();
    renderGallery(dom.gallery, 'all');
    renderGallery(dom.gallery2, 'all');
    SwishlyEditor.toast('Generated ' + generated + ' templates (' + failed + ' failed)', generated > 0 ? 'success' : 'error');
  }

  function detectCat(prompt) {
    var p = prompt.toLowerCase();
    if (/logo|brand/.test(p)) return 'logo';
    if (/social|instagram|follow|subscribe/.test(p)) return 'social';
    if (/chart|data|counter|progress|percent/.test(p)) return 'data';
    if (/ui|button|toggle|notification|loading/.test(p)) return 'ui';
    if (/launch|product|rocket|teaser/.test(p)) return 'launch';
    if (/text|quote|typing|word/.test(p)) return 'text';
    if (/money|shop|cart|price/.test(p)) return 'money';
    return 'graphics';
  }

  global.SwishlyApp = { init: init, go: go };

  document.addEventListener('DOMContentLoaded', init);
})(window);
