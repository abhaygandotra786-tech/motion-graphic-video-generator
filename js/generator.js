/* ============================================================
   Swishly — Procedural Animation Generator
   No API key required. Composes scenes from primitives based on prompt analysis.
   ============================================================ */
(function (global) {
  'use strict';

  // ---------- Theme palettes ----------
  // Each palette: {bg, deep, mid, light, accent1, accent2, mood}
  var THEMES = {
    cyber:    { bg: '#02050d', deep: '#0a0f24', mid: '#22d3ee', light: '#a78bfa', a1: '#22d3ee', a2: '#f472b6', mood: 'tech' },
    sunset:   { bg: '#190a0d', deep: '#3a0e1d', mid: '#f97316', light: '#fde68a', a1: '#fb7185', a2: '#fbbf24', mood: 'warm' },
    forest:   { bg: '#06140e', deep: '#0a2418', mid: '#34d399', light: '#a7f3d0', a1: '#34d399', a2: '#fbbf24', mood: 'natural' },
    royal:    { bg: '#0a0717', deep: '#1e0a3c', mid: '#a78bfa', light: '#e9d5ff', a1: '#a78bfa', a2: '#f472b6', mood: 'premium' },
    mono:     { bg: '#0a0a0a', deep: '#1a1a1a', mid: '#737373', light: '#fafafa', a1: '#fafafa', a2: '#a3a3a3', mood: 'minimal' },
    rose:     { bg: '#1a0a10', deep: '#3a0a20', mid: '#fb7185', light: '#fecdd3', a1: '#fb7185', a2: '#facc15', mood: 'emotional' },
    ocean:    { bg: '#031420', deep: '#082f49', mid: '#0ea5e9', light: '#bae6fd', a1: '#22d3ee', a2: '#a78bfa', mood: 'calm' },
    money:    { bg: '#06140a', deep: '#0a2418', mid: '#34d399', light: '#fbbf24', a1: '#34d399', a2: '#fbbf24', mood: 'success' },
    danger:   { bg: '#190606', deep: '#3a0a0a', mid: '#ef4444', light: '#fecaca', a1: '#ef4444', a2: '#fbbf24', mood: 'urgent' }
  };

  // ---------- Theme detection from prompt ----------
  var THEME_HINTS = {
    cyber:  ['tech', 'cyber', 'ai', 'data', 'futur', 'neon', 'glitch', 'code', 'algorithm', 'crypto'],
    sunset: ['summer', 'beach', 'sunset', 'warm', 'tropical', 'orange', 'gold', 'travel'],
    forest: ['nature', 'plant', 'eco', 'green', 'forest', 'organic', 'garden', 'wellness'],
    royal:  ['premium', 'luxury', 'royal', 'elegant', 'purple', 'magic', 'creative', 'design'],
    mono:   ['minimal', 'simple', 'clean', 'mono', 'editorial', 'apple', 'modern'],
    rose:   ['love', 'romance', 'heart', 'pink', 'rose', 'wedding', 'valentine'],
    ocean:  ['ocean', 'sea', 'water', 'blue', 'sky', 'calm', 'meditation', 'sleep', 'focus'],
    money:  ['money', 'cash', 'wealth', 'success', 'rich', 'finance', 'invest', 'profit', 'growth', 'business'],
    danger: ['warning', 'urgent', 'stop', 'danger', 'red', 'critical', 'mistake', 'failure', 'pain']
  };

  function detectTheme(prompt) {
    var p = (prompt || '').toLowerCase();
    var best = 'royal', bestScore = 0;
    Object.keys(THEME_HINTS).forEach(function (k) {
      var s = 0;
      THEME_HINTS[k].forEach(function (w) { if (p.indexOf(w) !== -1) s += 2 + w.length * 0.1; });
      if (s > bestScore) { bestScore = s; best = k; }
    });
    return THEMES[best];
  }

  // ---------- Layout decisions ----------
  function detectLayout(prompt, lines) {
    var p = (prompt || '').toLowerCase();
    if (/\bhook\b|stop scroll|attention|wait/.test(p)) return 'hook';        // big slam line + sub
    if (lines.length >= 3) return 'stack';                                   // stacked typography
    if (/\bvs\b|versus|compare|before|after/.test(p)) return 'split';        // 2-column
    if (/\bquote\b|said|—|"/.test(p)) return 'quote';                        // quote with byline
    if (/\bcountdown\b|\d+\s*(seconds|days|sec|day)/.test(p)) return 'count';
    return 'centered';
  }

  // ---------- Reveal style decisions ----------
  function pickReveal(prompt) {
    var p = (prompt || '').toLowerCase();
    if (/glitch|cyber|hack/.test(p)) return 'glitch';
    if (/elegant|premium|luxury|apple/.test(p)) return 'fade-blur';
    if (/punch|slam|bold|hook|loud/.test(p)) return 'slam';
    if (/calm|smooth|chill|gentle/.test(p)) return 'flow';
    if (/letter|character|individual/.test(p)) return 'per-letter';
    return ['slam', 'fade-blur', 'flow', 'per-letter'][Math.floor(Math.random() * 4)];
  }

  // ---------- BG style decisions ----------
  function pickBG(prompt, theme) {
    var p = (prompt || '').toLowerCase();
    if (/mesh|gradient|abstract|paint/.test(p)) return 'mesh';
    if (/grid|tech|matrix|data/.test(p)) return 'grid';
    if (/star|space|cosmos|night/.test(p)) return 'stars';
    if (/particle|dust|float/.test(p)) return 'particles';
    if (/clean|simple|minimal/.test(p)) return 'solid';
    return 'mesh'; // default — looks good with everything
  }

  // ---------- Extract content from prompt ----------
  function extractContent(prompt) {
    // Quoted strings → headline lines
    var lines = [];
    var q = /["“”']([^"“”']{2,80})["“”']/g, m;
    while ((m = q.exec(prompt)) !== null) lines.push(m[1].trim());
    if (lines.length === 0) {
      // Pull "title-like" sentences (2-8 words, capitalized words)
      var sents = prompt.split(/[.!?\n]/).map(function (s) { return s.trim(); }).filter(Boolean);
      sents.forEach(function (s) {
        var words = s.split(/\s+/);
        if (words.length >= 2 && words.length <= 8 && lines.length < 3) lines.push(s);
      });
    }
    if (lines.length === 0) lines = [prompt.slice(0, 40).trim() || 'Your idea here'];
    return lines.slice(0, 3);
  }

  // ---------- Background renderers ----------
  function buildBG(stage, kind, theme, w, h) {
    var H = SwishlyTemplates.helpers;
    if (kind === 'solid') {
      stage.style.background = theme.bg;
      return;
    }
    if (kind === 'mesh') {
      stage.style.background = theme.deep;
      var size = Math.max(w, h) * 1.2;
      var paints = [
        { c: theme.light, x: 0.3, y: 0.2, op: 0.85 },
        { c: theme.mid,   x: 0.75, y: 0.3, op: 0.75 },
        { c: theme.mid,   x: 0.2, y: 0.55, op: 0.6 },
        { c: theme.a1,    x: 0.7, y: 0.6, op: 0.5 },
        { c: theme.deep,  x: 0.3, y: 0.85, op: 0.8 },
        { c: theme.deep,  x: 0.85, y: 0.95, op: 0.85 }
      ];
      paints.forEach(function (pt, i) {
        var el = H.el('div', { class: 'gen-bg-blob', style: {
          position: 'absolute',
          left: (pt.x * 100) + '%', top: (pt.y * 100) + '%',
          width: size + 'px', height: size + 'px',
          marginLeft: -(size / 2) + 'px', marginTop: -(size / 2) + 'px',
          borderRadius: '50%',
          background: 'radial-gradient(closest-side, ' + pt.c + ' 0%, ' + pt.c + 'cc 25%, ' + pt.c + '00 70%)',
          filter: 'blur(120px)',
          opacity: pt.op,
          willChange: 'transform'
        }});
        stage.appendChild(el);
      });
      // gentle drift
      var blobs = stage.querySelectorAll('.gen-bg-blob');
      blobs.forEach(function (b, i) {
        gsap.to(b, {
          x: (i % 2 ? 1 : -1) * w * (0.06 + i * 0.012),
          y: (i % 3 === 0 ? 1 : -1) * h * (0.05 + i * 0.01),
          duration: 9 + i, repeat: -1, yoyo: true, ease: 'sine.inOut'
        });
      });
      // grain + vignette
      stage.appendChild(H.el('div', { style: {
        position: 'absolute', inset: 0,
        background: 'radial-gradient(140% 100% at 50% 50%, transparent 60%, rgba(0,0,0,.5) 100%)',
        pointerEvents: 'none'
      }}));
      stage.appendChild(H.el('div', { style: {
        position: 'absolute', inset: 0, pointerEvents: 'none',
        opacity: 0.08, mixBlendMode: 'overlay',
        backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"
      }}));
      return;
    }
    if (kind === 'grid') {
      stage.style.background = theme.bg;
      stage.appendChild(H.el('div', { class: 'gen-grid', style: {
        position: 'absolute', inset: '-10%',
        backgroundImage:
          'linear-gradient(' + theme.mid + '22 1px, transparent 1px),' +
          'linear-gradient(90deg, ' + theme.a1 + '15 1px, transparent 1px)',
        backgroundSize: '80px 80px, 80px 80px',
        maskImage: 'radial-gradient(80% 60% at 50% 50%, #000 30%, transparent 90%)',
        WebkitMaskImage: 'radial-gradient(80% 60% at 50% 50%, #000 30%, transparent 90%)',
        opacity: 0.5
      }}));
      // glow
      stage.appendChild(H.el('div', { style: {
        position: 'absolute', inset: 0,
        background: 'radial-gradient(50% 40% at 50% 50%, ' + theme.mid + '33, transparent 70%)',
        pointerEvents: 'none'
      }}));
      return;
    }
    if (kind === 'particles' || kind === 'stars') {
      stage.style.background = theme.bg;
      var count = kind === 'stars' ? 120 : 60;
      for (var i = 0; i < count; i++) {
        var size = kind === 'stars' ? (1 + Math.random() * 2) : (2 + Math.random() * 4);
        var c = i % 2 === 0 ? theme.a1 : theme.a2;
        var dot = H.el('div', { style: {
          position: 'absolute',
          left: (Math.random() * 100) + '%',
          top: (Math.random() * 100) + '%',
          width: size + 'px', height: size + 'px',
          borderRadius: '50%',
          background: kind === 'stars' ? '#fff' : c,
          boxShadow: '0 0 ' + (size * 3) + 'px ' + c,
          opacity: 0.3 + Math.random() * 0.7
        }});
        stage.appendChild(dot);
        gsap.to(dot, {
          opacity: 0.1, duration: 1.5 + Math.random() * 2,
          repeat: -1, yoyo: true, ease: 'sine.inOut',
          delay: Math.random()
        });
        if (kind === 'particles') {
          gsap.to(dot, {
            y: '-=' + (h * (0.3 + Math.random() * 0.4)),
            duration: 6 + Math.random() * 4,
            repeat: -1, ease: 'none', delay: Math.random() * 4
          });
        }
      }
      return;
    }
  }

  // ---------- Foreground content + reveal + VISUAL DECORATIONS ----------
  function buildContent(stage, layout, lines, prompt, theme, reveal, w, h) {
    var H = SwishlyTemplates.helpers;

    // ===== DECORATION LAYER (shapes, orbs, lines — makes it look like real motion graphics) =====
    var decoLayer = H.el('div', { style: {
      position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden'
    }});

    // Floating geometric shapes (circles, rounded rects)
    for (var d = 0; d < 8; d++) {
      var shapeSize = w * (0.08 + Math.random() * 0.14);
      var isCircle = Math.random() > 0.4;
      var shape = H.el('div', { class: 'gen-shape', style: {
        position: 'absolute',
        left: (Math.random() * 90) + '%',
        top: (Math.random() * 90) + '%',
        width: shapeSize + 'px', height: shapeSize + 'px',
        borderRadius: isCircle ? '50%' : (shapeSize * 0.2) + 'px',
        border: '2px solid ' + (d % 2 === 0 ? theme.a1 : theme.a2) + '44',
        background: (d % 3 === 0) ? (theme.a1 + '0a') : 'transparent',
        opacity: 0
      }});
      decoLayer.appendChild(shape);
    }

    // Glowing orbs (soft blurred circles)
    for (var o = 0; o < 4; o++) {
      var orbSize = w * (0.15 + Math.random() * 0.2);
      var orb = H.el('div', { class: 'gen-orb', style: {
        position: 'absolute',
        left: (10 + Math.random() * 80) + '%',
        top: (10 + Math.random() * 80) + '%',
        width: orbSize + 'px', height: orbSize + 'px',
        borderRadius: '50%',
        background: 'radial-gradient(closest-side, ' + (o % 2 === 0 ? theme.a1 : theme.a2) + '55, transparent 70%)',
        filter: 'blur(40px)',
        opacity: 0
      }});
      decoLayer.appendChild(orb);
    }

    // Animated horizontal lines
    for (var ln = 0; ln < 3; ln++) {
      var lineEl = H.el('div', { class: 'gen-deco-line', style: {
        position: 'absolute',
        left: (5 + Math.random() * 30) + '%',
        top: (20 + ln * 30) + '%',
        width: (w * (0.15 + Math.random() * 0.25)) + 'px',
        height: '2px',
        background: 'linear-gradient(90deg, transparent, ' + theme.a1 + ', transparent)',
        borderRadius: '2px',
        transformOrigin: 'left',
        transform: 'scaleX(0)',
        opacity: 0.6
      }});
      decoLayer.appendChild(lineEl);
    }

    // Corner brackets (like a camera viewfinder)
    var bracketSize = w * 0.08;
    var corners = [
      { t: '8%', l: '8%', br: 'none', bb: 'none', btl: '4px' },
      { t: '8%', r: '8%', bl: 'none', bb: 'none', btr: '4px' },
      { b: '8%', l: '8%', br: 'none', bt: 'none', bbl: '4px' },
      { b: '8%', r: '8%', bl: 'none', bt: 'none', bbr: '4px' }
    ];
    corners.forEach(function (c, ci) {
      var corner = H.el('div', { class: 'gen-corner', style: {
        position: 'absolute',
        top: c.t || 'auto', bottom: c.b || 'auto',
        left: c.l || 'auto', right: c.r || 'auto',
        width: bracketSize + 'px', height: bracketSize + 'px',
        border: '2px solid ' + theme.a1 + '88',
        borderRight: c.br || '', borderBottom: c.bb || '',
        borderLeft: c.bl || '', borderTop: c.bt || '',
        borderTopLeftRadius: c.btl || '0', borderTopRightRadius: c.btr || '0',
        borderBottomLeftRadius: c.bbl || '0', borderBottomRightRadius: c.bbr || '0',
        opacity: 0
      }});
      decoLayer.appendChild(corner);
    });

    stage.appendChild(decoLayer);

    // ===== TEXT CONTENT LAYER =====
    var box = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: (h * 0.015) + 'px',
      padding: (w * 0.08) + 'px',
      textAlign: 'center',
      zIndex: 5
    }});

    // Eyebrow
    var pLow = (prompt || '').toLowerCase();
    var eyebrowText = null;
    if (/hook|attention|stop/.test(pLow)) eyebrowText = 'STOP SCROLLING';
    else if (/announc|launch|new/.test(pLow)) eyebrowText = 'JUST DROPPED';
    else if (/tutorial|how to|guide/.test(pLow)) eyebrowText = 'TUTORIAL';
    else if (/quote|wisdom/.test(pLow)) eyebrowText = 'WORDS TO LIVE BY';
    else if (/sale|offer|deal|discount/.test(pLow)) eyebrowText = 'LIMITED OFFER';
    else if (/tip|advice|hack/.test(pLow)) eyebrowText = 'PRO TIP';
    else if (/motivat|success|dream|goal/.test(pLow)) eyebrowText = 'MOTIVATION';
    else eyebrowText = '●  SWISHLY';

    var eyebrow = H.el('div', { class: 'gen-eb', style: {
      padding: '10px 18px',
      borderRadius: '999px',
      background: 'rgba(255,255,255,0.06)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      border: '1px solid rgba(255,255,255,0.12)',
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: (w * 0.02) + 'px',
      letterSpacing: '0.32em',
      color: theme.a1,
      textTransform: 'uppercase',
      textShadow: '0 0 14px ' + theme.a1 + '88'
    }, text: eyebrowText });
    box.appendChild(eyebrow);

    // Lines
    var fontSizes = lines.length === 1 ? [0.12]
      : lines.length === 2 ? [0.11, 0.085]
      : [0.09, 0.09, 0.09];
    var lineEls = lines.map(function (txt, i) {
      var lineWrap = H.el('div', { style: { overflow: 'hidden', padding: '0.04em 0' }});
      var inner = H.el('div', { class: 'gen-l gen-l' + i, style: {
        fontFamily: "'Inter', sans-serif",
        fontWeight: 800,
        fontSize: (w * fontSizes[i]) + 'px',
        lineHeight: 1.05,
        letterSpacing: '-0.03em',
        color: i === 1 && lines.length >= 2 ? theme.a2 : '#fff',
        textShadow: '0 0 40px ' + (i === 1 ? theme.a2 : 'rgba(255,255,255,0.2)') + ', 0 4px 20px rgba(0,0,0,0.5)',
        textTransform: 'uppercase',
        willChange: 'transform, opacity, filter'
      }, text: txt });
      lineWrap.appendChild(inner);
      box.appendChild(lineWrap);
      return inner;
    });

    // Accent bar
    var bar = H.el('div', { class: 'gen-bar', style: {
      width: (w * 0.2) + 'px', height: '4px',
      background: 'linear-gradient(90deg, ' + theme.a1 + ',' + theme.a2 + ')',
      borderRadius: '4px',
      marginTop: '18px',
      transformOrigin: 'left',
      transform: 'scaleX(0)',
      boxShadow: '0 0 20px ' + theme.a1 + '88'
    }});
    box.appendChild(bar);

    // Subtitle / tagline
    var sub = H.el('div', { class: 'gen-sub', style: {
      fontFamily: "'Space Grotesk', sans-serif",
      fontSize: (w * 0.024) + 'px',
      color: 'rgba(255,255,255,0.6)',
      marginTop: '12px',
      letterSpacing: '0.04em'
    }, text: 'swishly.ai · motion design' });
    box.appendChild(sub);

    stage.appendChild(box);

    // ===== ANIMATION TIMELINE =====
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});

    // Decorations animate in first (sets the stage)
    tl.to('.gen-corner', { opacity: 1, duration: 0.6, stagger: 0.08 }, 0);
    tl.to('.gen-orb', { opacity: 1, duration: 1.2, stagger: 0.15 }, 0);
    tl.to('.gen-shape', {
      opacity: 0.5, scale: 1, rotation: function () { return Math.random() * 30 - 15; },
      duration: 1.0, stagger: 0.08, ease: 'back.out(1.3)'
    }, 0.2);
    tl.to('.gen-deco-line', { scaleX: 1, duration: 0.8, stagger: 0.12 }, 0.4);

    // Floating animation on shapes (continuous)
    var shapes = stage.querySelectorAll('.gen-shape');
    shapes.forEach(function (s, i) {
      gsap.to(s, {
        y: (i % 2 ? -1 : 1) * (20 + i * 5),
        x: (i % 3 === 0 ? 1 : -1) * (10 + i * 3),
        rotation: '+=' + (i % 2 ? 15 : -15),
        duration: 4 + i * 0.5,
        repeat: -1, yoyo: true, ease: 'sine.inOut'
      });
    });
    var orbs = stage.querySelectorAll('.gen-orb');
    orbs.forEach(function (ob, i) {
      gsap.to(ob, {
        x: (i % 2 ? 1 : -1) * w * 0.05,
        y: (i % 2 ? -1 : 1) * h * 0.03,
        duration: 6 + i, repeat: -1, yoyo: true, ease: 'sine.inOut'
      });
    });

    // Eyebrow
    tl.from(eyebrow, { y: -16, opacity: 0, scale: 0.9, duration: 0.7 }, 0.5);

    // Text reveal
    if (reveal === 'slam') {
      tl.from(lineEls, {
        yPercent: 140, opacity: 0, filter: 'blur(24px)',
        duration: 1.0, stagger: 0.15
      }, 0.7);
    } else if (reveal === 'fade-blur') {
      tl.from(lineEls, {
        scale: 1.12, opacity: 0, filter: 'blur(20px)',
        duration: 1.5, stagger: 0.28, ease: 'power3.out'
      }, 0.7);
    } else if (reveal === 'flow') {
      tl.from(lineEls, {
        y: 40, opacity: 0, filter: 'blur(12px)',
        duration: 1.3, stagger: 0.24
      }, 0.7);
    } else if (reveal === 'glitch') {
      tl.from(lineEls, { opacity: 0, x: -30, duration: 0.4, stagger: 0.1 }, 0.7);
      lineEls.forEach(function (el) {
        tl.to(el, {
          x: function () { return (Math.random() - 0.5) * 18; },
          duration: 0.05, repeat: 8, yoyo: true, ease: 'none'
        }, '<');
        tl.to(el, { x: 0, duration: 0.2 });
      });
    } else if (reveal === 'per-letter') {
      lineEls.forEach(function (el, i) {
        var txt = el.textContent;
        el.textContent = '';
        var letters = [];
        txt.split('').forEach(function (ch) {
          var span = H.el('span', { style: { display: 'inline-block', willChange: 'transform, opacity' }, text: ch === ' ' ? '\u00A0' : ch });
          el.appendChild(span);
          letters.push(span);
        });
        tl.from(letters, {
          yPercent: 120, opacity: 0, filter: 'blur(8px)',
          duration: 0.55, stagger: 0.025, ease: 'expo.out'
        }, i === 0 ? 0.7 : '+=0.1');
      });
    }

    // Bar + sub
    tl.to(bar, { scaleX: 1, duration: 0.8, ease: 'expo.out' }, '-=0.5');
    tl.from(sub, { y: 14, opacity: 0, duration: 0.6 }, '-=0.4');

    // Gentle breathing on text
    tl.to(lineEls, {
      scale: 1.015, duration: 2.4, ease: 'sine.inOut',
      yoyo: true, repeat: -1
    }, '+=0.5');

    return tl;
  }

  // ---------- Main: generate animation from prompt ----------
  function generate(prompt) {
    var theme  = detectTheme(prompt);
    var lines  = extractContent(prompt);
    var layout = detectLayout(prompt, lines);
    var reveal = pickReveal(prompt);
    var bg     = pickBG(prompt, theme);

    return {
      theme: theme,
      lines: lines,
      layout: layout,
      reveal: reveal,
      bg: bg
    };
  }

  // ---------- The actual template that uses the generator ----------
  SwishlyTemplates.register({
    id: 'auto-generate',
    name: 'AI Auto-Generate',
    category: 'graphics',
    tier: 'pro',
    duration: 7,
    defaults: {
      prompt: 'Stop scrolling — your future self is watching',
      themeKey: 'auto',
      bgStyle: 'auto',
      reveal: 'auto',
      seed: 1,
      line1: '',
      line2: '',
      line3: '',
      accent1: '',
      accent2: ''
    },
    schema: [
      { key: 'prompt', label: 'Prompt', type: 'textarea' },
      { key: 'themeKey', label: 'Theme', type: 'select', options: [
        { value: 'auto',   label: 'Auto-detect' },
        { value: 'cyber',  label: 'Cyber' },
        { value: 'sunset', label: 'Sunset' },
        { value: 'forest', label: 'Forest' },
        { value: 'royal',  label: 'Royal' },
        { value: 'mono',   label: 'Mono' },
        { value: 'rose',   label: 'Rose' },
        { value: 'ocean',  label: 'Ocean' },
        { value: 'money',  label: 'Money' },
        { value: 'danger', label: 'Danger' }
      ]},
      { key: 'bgStyle', label: 'Background', type: 'select', options: [
        { value: 'auto',      label: 'Auto-decide' },
        { value: 'mesh',      label: 'Mesh gradient' },
        { value: 'grid',      label: 'Tech grid' },
        { value: 'particles', label: 'Particles' },
        { value: 'stars',     label: 'Starfield' },
        { value: 'solid',     label: 'Solid' }
      ]},
      { key: 'reveal', label: 'Reveal', type: 'select', options: [
        { value: 'auto',       label: 'Auto-decide' },
        { value: 'slam',       label: 'Slam in' },
        { value: 'fade-blur',  label: 'Fade + blur' },
        { value: 'flow',       label: 'Smooth flow' },
        { value: 'glitch',     label: 'Glitch jitter' },
        { value: 'per-letter', label: 'Per-letter' }
      ]},
      { key: 'seed', label: 'Variation', type: 'range', min: 1, max: 20, step: 1 },
      { key: 'line1', label: 'Override L1', type: 'text' },
      { key: 'line2', label: 'Override L2', type: 'text' },
      { key: 'line3', label: 'Override L3', type: 'text' },
      { key: 'accent1', label: 'Custom A1', type: 'color' },
      { key: 'accent2', label: 'Custom A2', type: 'color' }
    ],
    build: function (stage, p) {
      var H = SwishlyTemplates.helpers;
      H.clear(stage);
      var sz = H.stageSize(stage);
      var w = sz.w, h = sz.h;

      // Seed for deterministic variation
      var oldRandom = Math.random;
      var seedVal = (p.seed || 1) * 9301 + 49297;
      Math.random = function () {
        seedVal = (seedVal * 9301 + 49297) % 233280;
        return seedVal / 233280;
      };

      var gen = generate(p.prompt || '');
      // Allow user overrides
      if (p.themeKey && p.themeKey !== 'auto' && THEMES[p.themeKey]) gen.theme = THEMES[p.themeKey];
      if (p.bgStyle && p.bgStyle !== 'auto') gen.bg = p.bgStyle;
      if (p.reveal && p.reveal !== 'auto') gen.reveal = p.reveal;
      if (p.line1) gen.lines[0] = p.line1;
      if (p.line2) { while (gen.lines.length < 2) gen.lines.push(''); gen.lines[1] = p.line2; }
      if (p.line3) { while (gen.lines.length < 3) gen.lines.push(''); gen.lines[2] = p.line3; }
      gen.lines = gen.lines.filter(Boolean);
      if (p.accent1) gen.theme = Object.assign({}, gen.theme, { a1: p.accent1 });
      if (p.accent2) gen.theme = Object.assign({}, gen.theme, { a2: p.accent2 });

      buildBG(stage, gen.bg, gen.theme, w, h);
      var tl = buildContent(stage, gen.layout, gen.lines, p.prompt || '', gen.theme, gen.reveal, w, h);

      Math.random = oldRandom;
      return { timeline: tl };
    }
  });

  global.SwishlyGenerator = { generate: generate, themes: THEMES };
})(window);
