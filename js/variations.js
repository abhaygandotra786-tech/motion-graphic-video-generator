/* ============================================================
   Swishly — 4 Variations (Hera-style "pick your favorite")
   Now powered by Gemini LLM for real prompt understanding.
   ============================================================ */
(function (global) {
  'use strict';

  var dom = {};
  var current = { variants: [], selectedIdx: -1, prompt: '' };

  function init() {
    dom.modal = document.getElementById('var-modal');
    dom.grid = document.getElementById('var-grid');
    dom.close = document.getElementById('var-close');
    dom.regen = document.getElementById('var-regen');
    dom.openBtn = document.getElementById('var-open');
    dom.promptInfo = document.getElementById('var-prompt');

    dom.close.addEventListener('click', hide);
    dom.modal.addEventListener('click', function (e) {
      if (e.target.id === 'var-modal') hide();
    });
    dom.regen.addEventListener('click', function () {
      if (current.prompt) show(current.prompt);
    });
    dom.openBtn.addEventListener('click', function () {
      if (current.selectedIdx === -1) return;
      var pick = current.variants[current.selectedIdx];
      hide();
      var project = {
        id: SwishlyStorage.newId(),
        name: current.prompt.slice(0, 48),
        templateId: pick.templateId,
        props: pick.props,
        size: pick.size || 'portrait',
        transparent: false,
        scenes: [{ name: SwishlyTemplates.byId(pick.templateId).name, duration: SwishlyTemplates.byId(pick.templateId).duration }],
        chat: [{ role: 'user', text: current.prompt }]
      };
      SwishlyApp.go('editor');
      setTimeout(function () { SwishlyEditor.open(project); }, 80);
    });
  }

  // Generate 4 distinct video variants — each is a multi-scene Asset Reel
  async function makeVariants(prompt) {
    var variants = [];

    var assetVideos = (window.SwishlyVideoMaker && SwishlyVideoMaker.assetVideos) || [];

    if (assetVideos.length >= 3) {
      // Split prompt into scene sentences
      var sentences = SwishlyVideoMaker.splitScenes(prompt);
      // Ensure 3-5 scenes
      while (sentences.length < 3 && sentences.length < 5) {
        sentences.push(sentences[sentences.length - 1] || prompt.slice(0, 40));
      }
      sentences = sentences.slice(0, 5);

      // Build 4 variants — each picks different videos for the same scenes
      // Variant differences: video selection + text style starting offset
      for (var v = 0; v < 4; v++) {
        var usedUrls = [];
        var sceneList = sentences.map(function (sentence, i) {
          // Score asset videos against sentence keywords
          var keywords = SwishlyVideoMaker.splitScenes ? extractKeywords(sentence + ' ' + prompt) : [];
          var picked = null;
          var bestScore = -1;
          assetVideos.forEach(function (asset) {
            if (usedUrls.indexOf(asset.url) !== -1) return;
            var s = scoreAsset(asset, keywords);
            // Add some randomization per variant so each variant is different
            s += (v * 7 + i * 3) % 5;
            if (s > bestScore) { bestScore = s; picked = asset; }
          });
          // Fallback: any unused
          if (!picked) {
            var unused = assetVideos.filter(function (a) { return usedUrls.indexOf(a.url) === -1; });
            if (unused.length) picked = unused[(v + i) % unused.length];
            else picked = assetVideos[(v + i) % assetVideos.length];
          }
          usedUrls.push(picked.url);

          return {
            videoUrl: picked.url,
            title: makeTitle(sentence),
            eyebrow: i === 0 ? '' : '',
            // Varied text styles — variant-specific starting offset for style cycling
            styleIdx: (i + v * 2) % 8,
            // Text ALWAYS bottom or center — never top (overlaps subject)
            textPos: i % 2 === 0 ? 'bottom' : 'center'
          };
        });

        variants.push({
          label: ['Bold mix', 'Cursive flow', 'Minimal clean', 'Dynamic'][v],
          templateId: 'asset-reel',
          props: {
            scenesJson: JSON.stringify(sceneList),
            bg: '#000000',
            accent: '#ffffff'
          },
          size: 'portrait'
        });
      }
      return variants;
    }

    // Fallback: old reel-remix path
    var reels = (window.SwishlyVideoMaker && SwishlyVideoMaker.assetReels) || [];
    if (reels.length >= 4) {
      var shuffled = reels.slice().sort(function () { return Math.random() - 0.5; });
      var picks = shuffled.slice(0, 4);
      var positions = ['center', 'bottom', 'top', 'center'];
      picks.forEach(function (reelFile, i) {
        variants.push({
          label: ['Bold', 'Cinematic', 'Top', 'Strong'][i],
          templateId: 'reel-remix',
          props: {
            reelFile: reelFile,
            title: prompt,
            sub: '', eyebrow: '',
            textColor: '#ffffff',
            textPosition: positions[i],
            overlay: 'soft',
            speed: 1
          },
          size: 'portrait'
        });
      });
      return variants;
    }

    // Last fallback
    while (variants.length < 4) {
      var gen = SwishlyGenerator.generate(prompt);
      var rev = ['slam', 'fade-blur', 'glitch', 'per-letter'][variants.length];
      variants.push({
        label: ['Bold', 'Cinematic', 'Glitch', 'Per-letter'][variants.length],
        templateId: 'auto-generate',
        props: Object.assign({}, SwishlyTemplates.byId('auto-generate').defaults, {
          prompt: prompt, themeKey: gen.theme, bgStyle: gen.bg,
          reveal: rev, seed: 1 + variants.length * 7,
          line1: gen.lines[0] || '', line2: gen.lines[1] || '', line3: gen.lines[2] || ''
        }),
        size: 'portrait'
      });
    }
    return variants.slice(0, 4);
  }

  // Helpers needed by makeVariants
  function extractKeywords(s) {
    var STOP = ['the','a','an','of','to','in','on','at','for','with','and','or','but','is','are','was','were','be','will','that','this','it','as','by','from','your','my','our','their','his','her','its'];
    return (s || '').toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(function (w) { return w.length >= 3 && STOP.indexOf(w) === -1; });
  }
  function scoreAsset(item, keywords) {
    var s = 0;
    keywords.forEach(function (kw) {
      kw = kw.toLowerCase();
      if (item.name && item.name.toLowerCase().indexOf(kw) !== -1) s += 5;
      if (item.tags) item.tags.forEach(function (tag) {
        if (tag === kw) s += 4;
        else if (tag.indexOf(kw) !== -1 || kw.indexOf(tag) !== -1) s += 2;
      });
    });
    return s;
  }
  function makeTitle(sentence) {
    var clean = (sentence || '').replace(/^[^a-z0-9]+/i, '').replace(/[.,;:!?]+$/, '');
    var words = clean.split(/\s+/).slice(0, 8);
    var result = words.join(' ');
    return result.charAt(0).toUpperCase() + result.slice(1).toLowerCase();
  }

  async function show(prompt) {
    current.prompt = prompt;
    current.selectedIdx = -1;
    dom.openBtn.disabled = true;
    dom.promptInfo.textContent = 'Prompt: ' + (prompt.length > 80 ? prompt.slice(0, 80) + '...' : prompt);
    dom.modal.classList.add('active');

    // Show loading state
    var H = SwishlyTemplates.helpers;
    H.clear(dom.grid);
    for (var i = 0; i < 4; i++) {
      var tile = H.el('div', { class: 'var-tile', style: {
        display: 'grid', placeItems: 'center',
        background: '#0c0c14'
      }});
      tile.innerHTML = '<div class="loader"><span></span><span></span><span></span></div>';
      dom.grid.appendChild(tile);
    }

    current.variants = await makeVariants(prompt);
    renderTiles();
  }

  function hide() {
    dom.modal.classList.remove('active');
    if (current.variants) {
      current.variants.forEach(function (v) {
        if (v._tl) { try { v._tl.kill(); } catch (e) {} }
      });
    }
    current.variants = [];
  }

  function renderTiles() {
    var H = SwishlyTemplates.helpers;
    H.clear(dom.grid);
    current.variants.forEach(function (v, idx) {
      var tile = H.el('div', { class: 'var-tile', 'data-idx': idx });
      var stage = H.el('div', { class: 'var-tile-stage', style: {
        width: '1080px', height: '1920px',
        background: '#0c0c14', position: 'absolute', overflow: 'hidden',
        borderRadius: '4px', left: '50%', top: '50%',
        transformOrigin: 'center center'
      }});
      tile.appendChild(stage);

      var meta = H.el('div', { class: 'var-tile-meta' });
      meta.appendChild(H.el('div', { class: 'var-tile-num', text: 'V' + (idx + 1) + ' · ' + v.label }));
      meta.appendChild(H.el('div', { class: 'var-tile-pick', text: 'Hover to preview · Click to select' }));
      tile.appendChild(meta);
      dom.grid.appendChild(tile);

      tile.addEventListener('click', function () {
        document.querySelectorAll('.var-tile').forEach(function (t) { t.classList.remove('selected'); });
        tile.classList.add('selected');
        current.selectedIdx = idx;
        dom.openBtn.disabled = false;
      });

      // Render preview — lazy: only build when first hovered
      var rect = tile.getBoundingClientRect();
      var sx = rect.width / 1080;
      var sy = rect.height / 1920;
      var scale = Math.min(sx, sy) * 0.92;
      stage.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';

      // Build a static preview frame (paused) initially — much cheaper
      var built = false;
      function buildPreview(autoplay) {
        if (built) {
          if (v._tl) {
            if (autoplay) v._tl.play();
            else v._tl.pause();
          }
          return;
        }
        built = true;
        try {
          var tpl = SwishlyTemplates.byId(v.templateId);
          var result = tpl.build(stage, v.props);
          v._tl = result.timeline;
          if (autoplay) {
            v._tl.repeat(-1).repeatDelay(0.8).play();
          } else {
            // Show frame at 30% then pause
            v._tl.progress(0.3).pause();
          }
        } catch (e) {
          stage.innerHTML = '<div style="color:#f87171;padding:40px;font-family:monospace;font-size:24px">Error: ' + e.message + '</div>';
        }
      }

      // Build static preview shortly after appear (low priority)
      requestIdle(function () { buildPreview(false); });

      // Play on hover, pause on leave
      tile.addEventListener('mouseenter', function () {
        // Pause all OTHER tile timelines first
        current.variants.forEach(function (other, oi) {
          if (oi !== idx && other._tl) other._tl.pause();
        });
        buildPreview(true);
      });
      tile.addEventListener('mouseleave', function () {
        if (v._tl) v._tl.pause();
      });
    });
  }

  function requestIdle(cb) {
    if ('requestIdleCallback' in window) requestIdleCallback(cb, { timeout: 400 });
    else setTimeout(cb, 50);
  }

  global.SwishlyVariations = { init: init, show: show, hide: hide };
})(window);
