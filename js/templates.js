/* ============================================================
   Swishly — Template Registry
   Each template is a config object with:
     id, name, category, tier, duration (s),
     defaults: { ...properties }
     schema:   [ { key, label, type, ... } ]   (auto-rendered in props panel)
     build(stage, props):  returns { timeline }   GSAP timeline
   ============================================================ */
(function (global) {
  'use strict';

  // ---------- Helpers ----------
  function el(tag, attrs, children) {
    const e = document.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        if (k === 'style') Object.assign(e.style, attrs.style);
        else if (k === 'class') e.className = attrs[k];
        else if (k === 'text') e.textContent = attrs[k];
        else if (k === 'html') e.innerHTML = attrs[k];
        else if (k.startsWith('data-')) e.setAttribute(k, attrs[k]);
        else e.setAttribute(k, attrs[k]);
      }
    }
    if (children) {
      (Array.isArray(children) ? children : [children]).forEach(function (c) {
        if (c) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
      });
    }
    return e;
  }
  function clear(node) { while (node.firstChild) node.removeChild(node.firstChild); }
  function px(n) { return n + 'px'; }
  function rand(min, max) { return min + Math.random() * (max - min); }

  // Robust stage dimensions — uses inline width/height if set, then clientWidth,
  // then bounding rect, then sane defaults so build() never gets 0.
  function stageSize(stage) {
    var w = parseFloat(stage.style.width) || stage.clientWidth || stage.getBoundingClientRect().width || 1080;
    var h = parseFloat(stage.style.height) || stage.clientHeight || stage.getBoundingClientRect().height || 1920;
    if (w < 100) w = 1080;
    if (h < 100) h = 1920;
    return { w: w, h: h };
  }

  function pickGoogleFont(stack) {
    // we already preloaded Inter, Space Grotesk, JetBrains Mono in index.html
    return stack || "'Inter', sans-serif";
  }

  // Common schema field types: text, color, number, range, select, palette, fontWeight
  const PALETTES = {
    neon:    ['#0a0a0f', '#ff2bd6', '#00f0ff', '#7a2bff', '#ffffff'],
    sunset:  ['#1a0b2e', '#f97316', '#ec4899', '#facc15', '#fff7ed'],
    mono:    ['#0a0a0a', '#ffffff', '#a3a3a3', '#525252', '#262626'],
    pastel:  ['#fef3f2', '#a78bfa', '#f472b6', '#60a5fa', '#34d399'],
    apple:   ['#000000', '#ffffff', '#86868b', '#0071e3', '#f5f5f7'],
    cyber:   ['#020617', '#22d3ee', '#a855f7', '#ec4899', '#f8fafc'],
    forest:  ['#0a1f17', '#34d399', '#fbbf24', '#f8fafc', '#064e3b'],
    crimson: ['#1a0a0a', '#dc2626', '#fbbf24', '#fef3c7', '#7f1d1d']
  };

  const TEMPLATES = {};
  function register(t) { TEMPLATES[t.id] = t; }

  // expose
  global.SwishlyTemplates = {
    all: function () { return Object.values(TEMPLATES); },
    byId: function (id) { return TEMPLATES[id]; },
    byCategory: function (cat) {
      if (!cat || cat === 'all') return Object.values(TEMPLATES);
      return Object.values(TEMPLATES).filter(function (t) { return t.category === cat; });
    },
    register: register,
    palettes: PALETTES,
    helpers: { el: el, clear: clear, px: px, rand: rand, pickGoogleFont: pickGoogleFont, stageSize: stageSize }
  };

})(window);


/* ============================================================
   TEMPLATE 1: Kinetic Typography
   ============================================================ */
SwishlyTemplates.register({
  id: 'kinetic-type',
  name: 'Kinetic Typography',
  category: 'text',
  tier: 'mini',
  duration: 5,
  defaults: {
    line1: 'BIG IDEAS',
    line2: 'MOVE',
    line3: 'FAST',
    bg: '#0a0a0f',
    color1: '#ffffff',
    color2: '#f472b6',
    color3: '#a78bfa',
    fontWeight: 900,
    speed: 1
  },
  schema: [
    { key: 'line1', label: 'Line 1', type: 'text' },
    { key: 'line2', label: 'Line 2', type: 'text' },
    { key: 'line3', label: 'Line 3', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'color1', label: 'Color 1', type: 'color' },
    { key: 'color2', label: 'Color 2', type: 'color' },
    { key: 'color3', label: 'Color 3', type: 'color' },
    { key: 'fontWeight', label: 'Weight', type: 'select', options: [
        { value: 700, label: 'Bold' }, { value: 800, label: 'XBold' }, { value: 900, label: 'Black' }
    ]},
    { key: 'speed', label: 'Speed', type: 'range', min: 0.5, max: 2, step: 0.1 }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w, h = sz.h;
    // Cinematic radial backdrop instead of flat color
    stage.style.background =
      'radial-gradient(80% 60% at 50% 30%, ' + p.color3 + '22, transparent 65%),' +
      'radial-gradient(60% 50% at 50% 80%, ' + p.color2 + '22, transparent 65%),' +
      p.bg;

    var wrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      fontFamily: H.pickGoogleFont(),
      fontWeight: p.fontWeight,
      textTransform: 'uppercase',
      letterSpacing: '-0.03em',
      lineHeight: '0.9',
      gap: '0.05em'
    }});
    [
      { text: p.line1, color: p.color1, size: 0.13, glow: false },
      { text: p.line2, color: p.color2, size: 0.18, glow: true  },
      { text: p.line3, color: p.color3, size: 0.13, glow: false }
    ].forEach(function (row) {
      var box = H.el('div', { style: { overflow: 'hidden', padding: '0.05em 0' }});
      var word = H.el('div', {
        class: 'kt-word',
        style: {
          fontSize: (w * row.size) + 'px',
          color: row.color,
          willChange: 'transform, opacity, filter',
          textShadow: row.glow ? '0 0 40px ' + row.color + 'aa, 0 4px 30px rgba(0,0,0,0.3)' : '0 4px 20px rgba(0,0,0,0.4)'
        },
        text: row.text
      });
      box.appendChild(word);
      wrap.appendChild(box);
    });
    stage.appendChild(wrap);

    // Subtle film grain overlay
    stage.appendChild(H.el('div', { style: {
      position: 'absolute', inset: 0, pointerEvents: 'none',
      opacity: 0.06, mixBlendMode: 'overlay',
      backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"
    }}));

    var words = wrap.querySelectorAll('.kt-word');
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    // Anticipation + slam in (motion-blur via filter)
    tl.from(words, {
      yPercent: 140, opacity: 0, filter: 'blur(28px)',
      duration: 1.0 / p.speed, stagger: 0.16 / p.speed,
      ease: 'expo.out'
    });
    // Settle scale (overshoot + return)
    tl.to(words, {
      scale: 1.04, duration: 0.5 / p.speed, ease: 'power2.out'
    }, '<+=0.4');
    tl.to(words, {
      scale: 1, duration: 0.7 / p.speed, ease: 'sine.inOut'
    }, '>');
    // Hold breath
    tl.to(words, {
      scale: 1.025, duration: 1.6, ease: 'sine.inOut',
      yoyo: true, repeat: 1
    }, '+=0.2');
    // Exit
    tl.to(words, {
      yPercent: -140, opacity: 0, filter: 'blur(20px)',
      duration: 0.6 / p.speed, stagger: 0.08 / p.speed, ease: 'power3.in'
    }, '+=0.3');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 2: Logo Reveal (shape morph)
   ============================================================ */
SwishlyTemplates.register({
  id: 'logo-reveal',
  name: 'Logo Reveal',
  category: 'logo',
  tier: 'mini',
  duration: 4,
  defaults: {
    brand: 'SWISHLY',
    tagline: 'motion, instantly.',
    bg: '#0a0a0f',
    accent: '#a78bfa',
    accent2: '#f472b6',
    textColor: '#ffffff'
  },
  schema: [
    { key: 'brand', label: 'Brand', type: 'text' },
    { key: 'tagline', label: 'Tagline', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'accent', label: 'Accent', type: 'color' },
    { key: 'accent2', label: 'Accent 2', type: 'color' },
    { key: 'textColor', label: 'Text', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;

    var w = stage.clientWidth, h = stage.clientHeight;
    var R = Math.min(w, h) * 0.18;

    var center = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: '24px'
    }});

    // Mark (animated SVG)
    var mark = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    mark.setAttribute('viewBox', '0 0 100 100');
    mark.setAttribute('width', R);
    mark.setAttribute('height', R);
    mark.style.overflow = 'visible';
    mark.innerHTML =
      '<defs><linearGradient id="lg" x1="0" x2="1" y1="0" y2="1">' +
      '<stop offset="0" stop-color="' + p.accent + '"/>' +
      '<stop offset="1" stop-color="' + p.accent2 + '"/>' +
      '</linearGradient></defs>' +
      '<circle class="lr-bg" cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="2"/>' +
      '<path class="lr-arc" d="M 10 70 C 30 70, 30 30, 50 30 S 70 70, 90 70" fill="none" stroke="url(#lg)" stroke-width="6" stroke-linecap="round"/>' +
      '<circle class="lr-dot lr-dot-l" cx="10" cy="70" r="4" fill="' + p.accent + '"/>' +
      '<circle class="lr-dot lr-dot-r" cx="90" cy="70" r="4" fill="' + p.accent2 + '"/>';
    center.appendChild(mark);

    var brandEl = H.el('div', {
      style: {
        fontFamily: H.pickGoogleFont(),
        fontWeight: 800, fontSize: (w * 0.075) + 'px',
        color: p.textColor, letterSpacing: '0.02em',
        overflow: 'hidden'
      }
    });
    var brandInner = H.el('div', { class: 'lr-brand', text: p.brand,
      style: { display: 'inline-block', willChange: 'transform, opacity' }
    });
    brandEl.appendChild(brandInner);
    center.appendChild(brandEl);

    var tag = H.el('div', {
      class: 'lr-tag',
      style: {
        fontFamily: "'Space Grotesk', sans-serif",
        fontSize: (w * 0.022) + 'px',
        color: 'rgba(255,255,255,0.55)', letterSpacing: '0.18em',
        textTransform: 'uppercase'
      },
      text: p.tagline
    });
    center.appendChild(tag);
    stage.appendChild(center);

    var arc = mark.querySelector('.lr-arc');
    var len = arc.getTotalLength();
    arc.style.strokeDasharray = len;
    arc.style.strokeDashoffset = len;

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    tl.fromTo(arc, { strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.2 });
    tl.from(['.lr-dot-l', '.lr-dot-r'], { scale: 0, transformOrigin: 'center', duration: 0.5, stagger: 0.08 }, '<0.2');
    tl.from(brandInner, { yPercent: 110, opacity: 0, filter: 'blur(16px)', duration: 0.8 }, '-=0.4');
    tl.from(tag, { y: 18, opacity: 0, duration: 0.6 }, '-=0.4');
    tl.to(mark, { rotate: 6, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: 1 }, '-=0.3');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 3: Countdown
   ============================================================ */
SwishlyTemplates.register({
  id: 'countdown',
  name: 'Countdown',
  category: 'graphics',
  tier: 'mini',
  duration: 5,
  defaults: {
    from: 5,
    label: 'STARTING SOON',
    bg: '#000000',
    accent: '#a78bfa',
    accent2: '#f472b6'
  },
  schema: [
    { key: 'from', label: 'Start at', type: 'number', min: 1, max: 10 },
    { key: 'label', label: 'Label', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'accent', label: 'Accent', type: 'color' },
    { key: 'accent2', label: 'Accent 2', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;

    var w = stage.clientWidth, h = stage.clientHeight;
    var size = Math.min(w, h) * 0.6;

    var wrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: '24px'
    }});

    var ringBox = H.el('div', { style: {
      position: 'relative', width: size + 'px', height: size + 'px'
    }});
    var ring = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    ring.setAttribute('viewBox', '0 0 100 100');
    ring.setAttribute('width', size);
    ring.setAttribute('height', size);
    ring.style.transform = 'rotate(-90deg)';
    ring.innerHTML =
      '<defs><linearGradient id="cd-g" x1="0" x2="1" y1="0" y2="1">' +
      '<stop offset="0" stop-color="' + p.accent + '"/>' +
      '<stop offset="1" stop-color="' + p.accent2 + '"/>' +
      '</linearGradient></defs>' +
      '<circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,.06)" stroke-width="2"/>' +
      '<circle class="cd-ring" cx="50" cy="50" r="44" fill="none" stroke="url(#cd-g)" stroke-width="3" stroke-linecap="round" />';
    ringBox.appendChild(ring);

    var num = H.el('div', {
      style: {
        position: 'absolute', inset: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: H.pickGoogleFont(), fontWeight: 800,
        fontSize: (size * 0.5) + 'px',
        color: '#fff', letterSpacing: '-0.04em'
      },
      text: String(p.from)
    });
    ringBox.appendChild(num);
    wrap.appendChild(ringBox);

    var label = H.el('div', {
      style: {
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (w * 0.022) + 'px',
        color: 'rgba(255,255,255,0.6)',
        letterSpacing: '0.32em', textTransform: 'uppercase'
      },
      text: p.label
    });
    wrap.appendChild(label);
    stage.appendChild(wrap);

    var ringPath = ring.querySelector('.cd-ring');
    var len = 2 * Math.PI * 44;
    ringPath.style.strokeDasharray = len;

    var tl = gsap.timeline();
    var n = p.from;
    for (var i = 0; i < n; i++) {
      var val = n - i;
      (function (val, i) {
        tl.add(function () { num.textContent = String(val); }, i * 0.85);
        tl.fromTo(num, { scale: 1.3, opacity: 0, filter: 'blur(20px)' },
          { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.4, ease: 'expo.out' }, i * 0.85);
        tl.fromTo(ringPath, { strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.85, ease: 'power2.inOut' }, i * 0.85);
        tl.to(num, { scale: 0.8, opacity: 0, filter: 'blur(16px)', duration: 0.25, ease: 'power2.in' }, i * 0.85 + 0.7);
      })(val, i);
    }
    tl.from(label, { opacity: 0, y: 20, duration: 0.5 }, 0);
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 4: Bar Chart
   ============================================================ */
SwishlyTemplates.register({
  id: 'bar-chart',
  name: 'Bar Chart',
  category: 'data',
  tier: 'mini',
  duration: 4,
  defaults: {
    title: 'Q4 GROWTH',
    labels: 'Jan,Feb,Mar,Apr,May',
    values: '32,48,61,75,92',
    bg: '#0a0a0f',
    accent: '#a78bfa',
    accent2: '#f472b6'
  },
  schema: [
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'labels', label: 'Labels', type: 'text' },
    { key: 'values', label: 'Values', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'accent', label: 'Bar start', type: 'color' },
    { key: 'accent2', label: 'Bar end', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;

    var labels = (p.labels || '').split(',').map(function (s) { return s.trim(); });
    var values = (p.values || '').split(',').map(function (s) { return parseFloat(s) || 0; });
    var max = Math.max.apply(null, values.concat([1]));
    var sz = H.stageSize(stage);
    var w = sz.w, h = sz.h;

    var wrap = H.el('div', { style: {
      position: 'absolute', inset: '8% 8% 10% 8%',
      display: 'flex', flexDirection: 'column'
    }});
    var title = H.el('div', {
      style: {
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (w * 0.022) + 'px',
        color: 'rgba(255,255,255,0.55)',
        letterSpacing: '0.28em', textTransform: 'uppercase',
        marginBottom: '24px'
      }, text: p.title
    });
    wrap.appendChild(title);

    var chartArea = H.el('div', { style: {
      flex: 1, display: 'flex', flexDirection: 'column',
      minHeight: 0
    }});
    var bars = H.el('div', { style: {
      flex: 1,
      display: 'grid',
      gridTemplateColumns: 'repeat(' + values.length + ', 1fr)',
      gap: (w * 0.018) + 'px',
      alignItems: 'end',
      paddingBottom: '20px',
      borderBottom: '1px solid rgba(255,255,255,.07)',
      minHeight: 0
    }});
    var labelRow = H.el('div', { style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(' + values.length + ', 1fr)',
      gap: (w * 0.018) + 'px',
      marginTop: '14px'
    }});
    values.forEach(function (v, i) {
      var col = H.el('div', { class: 'bc-col', style: {
        display: 'flex', flexDirection: 'column',
        justifyContent: 'flex-end', alignItems: 'center',
        position: 'relative', height: '100%'
      }});
      var num = H.el('div', { class: 'bc-num',
        style: {
          fontFamily: H.pickGoogleFont(), fontWeight: 700,
          fontSize: (w * 0.025) + 'px', color: '#fff',
          marginBottom: '8px',
          fontVariantNumeric: 'tabular-nums'
        },
        text: String(v)
      });
      // Real height = (v/max) of the available chart space.
      // We use a wrapper with that height + bar inside that fills it.
      var barWrap = H.el('div', { class: 'bc-barwrap', style: {
        width: '100%',
        height: ((v / max) * 100) + '%',
        minHeight: '8px',
        display: 'flex', alignItems: 'flex-end'
      }});
      var bar = H.el('div', { class: 'bc-bar', style: {
        width: '100%', height: '100%',
        borderRadius: '10px 10px 4px 4px',
        background: 'linear-gradient(180deg, ' + p.accent + ' 0%, ' + p.accent2 + ' 100%)',
        boxShadow: '0 -10px 40px ' + p.accent + '55',
        transform: 'scaleY(0)',
        transformOrigin: 'bottom'
      }});
      barWrap.appendChild(bar);
      col.appendChild(num);
      col.appendChild(barWrap);
      bars.appendChild(col);

      var lab = H.el('div', { style: {
        textAlign: 'center',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (w * 0.018) + 'px',
        color: 'rgba(255,255,255,0.5)',
        textTransform: 'uppercase', letterSpacing: '0.16em'
      }, text: labels[i] || '' });
      labelRow.appendChild(lab);
    });
    chartArea.appendChild(bars);
    chartArea.appendChild(labelRow);
    wrap.appendChild(chartArea);
    stage.appendChild(wrap);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    tl.from(title, { opacity: 0, y: 20, duration: 0.5 });
    tl.from('.bc-num', { opacity: 0, y: 14, duration: 0.45, stagger: 0.08 }, '-=0.2');
    tl.to('.bc-bar', {
      scaleY: 1,
      duration: 1.0,
      stagger: 0.08,
      ease: 'expo.out'
    }, '-=0.4');
    tl.from(labelRow.children, { opacity: 0, y: 10, duration: 0.4, stagger: 0.05 }, '-=0.6');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 5: iOS Notification
   ============================================================ */
SwishlyTemplates.register({
  id: 'ios-notif',
  name: 'iOS Notification',
  category: 'ui',
  tier: 'mini',
  duration: 3.5,
  defaults: {
    appName: 'Swishly',
    title: 'Animation ready',
    body: 'Your motion graphic is done rendering.',
    bg: 'linear-gradient(135deg,#1f1147,#3a1d6b 60%,#7c3aed)',
    icon: '✨'
  },
  schema: [
    { key: 'appName', label: 'App name', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'body', label: 'Body', type: 'text' },
    { key: 'icon', label: 'Icon emoji', type: 'text' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;

    var w = stage.clientWidth;
    var card = H.el('div', { style: {
      position: 'absolute', top: '12%', left: '50%',
      transform: 'translate(-50%, 0)',
      width: (w * 0.82) + 'px',
      padding: '14px 16px',
      borderRadius: '20px',
      background: 'rgba(40, 40, 50, 0.55)',
      backdropFilter: 'blur(28px) saturate(160%)',
      WebkitBackdropFilter: 'blur(28px) saturate(160%)',
      border: '1px solid rgba(255,255,255,0.12)',
      boxShadow: '0 20px 60px rgba(0,0,0,.45)',
      display: 'flex', gap: '12px', alignItems: 'flex-start',
      opacity: 0
    }});
    var icon = H.el('div', { style: {
      width: '40px', height: '40px', borderRadius: '9px',
      background: 'linear-gradient(135deg,#a78bfa,#f472b6)',
      display: 'grid', placeItems: 'center', fontSize: '22px',
      flex: 'none'
    }, text: p.icon });
    var col = H.el('div', { style: { flex: 1, color: '#fff' }});
    var head = H.el('div', { style: {
      display: 'flex', justifyContent: 'space-between',
      fontSize: (w * 0.018) + 'px',
      color: 'rgba(255,255,255,0.7)', marginBottom: '2px',
      fontFamily: '-apple-system, "SF Pro Display", sans-serif',
      textTransform: 'uppercase', letterSpacing: '0.04em'
    }});
    head.appendChild(H.el('span', { text: p.appName }));
    head.appendChild(H.el('span', { text: 'now' }));
    col.appendChild(head);
    col.appendChild(H.el('div', {
      style: {
        fontSize: (w * 0.026) + 'px', fontWeight: 600,
        fontFamily: '-apple-system, "SF Pro Display", sans-serif',
        marginBottom: '2px'
      }, text: p.title
    }));
    col.appendChild(H.el('div', {
      style: {
        fontSize: (w * 0.022) + 'px',
        fontFamily: '-apple-system, "SF Pro Display", sans-serif',
        color: 'rgba(255,255,255,0.85)', lineHeight: 1.35
      }, text: p.body
    }));
    card.appendChild(icon);
    card.appendChild(col);
    stage.appendChild(card);

    var tl = gsap.timeline();
    tl.fromTo(card,
      { opacity: 0, y: -120, scale: 0.9, filter: 'blur(8px)' },
      { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 0.9, ease: 'back.out(1.4)' });
    tl.to(card, { y: -2, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: 1 }, '+=0.2');
    tl.to(card, { opacity: 0, y: -80, scale: 0.95, duration: 0.5, ease: 'power2.in' }, '+=0.4');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 6: Glitch Hook
   ============================================================ */
SwishlyTemplates.register({
  id: 'glitch-hook',
  name: 'Glitch Hook',
  category: 'social',
  tier: 'mini',
  duration: 4.5,
  defaults: {
    eyebrow: 'STOP SCROLLING',
    line1: 'THE FUTURE',
    line2: 'IS NOW',
    sub: 'Built in code. Rendered in seconds.',
    bg: '#07060d',
    accentA: '#00f0ff',
    accentB: '#ff2bd6'
  },
  schema: [
    { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
    { key: 'line1', label: 'Line 1', type: 'text' },
    { key: 'line2', label: 'Line 2', type: 'text' },
    { key: 'sub', label: 'Subtitle', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'accentA', label: 'Glitch A', type: 'color' },
    { key: 'accentB', label: 'Glitch B', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background =
      'radial-gradient(120% 80% at 50% 10%, #1a0b3a 0%, transparent 60%),' +
      'radial-gradient(100% 60% at 50% 100%, #2b0734 0%, transparent 55%),' +
      p.bg;

    var w = stage.clientWidth;
    var wrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: '18px', textAlign: 'center'
    }});
    var eb = H.el('div', {
      class: 'gh-eb',
      style: {
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (w * 0.022) + 'px',
        color: p.accentA, letterSpacing: '0.36em',
        textTransform: 'uppercase',
        textShadow: '0 0 16px ' + p.accentA + 'aa'
      }, text: p.eyebrow
    });
    wrap.appendChild(eb);

    function makeWord(text, color) {
      var box = H.el('div', { style: { overflow: 'hidden' }});
      var inner = H.el('div', {
        class: 'gh-w',
        style: {
          position: 'relative', display: 'inline-block',
          fontFamily: H.pickGoogleFont(), fontWeight: 900,
          fontSize: (w * 0.13) + 'px',
          color: '#fff', letterSpacing: '-0.03em',
          textTransform: 'uppercase',
          textShadow: '0 0 24px rgba(255,43,214,.35), 0 0 60px rgba(122,43,255,.25)',
          willChange: 'transform, opacity, filter'
        }
      });
      var main = H.el('span', { text: text, style: { position: 'relative', zIndex: 2 }});
      var a = H.el('span', { text: text, style: {
        position: 'absolute', left: 0, top: 0,
        color: p.accentA, mixBlendMode: 'screen',
        clipPath: 'polygon(0 0,100% 0,100% 33%,0 33%)',
        transform: 'translateX(-6px)'
      }});
      var b = H.el('span', { text: text, style: {
        position: 'absolute', left: 0, top: 0,
        color: p.accentB, mixBlendMode: 'screen',
        clipPath: 'polygon(0 66%,100% 66%,100% 100%,0 100%)',
        transform: 'translateX(6px)'
      }});
      inner.appendChild(a); inner.appendChild(b); inner.appendChild(main);
      box.appendChild(inner);
      return { box: box, inner: inner };
    }
    var w1 = makeWord(p.line1, p.accentA);
    var w2 = makeWord(p.line2, p.accentB);
    wrap.appendChild(w1.box);
    wrap.appendChild(w2.box);

    var sub = H.el('div', {
      class: 'gh-sub',
      style: {
        fontFamily: "'Space Grotesk', sans-serif",
        fontSize: (w * 0.024) + 'px',
        color: 'rgba(255,255,255,0.7)',
        marginTop: '12px',
        maxWidth: '80%'
      },
      text: p.sub
    });
    wrap.appendChild(sub);
    stage.appendChild(wrap);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    tl.from(eb, { y: 20, opacity: 0, duration: 0.5 });
    tl.from([w1.inner, w2.inner], {
      yPercent: 130, opacity: 0, filter: 'blur(20px)',
      duration: 0.85, stagger: 0.12
    }, '-=0.2');
    tl.to([w1.inner, w2.inner], {
      x: function () { return gsap.utils.random(-10, 10); },
      duration: 0.06, repeat: 8, yoyo: true, ease: 'none'
    }, '+=0.3');
    tl.to([w1.inner, w2.inner], { x: 0, duration: 0.2 });
    tl.from(sub, { y: 20, opacity: 0, filter: 'blur(8px)', duration: 0.6 }, '-=0.4');
    tl.to(stage, { duration: 0.8 }); // hold
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 7: Lower Third
   ============================================================ */
SwishlyTemplates.register({
  id: 'lower-third',
  name: 'Lower Third',
  category: 'overlay',
  tier: 'mini',
  duration: 4,
  defaults: {
    name: 'JANE COOPER',
    role: 'Lead Designer · Acme Inc.',
    accent: '#f472b6',
    bg: 'transparent',
    barColor: '#a78bfa'
  },
  schema: [
    { key: 'name', label: 'Name', type: 'text' },
    { key: 'role', label: 'Role', type: 'text' },
    { key: 'accent', label: 'Accent', type: 'color' },
    { key: 'barColor', label: 'Bar', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg === 'transparent' ? '#0c0c14' : p.bg;

    var w = stage.clientWidth;
    var wrap = H.el('div', { style: {
      position: 'absolute', left: '6%', bottom: '12%',
      display: 'flex', alignItems: 'center', gap: '16px'
    }});
    var bar = H.el('div', {
      class: 'lt-bar',
      style: {
        width: '8px', height: '64px',
        background: 'linear-gradient(180deg, ' + p.barColor + ',' + p.accent + ')',
        borderRadius: '8px',
        boxShadow: '0 0 18px ' + p.accent + 'cc'
      }
    });
    var col = H.el('div', { style: { overflow: 'hidden' }});
    var nameBox = H.el('div', { style: { overflow: 'hidden' }});
    var nameInner = H.el('div', {
      class: 'lt-name',
      style: {
        fontFamily: H.pickGoogleFont(), fontWeight: 800,
        fontSize: (w * 0.05) + 'px',
        color: '#fff', letterSpacing: '-0.01em',
        textTransform: 'uppercase'
      },
      text: p.name
    });
    nameBox.appendChild(nameInner);

    var roleBox = H.el('div', { style: { overflow: 'hidden', marginTop: '4px' }});
    var roleInner = H.el('div', {
      class: 'lt-role',
      style: {
        fontFamily: "'Space Grotesk', sans-serif",
        fontSize: (w * 0.023) + 'px',
        color: p.accent,
        letterSpacing: '0.04em'
      },
      text: p.role
    });
    roleBox.appendChild(roleInner);
    col.appendChild(nameBox);
    col.appendChild(roleBox);
    wrap.appendChild(bar);
    wrap.appendChild(col);
    stage.appendChild(wrap);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    tl.from(bar, { scaleY: 0, transformOrigin: 'bottom', duration: 0.7 });
    tl.from(nameInner, { yPercent: 110, opacity: 0, duration: 0.7 }, '-=0.3');
    tl.from(roleInner, { yPercent: 110, opacity: 0, duration: 0.6 }, '-=0.5');
    tl.to(stage, { duration: 1.6 });
    tl.to([nameInner, roleInner], { yPercent: -110, opacity: 0, duration: 0.5, stagger: 0.06, ease: 'power3.in' });
    tl.to(bar, { scaleY: 0, transformOrigin: 'top', duration: 0.4 }, '-=0.3');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 8: Particle Burst
   ============================================================ */
SwishlyTemplates.register({
  id: 'particle-burst',
  name: 'Particle Burst',
  category: 'graphics',
  tier: 'mini',
  duration: 4,
  defaults: {
    title: 'BOOM',
    bg: '#06030f',
    color1: '#a78bfa',
    color2: '#f472b6',
    color3: '#fbbf24',
    count: 80
  },
  schema: [
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'color1', label: 'Color 1', type: 'color' },
    { key: 'color2', label: 'Color 2', type: 'color' },
    { key: 'color3', label: 'Color 3', type: 'color' },
    { key: 'count', label: 'Particles', type: 'range', min: 30, max: 150, step: 10 }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;

    var w = stage.clientWidth, h = stage.clientHeight;
    var cx = w / 2, cy = h / 2;
    var colors = [p.color1, p.color2, p.color3];
    var particles = [];

    for (var i = 0; i < p.count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var dist = (Math.min(w, h) * 0.4) * (0.6 + Math.random() * 0.4);
      var size = 4 + Math.random() * 14;
      var dot = H.el('div', { style: {
        position: 'absolute', left: cx + 'px', top: cy + 'px',
        width: size + 'px', height: size + 'px',
        borderRadius: '50%',
        background: colors[i % colors.length],
        boxShadow: '0 0 ' + (size * 1.4) + 'px ' + colors[i % colors.length],
        transform: 'translate(-50%, -50%)',
        opacity: 0
      }});
      stage.appendChild(dot);
      particles.push({ dot: dot, x: Math.cos(ang) * dist, y: Math.sin(ang) * dist });
    }

    var titleBox = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center'
    }});
    var title = H.el('div', {
      class: 'pb-title',
      style: {
        fontFamily: H.pickGoogleFont(), fontWeight: 900,
        fontSize: (w * 0.16) + 'px', color: '#fff',
        letterSpacing: '-0.04em',
        textShadow: '0 0 40px ' + p.color1 + 'aa'
      }, text: p.title
    });
    titleBox.appendChild(title);
    stage.appendChild(titleBox);

    var tl = gsap.timeline();
    tl.fromTo(title, { scale: 0.4, opacity: 0, filter: 'blur(30px)' },
      { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.6, ease: 'back.out(2)' });
    particles.forEach(function (pt, i) {
      tl.to(pt.dot, {
        x: pt.x, y: pt.y, opacity: 1,
        duration: 0.9, ease: 'expo.out'
      }, 0.2 + (i % 5) * 0.02);
      tl.to(pt.dot, {
        opacity: 0, scale: 0.3, duration: 0.7, ease: 'power2.in'
      }, '+=0');
    });
    tl.to(title, { scale: 1.05, duration: 1.2, ease: 'sine.inOut', yoyo: true, repeat: 1 }, 0.6);
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 9: Money Stack (counter)
   ============================================================ */
SwishlyTemplates.register({
  id: 'money-counter',
  name: 'Money Counter',
  category: 'money',
  tier: 'mini',
  duration: 4,
  defaults: {
    label: 'TOTAL REVENUE',
    prefix: '$',
    suffix: '',
    target: 248750,
    bg: '#0a1f17',
    accent: '#34d399'
  },
  schema: [
    { key: 'label', label: 'Label', type: 'text' },
    { key: 'prefix', label: 'Prefix', type: 'text' },
    { key: 'suffix', label: 'Suffix', type: 'text' },
    { key: 'target', label: 'Target', type: 'number', min: 0 },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'accent', label: 'Accent', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background =
      'radial-gradient(60% 50% at 50% 40%, ' + p.accent + '22, transparent 70%),' + p.bg;

    var w = stage.clientWidth;
    var wrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: '16px'
    }});
    var label = H.el('div', {
      style: {
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (w * 0.022) + 'px',
        color: 'rgba(255,255,255,0.6)',
        letterSpacing: '0.32em', textTransform: 'uppercase'
      },
      text: p.label
    });
    var num = H.el('div', {
      class: 'mc-num',
      style: {
        fontFamily: H.pickGoogleFont(), fontWeight: 800,
        fontSize: (w * 0.13) + 'px',
        color: '#fff', letterSpacing: '-0.03em',
        fontVariantNumeric: 'tabular-nums',
        textShadow: '0 0 40px ' + p.accent + '88'
      }, text: p.prefix + '0' + p.suffix
    });
    var arrow = H.el('div', {
      style: {
        fontFamily: H.pickGoogleFont(), fontWeight: 700,
        fontSize: (w * 0.03) + 'px',
        color: p.accent, display: 'inline-flex', alignItems: 'center', gap: '6px'
      },
      html: '<span>▲</span> +24.8% this quarter'
    });
    wrap.appendChild(label);
    wrap.appendChild(num);
    wrap.appendChild(arrow);
    stage.appendChild(wrap);

    var counter = { val: 0 };
    var tl = gsap.timeline();
    tl.from(label, { y: 20, opacity: 0, duration: 0.5, ease: 'expo.out' });
    tl.fromTo(num, { scale: 0.6, opacity: 0, filter: 'blur(24px)' },
      { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.7, ease: 'back.out(1.4)' }, '-=0.2');
    tl.to(counter, {
      val: p.target, duration: 1.6, ease: 'power3.out',
      onUpdate: function () {
        num.textContent = p.prefix + Math.floor(counter.val).toLocaleString() + p.suffix;
      }
    }, '-=0.3');
    tl.from(arrow, { y: 20, opacity: 0, duration: 0.5, ease: 'expo.out' }, '-=0.5');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 10: Phone Mockup with Messages
   ============================================================ */
SwishlyTemplates.register({
  id: 'phone-messages',
  name: 'Phone Messages',
  category: 'social',
  tier: 'mini',
  duration: 5,
  defaults: {
    msg1: 'are you seeing this?',
    msg2: 'this whole thing was made with AI',
    msg3: 'no way 😳',
    bg: '#0a0a0f',
    bubbleA: '#1f2937',
    bubbleB: '#0084ff'
  },
  schema: [
    { key: 'msg1', label: 'Bubble 1 (left)', type: 'text' },
    { key: 'msg2', label: 'Bubble 2 (right)', type: 'text' },
    { key: 'msg3', label: 'Bubble 3 (left)', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'bubbleA', label: 'Their bubble', type: 'color' },
    { key: 'bubbleB', label: 'Your bubble', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;

    var w = stage.clientWidth, h = stage.clientHeight;
    var phoneW = Math.min(w * 0.66, h * 0.42);
    var phoneH = phoneW * 2.05;

    var phone = H.el('div', { style: {
      position: 'absolute', left: '50%', top: '50%',
      transform: 'translate(-50%, -50%)',
      width: phoneW + 'px', height: phoneH + 'px',
      background: '#000', borderRadius: (phoneW * 0.13) + 'px',
      border: '6px solid #1a1a1f',
      boxShadow: '0 30px 80px rgba(0,0,0,.6), inset 0 0 0 2px rgba(255,255,255,.05)',
      overflow: 'hidden'
    }});
    var notch = H.el('div', { style: {
      position: 'absolute', left: '50%', top: '8px',
      transform: 'translateX(-50%)',
      width: '32%', height: '20px',
      background: '#000', borderRadius: '999px',
      zIndex: 5
    }});
    var screen = H.el('div', { style: {
      position: 'absolute', inset: '0',
      background: 'linear-gradient(180deg, #1c1c24, #0a0a0f)',
      padding: (phoneW * 0.08) + 'px ' + (phoneW * 0.06) + 'px',
      paddingTop: (phoneW * 0.18) + 'px',
      display: 'flex', flexDirection: 'column', gap: '10px'
    }});

    function bubble(text, side, color) {
      var b = H.el('div', { class: 'pm-b' });
      Object.assign(b.style, {
        alignSelf: side === 'left' ? 'flex-start' : 'flex-end',
        maxWidth: '78%',
        padding: '10px 14px',
        background: color,
        color: '#fff',
        borderRadius: '20px',
        borderBottomLeftRadius: side === 'left' ? '6px' : '20px',
        borderBottomRightRadius: side === 'right' ? '6px' : '20px',
        fontFamily: '-apple-system, "SF Pro Display", sans-serif',
        fontSize: (phoneW * 0.05) + 'px',
        lineHeight: '1.3',
        opacity: 0
      });
      b.textContent = text;
      return b;
    }

    var b1 = bubble(p.msg1, 'left', p.bubbleA);
    var b2 = bubble(p.msg2, 'right', p.bubbleB);
    var b3 = bubble(p.msg3, 'left', p.bubbleA);
    screen.appendChild(b1); screen.appendChild(b2); screen.appendChild(b3);
    phone.appendChild(notch);
    phone.appendChild(screen);
    stage.appendChild(phone);

    var tl = gsap.timeline({ defaults: { ease: 'back.out(1.6)' }});
    tl.from(phone, { y: 60, opacity: 0, scale: 0.92, duration: 0.7, ease: 'expo.out' });
    [b1, b2, b3].forEach(function (b, i) {
      tl.fromTo(b, { y: 16, opacity: 0, scale: 0.85 },
        { y: 0, opacity: 1, scale: 1, duration: 0.5 }, i === 0 ? '+=0.3' : '+=0.6');
    });
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 11: Audio Visualizer
   ============================================================ */
SwishlyTemplates.register({
  id: 'audio-viz',
  name: 'Audio Visualizer',
  category: 'graphics',
  tier: 'mini',
  duration: 5,
  defaults: {
    title: 'NOW PLAYING',
    track: 'Midnight Drive',
    artist: 'Neon Dreams',
    bg: '#06030f',
    accent: '#a78bfa',
    accent2: '#22d3ee'
  },
  schema: [
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'track', label: 'Track', type: 'text' },
    { key: 'artist', label: 'Artist', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'accent', label: 'Bar A', type: 'color' },
    { key: 'accent2', label: 'Bar B', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;

    var w = stage.clientWidth;
    var wrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: '24px'
    }});
    var title = H.el('div', {
      style: {
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (w * 0.022) + 'px',
        color: 'rgba(255,255,255,0.5)',
        letterSpacing: '0.32em', textTransform: 'uppercase'
      }, text: p.title
    });
    var track = H.el('div', {
      style: {
        fontFamily: H.pickGoogleFont(), fontWeight: 700,
        fontSize: (w * 0.06) + 'px', color: '#fff'
      }, text: p.track
    });
    var artist = H.el('div', {
      style: {
        fontFamily: "'Space Grotesk', sans-serif",
        fontSize: (w * 0.024) + 'px',
        color: 'rgba(255,255,255,0.55)'
      }, text: p.artist
    });
    var viz = H.el('div', { style: {
      display: 'flex', alignItems: 'flex-end',
      gap: (w * 0.008) + 'px',
      height: (w * 0.32) + 'px',
      marginTop: '12px'
    }});
    var bars = [];
    for (var i = 0; i < 28; i++) {
      var bar = H.el('div', { class: 'av-bar', style: {
        width: (w * 0.012) + 'px',
        height: '20%', borderRadius: '6px',
        background: 'linear-gradient(180deg, ' + p.accent + ',' + p.accent2 + ')',
        boxShadow: '0 0 14px ' + p.accent + '88'
      }});
      viz.appendChild(bar);
      bars.push(bar);
    }
    wrap.appendChild(title);
    wrap.appendChild(track);
    wrap.appendChild(artist);
    wrap.appendChild(viz);
    stage.appendChild(wrap);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    tl.from([title, track, artist], { y: 20, opacity: 0, duration: 0.6, stagger: 0.1 });
    tl.from(bars, { scaleY: 0, transformOrigin: 'bottom', duration: 0.4, stagger: 0.02 }, '-=0.3');
    bars.forEach(function (b, i) {
      gsap.to(b, {
        height: function () { return (20 + Math.random() * 80) + '%'; },
        duration: 0.18 + Math.random() * 0.2,
        repeat: -1, yoyo: true,
        ease: 'sine.inOut',
        delay: i * 0.02
      });
    });
    tl.to(stage, { duration: 3 }); // hold for the loop
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 12: Apple-Style Word Reveal
   ============================================================ */
SwishlyTemplates.register({
  id: 'apple-reveal',
  name: 'Apple Reveal',
  category: 'launch',
  tier: 'mini',
  duration: 5,
  defaults: {
    pre: 'Introducing',
    word: 'Velocity',
    post: 'Speed, redefined.',
    bg: '#000000',
    text: '#f5f5f7',
    accent: '#0071e3'
  },
  schema: [
    { key: 'pre', label: 'Pre-text', type: 'text' },
    { key: 'word', label: 'Hero word', type: 'text' },
    { key: 'post', label: 'Tagline', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' },
    { key: 'accent', label: 'Accent', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;

    var w = stage.clientWidth;
    var wrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: '14px', textAlign: 'center'
    }});
    var pre = H.el('div', {
      style: {
        fontFamily: '-apple-system, "SF Pro Display", "Inter", sans-serif',
        fontSize: (w * 0.04) + 'px', fontWeight: 400,
        color: p.text, opacity: 0.7
      }, text: p.pre
    });
    var word = H.el('div', {
      style: {
        fontFamily: '-apple-system, "SF Pro Display", "Inter", sans-serif',
        fontWeight: 700, fontSize: (w * 0.14) + 'px',
        background: 'linear-gradient(180deg, ' + p.text + ' 0%, ' + p.accent + ' 100%)',
        WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
        letterSpacing: '-0.04em'
      }, text: p.word
    });
    var post = H.el('div', {
      style: {
        fontFamily: '-apple-system, "SF Pro Display", "Inter", sans-serif',
        fontSize: (w * 0.03) + 'px', fontWeight: 400,
        color: p.text, opacity: 0.7
      }, text: p.post
    });
    wrap.appendChild(pre); wrap.appendChild(word); wrap.appendChild(post);
    stage.appendChild(wrap);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    tl.from(pre, { y: 30, opacity: 0, filter: 'blur(8px)', duration: 1.0 });
    tl.from(word, { scale: 1.18, opacity: 0, filter: 'blur(20px)', duration: 1.4 }, '-=0.4');
    tl.from(post, { y: 30, opacity: 0, filter: 'blur(8px)', duration: 1.0 }, '-=0.6');
    tl.to(word, { scale: 1.02, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: 1 }, '-=0.2');
    return { timeline: tl };
  }
});


/* ============================================================
   FONT REGISTRY (used by 'font' schema type)
   ============================================================ */
SwishlyTemplates.fonts = [
  { value: "'Inter', sans-serif",          label: 'Inter' },
  { value: "'Space Grotesk', sans-serif",  label: 'Space Grotesk' },
  { value: "'JetBrains Mono', monospace",  label: 'JetBrains Mono' },
  { value: "Georgia, 'Times New Roman', serif", label: 'Georgia (serif)' },
  { value: "-apple-system, 'SF Pro Display', sans-serif", label: 'SF Pro / system' },
  { value: "'Courier New', monospace",     label: 'Courier' }
];


/* ============================================================
   TEMPLATE 13: Liquid Gradient Loop (abstract ambient)
   ============================================================ */
SwishlyTemplates.register({
  id: 'liquid-gradient',
  name: 'Liquid Gradient',
  category: 'graphics',
  tier: 'pro',
  duration: 8,
  defaults: {
    title: 'CALM & FOCUS',
    subtitle: 'Sound on for the full vibe.',
    color1: '#7c3aed',
    color2: '#ec4899',
    color3: '#22d3ee',
    speed: 1,
    titleFont: "'Inter', sans-serif"
  },
  schema: [
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'subtitle', label: 'Subtitle', type: 'text' },
    { key: 'color1', label: 'Blob 1', type: 'color' },
    { key: 'color2', label: 'Blob 2', type: 'color' },
    { key: 'color3', label: 'Blob 3', type: 'color' },
    { key: 'speed', label: 'Speed', type: 'range', min: 0.3, max: 2, step: 0.1 },
    { key: 'titleFont', label: 'Font', type: 'font' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = '#06030f';
    var w = stage.clientWidth, h = stage.clientHeight;

    // Three soft animated blobs
    var blobs = [];
    [p.color1, p.color2, p.color3].forEach(function (c, i) {
      var b = H.el('div', { class: 'lg-blob', style: {
        position: 'absolute',
        width: (w * 0.7) + 'px', height: (w * 0.7) + 'px',
        borderRadius: '50%',
        background: 'radial-gradient(closest-side, ' + c + 'cc, ' + c + '22, transparent 70%)',
        filter: 'blur(60px)',
        mixBlendMode: 'screen',
        left: (w * 0.5 - w * 0.35) + 'px',
        top: (h * 0.5 - w * 0.35) + 'px',
        opacity: 0.9
      }});
      stage.appendChild(b);
      blobs.push(b);
    });

    // Animate blobs in a circular orbit
    blobs.forEach(function (b, i) {
      var rad = w * (0.18 + i * 0.04);
      var t = { a: (i * 2.094) }; // 120deg apart
      gsap.to(t, {
        a: t.a + Math.PI * 2,
        duration: (10 + i * 2) / p.speed,
        repeat: -1, ease: 'none',
        onUpdate: function () {
          gsap.set(b, {
            x: Math.cos(t.a) * rad + (i % 2 ? 30 : -20),
            y: Math.sin(t.a) * rad
          });
        }
      });
    });

    // Foreground glass card
    var card = H.el('div', { class: 'lg-card', style: {
      position: 'absolute', left: '50%', top: '50%',
      transform: 'translate(-50%, -50%)',
      padding: (w * 0.05) + 'px ' + (w * 0.07) + 'px',
      borderRadius: '24px',
      background: 'rgba(255,255,255,0.04)',
      backdropFilter: 'blur(24px) saturate(160%)',
      WebkitBackdropFilter: 'blur(24px) saturate(160%)',
      border: '1px solid rgba(255,255,255,0.10)',
      textAlign: 'center', color: '#fff'
    }});
    var title = H.el('div', {
      style: {
        fontFamily: p.titleFont, fontWeight: 800,
        fontSize: (w * 0.07) + 'px',
        letterSpacing: '-0.02em',
        textTransform: 'uppercase'
      }, text: p.title
    });
    var sub = H.el('div', {
      style: {
        marginTop: '10px',
        fontFamily: "'Space Grotesk', sans-serif",
        fontSize: (w * 0.022) + 'px',
        color: 'rgba(255,255,255,0.7)'
      }, text: p.subtitle
    });
    card.appendChild(title); card.appendChild(sub);
    stage.appendChild(card);

    var tl = gsap.timeline();
    tl.from(card, { y: 30, opacity: 0, scale: 0.94, filter: 'blur(20px)', duration: 1.2, ease: 'expo.out' });
    tl.to(card, { y: -2, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 14: Per-letter Split Typography
   ============================================================ */
SwishlyTemplates.register({
  id: 'split-letters',
  name: 'Split Letters',
  category: 'text',
  tier: 'pro',
  duration: 5,
  defaults: {
    text: 'BIGGER',
    sub: 'Bolder. Faster. Better.',
    bg: '#0a0a0f',
    color: '#ffffff',
    accent: '#f472b6',
    style: 'rise',
    titleFont: "'Inter', sans-serif"
  },
  schema: [
    { key: 'text', label: 'Word', type: 'text' },
    { key: 'sub', label: 'Subtitle', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'color', label: 'Color', type: 'color' },
    { key: 'accent', label: 'Accent', type: 'color' },
    { key: 'style', label: 'Animation', type: 'select', options: [
      { value: 'rise',   label: 'Rise from below' },
      { value: 'flip',   label: '3D flip' },
      { value: 'shuffle', label: 'Shuffle in' },
      { value: 'wave',   label: 'Wave bounce' }
    ]},
    { key: 'titleFont', label: 'Font', type: 'font' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;

    var w = stage.clientWidth;
    var wrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', gap: '20px'
    }});
    var line = H.el('div', { style: {
      fontFamily: p.titleFont, fontWeight: 900,
      fontSize: (w * 0.18) + 'px',
      lineHeight: '1', letterSpacing: '-0.04em',
      perspective: '600px',
      display: 'inline-flex', gap: '0.02em'
    }});
    var letters = [];
    p.text.split('').forEach(function (ch, i) {
      var span = H.el('span', { class: 'sl-l', style: {
        display: 'inline-block',
        color: i % 2 === 0 ? p.color : p.accent,
        willChange: 'transform, opacity, filter',
        transformOrigin: '50% 100%'
      }, text: ch === ' ' ? '\u00A0' : ch });
      line.appendChild(span);
      letters.push(span);
    });
    wrap.appendChild(line);

    var sub = H.el('div', {
      style: {
        fontFamily: "'Space Grotesk', sans-serif",
        fontSize: (w * 0.025) + 'px',
        color: 'rgba(255,255,255,0.65)',
        letterSpacing: '0.04em'
      }, text: p.sub
    });
    wrap.appendChild(sub);
    stage.appendChild(wrap);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    if (p.style === 'rise') {
      tl.from(letters, {
        yPercent: 110, opacity: 0, filter: 'blur(14px)',
        duration: 0.8, stagger: 0.05
      });
    } else if (p.style === 'flip') {
      tl.from(letters, {
        rotateX: -90, opacity: 0, transformOrigin: '50% 100%',
        duration: 0.7, stagger: 0.05
      });
    } else if (p.style === 'shuffle') {
      letters.forEach(function (l) {
        var orig = l.textContent;
        gsap.to(l, {
          duration: 0.6,
          repeat: 6, yoyo: false,
          onRepeat: function () { l.textContent = String.fromCharCode(33 + Math.floor(Math.random() * 90)); },
          onComplete: function () { l.textContent = orig; }
        });
      });
      tl.from(letters, { opacity: 0, duration: 0.4, stagger: 0.04 });
    } else { // wave
      tl.from(letters, {
        y: 60, opacity: 0, scale: 0.6,
        duration: 0.7, stagger: 0.06, ease: 'back.out(2)'
      });
      tl.to(letters, {
        y: -10, duration: 0.5, stagger: { each: 0.06, yoyo: true, repeat: 1 }, ease: 'sine.inOut'
      }, '+=0.2');
    }
    tl.from(sub, { y: 20, opacity: 0, duration: 0.5 }, '-=0.4');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 15: 3D Cube
   ============================================================ */
SwishlyTemplates.register({
  id: 'cube-3d',
  name: '3D Cube',
  category: 'graphics',
  tier: 'pro',
  duration: 6,
  defaults: {
    f1: 'CREATE',
    f2: 'DESIGN',
    f3: 'ANIMATE',
    f4: 'EXPORT',
    f5: 'SHIP',
    f6: 'REPEAT',
    bg: '#0a0a0f',
    faceColor: '#1c1c28',
    textColor: '#ffffff',
    accent: '#a78bfa'
  },
  schema: [
    { key: 'f1', label: 'Face 1', type: 'text' },
    { key: 'f2', label: 'Face 2', type: 'text' },
    { key: 'f3', label: 'Face 3', type: 'text' },
    { key: 'f4', label: 'Face 4', type: 'text' },
    { key: 'f5', label: 'Face 5', type: 'text' },
    { key: 'f6', label: 'Face 6', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'faceColor', label: 'Faces', type: 'color' },
    { key: 'textColor', label: 'Text', type: 'color' },
    { key: 'accent', label: 'Accent edge', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;
    var w = stage.clientWidth, h = stage.clientHeight;
    var size = Math.min(w, h) * 0.42;

    var scene = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'grid', placeItems: 'center',
      perspective: (size * 4) + 'px'
    }});
    var cube = H.el('div', { class: 'c3-cube', style: {
      position: 'relative',
      width: size + 'px', height: size + 'px',
      transformStyle: 'preserve-3d',
      transform: 'rotateX(-20deg) rotateY(0deg)'
    }});
    var faces = [
      { t: 'translateZ(' + (size / 2) + 'px)',                      label: p.f1 },
      { t: 'rotateY(180deg) translateZ(' + (size / 2) + 'px)',      label: p.f2 },
      { t: 'rotateY(90deg) translateZ(' + (size / 2) + 'px)',       label: p.f3 },
      { t: 'rotateY(-90deg) translateZ(' + (size / 2) + 'px)',      label: p.f4 },
      { t: 'rotateX(90deg) translateZ(' + (size / 2) + 'px)',       label: p.f5 },
      { t: 'rotateX(-90deg) translateZ(' + (size / 2) + 'px)',      label: p.f6 }
    ];
    faces.forEach(function (f) {
      var el = H.el('div', { class: 'c3-face', style: {
        position: 'absolute', inset: 0,
        background: f.faceColor || p.faceColor,
        border: '2px solid ' + p.accent,
        boxShadow: 'inset 0 0 30px rgba(167,139,250,.18), 0 0 30px rgba(167,139,250,.12)',
        display: 'grid', placeItems: 'center',
        fontFamily: "'Inter', sans-serif", fontWeight: 800,
        color: p.textColor,
        fontSize: (size * 0.14) + 'px',
        letterSpacing: '0.02em',
        textTransform: 'uppercase',
        transform: f.t
      }, text: f.label });
      cube.appendChild(el);
    });
    scene.appendChild(cube);
    stage.appendChild(scene);

    var tl = gsap.timeline();
    tl.from(cube, { scale: 0.4, opacity: 0, duration: 1, ease: 'back.out(1.5)' });
    tl.to(cube, {
      rotateY: '+=720', rotateX: '-=80',
      duration: 5, ease: 'power2.inOut'
    }, '-=0.4');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 16: Typewriter (terminal style)
   ============================================================ */
SwishlyTemplates.register({
  id: 'typewriter',
  name: 'Typewriter',
  category: 'text',
  tier: 'mini',
  duration: 6,
  defaults: {
    line1: '> initializing motion engine...',
    line2: '> rendering keyframes',
    line3: '> ready_',
    bg: '#06080d',
    text: '#34d399',
    accent: '#a3e635',
    speed: 1
  },
  schema: [
    { key: 'line1', label: 'Line 1', type: 'text' },
    { key: 'line2', label: 'Line 2', type: 'text' },
    { key: 'line3', label: 'Line 3', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' },
    { key: 'accent', label: 'Cursor', type: 'color' },
    { key: 'speed', label: 'Speed', type: 'range', min: 0.5, max: 2.5, step: 0.1 }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;
    var w = stage.clientWidth;

    var wrap = H.el('div', { style: {
      position: 'absolute', inset: '12% 8%',
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: (w * 0.04) + 'px',
      color: p.text,
      lineHeight: 1.5
    }});
    var lines = [p.line1, p.line2, p.line3];
    var lineEls = lines.map(function () {
      var lineRow = H.el('div', { style: { display: 'flex', alignItems: 'baseline', gap: '4px' }});
      var span = H.el('span', { class: 'tw-l', text: '' });
      var cursor = H.el('span', { class: 'tw-c', style: {
        display: 'inline-block', width: '0.55em', height: '1em',
        background: p.accent, marginLeft: '4px',
        verticalAlign: 'middle', opacity: 0
      }});
      lineRow.appendChild(span);
      lineRow.appendChild(cursor);
      wrap.appendChild(lineRow);
      return { span: span, cursor: cursor };
    });
    stage.appendChild(wrap);

    var tl = gsap.timeline();
    lines.forEach(function (text, i) {
      var typed = { v: '' };
      tl.set(lineEls[i].cursor, { opacity: 1 });
      tl.to(typed, {
        v: text, duration: (text.length * 0.04) / p.speed,
        ease: 'none',
        onUpdate: function () {
          var t = Math.floor(this.targets()[0].v.length || 0);
          // simple length-based reveal
          var prog = this.progress();
          var n = Math.floor(prog * text.length);
          lineEls[i].span.textContent = text.slice(0, n);
        }
      });
      tl.to(lineEls[i].cursor, { opacity: 0, duration: 0.5, repeat: 2, yoyo: true });
    });
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 17: Pricing Card / Product Highlight
   ============================================================ */
SwishlyTemplates.register({
  id: 'pricing-card',
  name: 'Pricing Card',
  category: 'launch',
  tier: 'pro',
  duration: 5,
  defaults: {
    plan: 'PRO',
    price: '$29',
    period: '/mo',
    f1: 'Unlimited animations',
    f2: 'HD exports, no watermark',
    f3: 'Priority AI generation',
    f4: 'Brand kit',
    cta: 'START FREE TRIAL',
    bg: '#0a0a0f',
    cardBg: '#15151f',
    accent: '#a78bfa',
    accent2: '#f472b6'
  },
  schema: [
    { key: 'plan', label: 'Plan', type: 'text' },
    { key: 'price', label: 'Price', type: 'text' },
    { key: 'period', label: 'Period', type: 'text' },
    { key: 'f1', label: 'Feature 1', type: 'text' },
    { key: 'f2', label: 'Feature 2', type: 'text' },
    { key: 'f3', label: 'Feature 3', type: 'text' },
    { key: 'f4', label: 'Feature 4', type: 'text' },
    { key: 'cta', label: 'CTA text', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'cardBg', label: 'Card', type: 'color' },
    { key: 'accent', label: 'Accent', type: 'color' },
    { key: 'accent2', label: 'Accent 2', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;
    var w = stage.clientWidth, h = stage.clientHeight;
    var card = H.el('div', { class: 'pc-card', style: {
      position: 'absolute', left: '50%', top: '50%',
      transform: 'translate(-50%, -50%)',
      width: (w * 0.78) + 'px',
      padding: (w * 0.06) + 'px',
      borderRadius: '28px',
      background: p.cardBg,
      border: '1px solid rgba(255,255,255,0.06)',
      boxShadow: '0 30px 100px rgba(0,0,0,.5), inset 0 0 0 1px rgba(255,255,255,0.04)',
      color: '#fff'
    }});
    // glow
    var glow = H.el('div', { style: {
      position: 'absolute', inset: '-20%',
      background: 'radial-gradient(closest-side, ' + p.accent + '55, transparent 70%)',
      filter: 'blur(60px)', zIndex: -1, opacity: 0
    }, class: 'pc-glow' });
    card.appendChild(glow);

    var plan = H.el('div', { class: 'pc-plan', style: {
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: (w * 0.025) + 'px',
      letterSpacing: '0.32em',
      color: p.accent,
      marginBottom: '12px'
    }, text: p.plan });

    var priceRow = H.el('div', { style: {
      display: 'flex', alignItems: 'baseline', gap: '6px',
      marginBottom: '24px'
    }});
    var price = H.el('div', { class: 'pc-price', style: {
      fontFamily: "'Inter', sans-serif", fontWeight: 800,
      fontSize: (w * 0.13) + 'px', letterSpacing: '-0.04em',
      background: 'linear-gradient(135deg, ' + p.accent + ', ' + p.accent2 + ')',
      WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'
    }, text: p.price });
    var period = H.el('div', {
      style: { fontSize: (w * 0.03) + 'px', color: 'rgba(255,255,255,0.5)' },
      text: p.period
    });
    priceRow.appendChild(price); priceRow.appendChild(period);

    var feats = H.el('div', { style: {
      display: 'flex', flexDirection: 'column', gap: '12px',
      marginBottom: '28px'
    }});
    [p.f1, p.f2, p.f3, p.f4].forEach(function (f) {
      if (!f) return;
      var row = H.el('div', { class: 'pc-feat', style: {
        display: 'flex', alignItems: 'center', gap: '10px',
        fontSize: (w * 0.026) + 'px',
        color: 'rgba(255,255,255,0.85)'
      }});
      var dot = H.el('div', { style: {
        width: '20px', height: '20px', flex: 'none',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, ' + p.accent + ',' + p.accent2 + ')',
        display: 'grid', placeItems: 'center',
        fontSize: '12px', color: '#fff'
      }, text: '✓' });
      row.appendChild(dot);
      row.appendChild(H.el('span', { text: f }));
      feats.appendChild(row);
    });

    var cta = H.el('div', { class: 'pc-cta', style: {
      padding: '16px 24px',
      borderRadius: '14px',
      background: 'linear-gradient(135deg, ' + p.accent + ', ' + p.accent2 + ')',
      textAlign: 'center',
      fontFamily: "'Inter', sans-serif", fontWeight: 700,
      fontSize: (w * 0.028) + 'px',
      letterSpacing: '0.16em',
      color: '#fff',
      boxShadow: '0 12px 40px ' + p.accent + '66'
    }, text: p.cta });

    card.appendChild(plan);
    card.appendChild(priceRow);
    card.appendChild(feats);
    card.appendChild(cta);
    stage.appendChild(card);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    tl.from(card, { y: 60, opacity: 0, scale: 0.95, filter: 'blur(20px)', duration: 1 });
    tl.to(glow, { opacity: 0.6, duration: 1 }, '-=0.6');
    tl.from(plan, { y: 16, opacity: 0, duration: 0.5 }, '-=0.6');
    tl.from(price, { scale: 0.7, opacity: 0, filter: 'blur(20px)', duration: 0.7, ease: 'back.out(1.6)' }, '-=0.4');
    tl.from(period, { opacity: 0, duration: 0.4 }, '-=0.3');
    tl.from('.pc-feat', { x: -20, opacity: 0, duration: 0.45, stagger: 0.1 }, '-=0.4');
    tl.from(cta, { y: 20, opacity: 0, scale: 0.95, duration: 0.6, ease: 'back.out(1.4)' }, '-=0.2');
    tl.to(cta, { scale: 1.04, duration: 0.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }, '+=0.4');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 18: Confetti Celebration
   ============================================================ */
SwishlyTemplates.register({
  id: 'confetti-celebrate',
  name: 'Confetti Celebrate',
  category: 'graphics',
  tier: 'pro',
  duration: 5,
  defaults: {
    title: 'YOU DID IT!',
    sub: '10K subscribers · thank you',
    bg: '#0a0a0f',
    text: '#ffffff',
    c1: '#fbbf24',
    c2: '#f472b6',
    c3: '#22d3ee',
    c4: '#a3e635',
    count: 80
  },
  schema: [
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'sub', label: 'Subtitle', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' },
    { key: 'c1', label: 'Confetti 1', type: 'color' },
    { key: 'c2', label: 'Confetti 2', type: 'color' },
    { key: 'c3', label: 'Confetti 3', type: 'color' },
    { key: 'c4', label: 'Confetti 4', type: 'color' },
    { key: 'count', label: 'Pieces', type: 'range', min: 30, max: 200, step: 10 }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;
    var w = stage.clientWidth, h = stage.clientHeight;
    var colors = [p.c1, p.c2, p.c3, p.c4];

    var pieces = [];
    for (var i = 0; i < p.count; i++) {
      var piece = H.el('div', { style: {
        position: 'absolute',
        left: (Math.random() * w) + 'px',
        top: -30 + 'px',
        width: (4 + Math.random() * 10) + 'px',
        height: (8 + Math.random() * 16) + 'px',
        background: colors[i % colors.length],
        opacity: 0.9,
        borderRadius: Math.random() > 0.5 ? '2px' : '50%',
        transform: 'rotate(' + (Math.random() * 360) + 'deg)'
      }});
      stage.appendChild(piece);
      pieces.push(piece);
    }

    var wrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexDirection: 'column', gap: '12px', pointerEvents: 'none'
    }});
    var title = H.el('div', { class: 'cc-title',
      style: {
        fontFamily: "'Inter', sans-serif", fontWeight: 900,
        fontSize: (w * 0.13) + 'px',
        color: p.text, letterSpacing: '-0.03em',
        textShadow: '0 0 40px rgba(255,255,255,.18)',
        textAlign: 'center'
      }, text: p.title });
    var sub = H.el('div', { class: 'cc-sub',
      style: {
        fontFamily: "'Space Grotesk', sans-serif",
        fontSize: (w * 0.025) + 'px',
        color: 'rgba(255,255,255,0.7)'
      }, text: p.sub });
    wrap.appendChild(title); wrap.appendChild(sub);
    stage.appendChild(wrap);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    tl.from(title, { scale: 0.5, opacity: 0, filter: 'blur(30px)', duration: 0.8, ease: 'back.out(2)' });
    tl.from(sub, { y: 20, opacity: 0, duration: 0.5 }, '-=0.3');

    pieces.forEach(function (pc) {
      gsap.fromTo(pc,
        { y: -30, x: 0, opacity: 1, rotation: Math.random() * 360 },
        {
          y: h + 60,
          x: (Math.random() - 0.5) * 200,
          rotation: '+=' + (Math.random() * 720 - 360),
          duration: 3 + Math.random() * 2,
          ease: 'power1.in',
          delay: Math.random() * 1.2
        });
      gsap.to(pc, { opacity: 0, duration: 0.4, delay: 4 + Math.random() * 1 });
    });
    tl.to(title, { scale: 1.04, duration: 1.2, yoyo: true, repeat: 1, ease: 'sine.inOut' });
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 19: Quote Card
   ============================================================ */
SwishlyTemplates.register({
  id: 'quote-card',
  name: 'Quote Card',
  category: 'social',
  tier: 'mini',
  duration: 6,
  defaults: {
    quote: 'The best way to predict the future is to invent it.',
    author: 'Alan Kay',
    role: 'Computer scientist',
    bg: '#0a0a0f',
    accent: '#a78bfa',
    text: '#ffffff',
    quoteFont: "Georgia, 'Times New Roman', serif"
  },
  schema: [
    { key: 'quote', label: 'Quote', type: 'textarea' },
    { key: 'author', label: 'Author', type: 'text' },
    { key: 'role', label: 'Role', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'accent', label: 'Accent', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' },
    { key: 'quoteFont', label: 'Font', type: 'font' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;
    var w = stage.clientWidth, h = stage.clientHeight;

    var wrap = H.el('div', { style: {
      position: 'absolute', inset: '12%',
      display: 'flex', flexDirection: 'column', justifyContent: 'center',
      gap: '24px'
    }});
    var qmark = H.el('div', { class: 'qc-mark', style: {
      fontFamily: 'Georgia, serif', fontWeight: 700,
      fontSize: (w * 0.24) + 'px', lineHeight: '0.6',
      color: p.accent,
      filter: 'drop-shadow(0 0 30px ' + p.accent + '88)'
    }, text: '"' });
    wrap.appendChild(qmark);

    // Word-by-word reveal
    var quoteEl = H.el('div', { style: {
      fontFamily: p.quoteFont,
      fontSize: (w * 0.06) + 'px',
      color: p.text, lineHeight: 1.25,
      letterSpacing: '-0.005em',
      fontWeight: 500
    }});
    var words = (p.quote || '').split(' ');
    words.forEach(function (wd, i) {
      var s = H.el('span', { class: 'qc-w', style: {
        display: 'inline-block', marginRight: '0.25em',
        willChange: 'transform, opacity, filter'
      }, text: wd });
      quoteEl.appendChild(s);
    });
    wrap.appendChild(quoteEl);

    var foot = H.el('div', { style: {
      display: 'flex', alignItems: 'center', gap: '14px',
      marginTop: '12px'
    }});
    var line = H.el('div', { class: 'qc-line', style: {
      width: '40px', height: '2px', background: p.accent,
      transformOrigin: 'left', transform: 'scaleX(0)'
    }});
    var byline = H.el('div', {
      style: {
        fontFamily: "'Inter', sans-serif", fontWeight: 600,
        fontSize: (w * 0.027) + 'px',
        color: p.text
      }
    });
    byline.appendChild(H.el('span', { text: p.author }));
    if (p.role) {
      byline.appendChild(H.el('span', {
        style: { color: 'rgba(255,255,255,0.5)', fontWeight: 400, marginLeft: '8px' },
        text: '· ' + p.role
      }));
    }
    foot.appendChild(line); foot.appendChild(byline);
    wrap.appendChild(foot);
    stage.appendChild(wrap);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    tl.from(qmark, { scale: 0.6, opacity: 0, duration: 0.7, ease: 'back.out(1.5)' });
    tl.from('.qc-w', { y: 30, opacity: 0, filter: 'blur(10px)', duration: 0.5, stagger: 0.05 }, '-=0.2');
    tl.to(line, { scaleX: 1, duration: 0.7 }, '-=0.4');
    tl.from(byline, { x: 16, opacity: 0, duration: 0.6 }, '-=0.5');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 20: Stats Grid
   ============================================================ */
SwishlyTemplates.register({
  id: 'stats-grid',
  name: 'Stats Grid',
  category: 'data',
  tier: 'pro',
  duration: 5,
  defaults: {
    title: 'BY THE NUMBERS',
    s1: '10K', l1: 'Active users',
    s2: '99.9%', l2: 'Uptime',
    s3: '2.4M', l3: 'API calls / day',
    s4: '24/7', l4: 'Support',
    bg: '#0a0a0f',
    cardBg: '#15151f',
    accent: '#22d3ee',
    accent2: '#a78bfa'
  },
  schema: [
    { key: 'title', label: 'Title', type: 'text' },
    { key: 's1', label: 'Stat 1', type: 'text' },
    { key: 'l1', label: 'Label 1', type: 'text' },
    { key: 's2', label: 'Stat 2', type: 'text' },
    { key: 'l2', label: 'Label 2', type: 'text' },
    { key: 's3', label: 'Stat 3', type: 'text' },
    { key: 'l3', label: 'Label 3', type: 'text' },
    { key: 's4', label: 'Stat 4', type: 'text' },
    { key: 'l4', label: 'Label 4', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'cardBg', label: 'Card', type: 'color' },
    { key: 'accent', label: 'Accent', type: 'color' },
    { key: 'accent2', label: 'Accent 2', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;
    var w = stage.clientWidth;

    var wrap = H.el('div', { style: {
      position: 'absolute', inset: '10% 8%',
      display: 'flex', flexDirection: 'column', gap: '24px'
    }});
    var title = H.el('div', {
      style: {
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (w * 0.022) + 'px',
        color: 'rgba(255,255,255,0.55)',
        letterSpacing: '0.32em', textTransform: 'uppercase'
      }, text: p.title
    });
    wrap.appendChild(title);

    var grid = H.el('div', { style: {
      display: 'grid', gridTemplateColumns: '1fr 1fr',
      gap: (w * 0.025) + 'px', flex: 1
    }});
    [[p.s1, p.l1], [p.s2, p.l2], [p.s3, p.l3], [p.s4, p.l4]].forEach(function (pair) {
      var card = H.el('div', { class: 'sg-card', style: {
        background: p.cardBg,
        borderRadius: '20px',
        padding: (w * 0.045) + 'px',
        border: '1px solid rgba(255,255,255,0.05)',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        position: 'relative', overflow: 'hidden'
      }});
      var glow = H.el('div', { style: {
        position: 'absolute', inset: '-30%',
        background: 'radial-gradient(closest-side, ' + p.accent + '33, transparent 70%)',
        filter: 'blur(40px)', opacity: 0
      }, class: 'sg-glow' });
      var num = H.el('div', { class: 'sg-num',
        style: {
          fontFamily: "'Inter', sans-serif", fontWeight: 800,
          fontSize: (w * 0.09) + 'px',
          background: 'linear-gradient(135deg, ' + p.accent + ', ' + p.accent2 + ')',
          WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
          letterSpacing: '-0.04em',
          fontVariantNumeric: 'tabular-nums'
        }, text: pair[0]
      });
      var lab = H.el('div', { class: 'sg-lab',
        style: {
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: (w * 0.022) + 'px',
          color: 'rgba(255,255,255,0.55)',
          letterSpacing: '0.04em',
          marginTop: '8px'
        }, text: pair[1]
      });
      card.appendChild(glow);
      card.appendChild(num);
      card.appendChild(lab);
      grid.appendChild(card);
    });
    wrap.appendChild(grid);
    stage.appendChild(wrap);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    tl.from(title, { y: 16, opacity: 0, duration: 0.5 });
    tl.from('.sg-card', {
      y: 30, opacity: 0, scale: 0.95, filter: 'blur(12px)',
      duration: 0.7, stagger: 0.1
    }, '-=0.2');
    tl.from('.sg-num', { yPercent: 60, opacity: 0, duration: 0.6, stagger: 0.1 }, '-=0.5');
    tl.from('.sg-lab', { y: 12, opacity: 0, duration: 0.4, stagger: 0.08 }, '-=0.5');
    tl.to('.sg-glow', { opacity: 0.4, duration: 0.8, stagger: 0.1 }, '-=0.4');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 21: Mesh Gradient Reel  (Instagram Reels / TikTok)
   Painterly soft mesh — stacked radial gradients with heavy blur
   ============================================================ */
SwishlyTemplates.register({
  id: 'mesh-reel',
  name: 'Mesh Gradient Reel',
  category: 'social',
  tier: 'pro',
  duration: 7,
  defaults: {
    line1: 'Fully Customizable',
    line2: 'in any ratio',
    sub: 'The only plugin that lets you create unlimited mesh gradients',
    cta: '',
    eyebrow: '',
    handle: '',
    palette: 'mint',
    mesh1: '#a7f3d0',
    mesh2: '#34d399',
    mesh3: '#0f766e',
    mesh4: '#022c22',
    blur: 1,
    grain: 0.5,
    text: '#ffffff',
    style: 'flow',
    titleFont: "Georgia, 'Times New Roman', serif",
    italic: true,
    layout: 'center'
  },
  schema: [
    { key: 'line1', label: 'Title L1', type: 'text' },
    { key: 'line2', label: 'Title L2', type: 'text' },
    { key: 'sub', label: 'Subtitle', type: 'text' },
    { key: 'cta', label: 'CTA (optional)', type: 'text' },
    { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
    { key: 'handle', label: 'Handle', type: 'text' },
    { key: 'palette', label: 'Mesh palette', type: 'select', options: [
      { value: 'mint',     label: 'Mint glow' },
      { value: 'periwinkle', label: 'Periwinkle' },
      { value: 'sunset',   label: 'Sunset peach' },
      { value: 'lavender', label: 'Lavender' },
      { value: 'ocean',    label: 'Ocean' },
      { value: 'rose',     label: 'Rose gold' },
      { value: 'noir',     label: 'Noir purple' },
      { value: 'custom',   label: 'Custom (4 colors below)' }
    ]},
    { key: 'mesh1', label: 'Color 1', type: 'color' },
    { key: 'mesh2', label: 'Color 2', type: 'color' },
    { key: 'mesh3', label: 'Color 3', type: 'color' },
    { key: 'mesh4', label: 'Color 4', type: 'color' },
    { key: 'text',  label: 'Text color', type: 'color' },
    { key: 'blur',  label: 'Softness', type: 'range', min: 0.4, max: 1.6, step: 0.1 },
    { key: 'grain', label: 'Grain',    type: 'range', min: 0, max: 1, step: 0.1 },
    { key: 'italic', label: 'Italic title', type: 'select', options: [
      { value: true,  label: 'On' },
      { value: false, label: 'Off' }
    ]},
    { key: 'titleFont', label: 'Font', type: 'font' },
    { key: 'layout', label: 'Layout', type: 'select', options: [
      { value: 'center', label: 'Centered title' },
      { value: 'split',  label: 'Top eyebrow + bottom sub' }
    ]},
    { key: 'style', label: 'Animation', type: 'select', options: [
      { value: 'flow',   label: 'Smooth flow (default)' },
      { value: 'reveal', label: 'Slam reveal' },
      { value: 'wipe',   label: 'Wipe in (clean)' }
    ]}
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w, h = sz.h;

    // Resolve palette → 4 mesh colors
    var PAL = {
      mint:       ['#d1fae5', '#6ee7b7', '#0f766e', '#022c22'],
      periwinkle: ['#dbeafe', '#a5b4fc', '#7c3aed', '#1e1b4b'],
      sunset:     ['#fde68a', '#fb7185', '#7c3aed', '#1e1b4b'],
      lavender:   ['#fae8ff', '#d8b4fe', '#7c3aed', '#1e1b4b'],
      ocean:      ['#cffafe', '#67e8f9', '#0891b2', '#082f49'],
      rose:       ['#fee2e2', '#fda4af', '#be123c', '#1e0a0e'],
      noir:       ['#cbd5e1', '#7c3aed', '#3b0764', '#0a0a0f']
    };
    var c = (p.palette && p.palette !== 'custom' && PAL[p.palette])
      ? PAL[p.palette]
      : [p.mesh1, p.mesh2, p.mesh3, p.mesh4];

    // Outer mat: dark background framing the mesh, like the IG reel screenshot
    stage.style.background = '#000';

    // Mesh canvas (the painted area). We layer 6 large radial gradients
    // on top of each other for a true mesh look — single tone palette range
    // so it reads as one painterly surface, not 4 separate orbs.
    var mesh = H.el('div', { class: 'mr-mesh', style: {
      position: 'absolute', inset: 0,
      overflow: 'hidden',
      // base color is the deepest tone, then we paint highlights on top
      backgroundColor: c[3] || '#0a0a0f'
    }});

    // 6 soft "paint blobs" — each is a wide radial gradient with very heavy
    // blur, no mix-blend-mode. Result is a smooth painterly mesh.
    var size = Math.max(w, h) * 1.2;
    var paints = [
      { color: c[0], x: 0.30, y: 0.20, op: 0.95 },  // bright highlight upper-left
      { color: c[1], x: 0.75, y: 0.30, op: 0.85 },  // mid tone upper-right
      { color: c[1], x: 0.20, y: 0.55, op: 0.70 },  // mid mid-left
      { color: c[0], x: 0.65, y: 0.55, op: 0.55 },  // soft highlight center
      { color: c[2], x: 0.30, y: 0.85, op: 0.85 },  // deep tone bottom-left
      { color: c[2], x: 0.85, y: 0.95, op: 0.90 }   // deep tone bottom-right
    ];
    var paintEls = [];
    paints.forEach(function (pt, i) {
      var el = H.el('div', { class: 'mr-paint mr-p' + i, style: {
        position: 'absolute',
        left: (pt.x * 100) + '%', top: (pt.y * 100) + '%',
        width: size + 'px', height: size + 'px',
        marginLeft: -(size / 2) + 'px', marginTop: -(size / 2) + 'px',
        borderRadius: '50%',
        background: 'radial-gradient(closest-side, ' + pt.color + ' 0%, ' + pt.color + 'cc 25%, ' + pt.color + '00 70%)',
        filter: 'blur(' + Math.round(120 * p.blur) + 'px)',
        opacity: pt.op,
        willChange: 'transform'
      }});
      mesh.appendChild(el);
      paintEls.push(el);
    });
    stage.appendChild(mesh);

    // Vignette to add the dark inset frame look
    var vignette = H.el('div', { style: {
      position: 'absolute', inset: 0,
      background: 'radial-gradient(140% 100% at 50% 50%, transparent 60%, rgba(0,0,0,.55) 100%)',
      pointerEvents: 'none'
    }});
    stage.appendChild(vignette);

    // Grain
    if (p.grain > 0) {
      stage.appendChild(H.el('div', { style: {
        position: 'absolute', inset: 0, pointerEvents: 'none',
        opacity: 0.05 + p.grain * 0.08,
        mixBlendMode: 'overlay',
        backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"
      }}));
    }

    // Foreground content
    var content = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      padding: (w * 0.07) + 'px',
      color: p.text,
      justifyContent: p.layout === 'split' ? 'space-between' : 'center',
      alignItems: 'center', textAlign: 'center'
    }});

    // Eyebrow / handle (top)
    if (p.handle || p.eyebrow) {
      var top = H.el('div', { class: 'mr-top', style: {
        display: 'flex', alignItems: 'center', gap: '10px',
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (w * 0.022) + 'px',
        letterSpacing: '0.28em', textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.85)',
        textShadow: '0 2px 14px rgba(0,0,0,0.5)',
        alignSelf: p.layout === 'split' ? 'flex-start' : 'center'
      }});
      if (p.eyebrow) top.appendChild(H.el('span', { text: p.eyebrow }));
      if (p.handle) {
        if (p.eyebrow) top.appendChild(H.el('span', { text: '·', style: { opacity: 0.5 }}));
        top.appendChild(H.el('span', { text: p.handle }));
      }
      content.appendChild(top);
    }

    // Centered title block
    var titleBox = H.el('div', { class: 'mr-titlebox', style: {
      display: 'flex', flexDirection: 'column', gap: '4px',
      alignItems: 'center'
    }});
    function makeLine(text) {
      var box = H.el('div', { style: { overflow: 'hidden' }});
      var inner = H.el('div', { class: 'mr-line', style: {
        fontFamily: p.titleFont, fontWeight: 600,
        fontStyle: p.italic ? 'italic' : 'normal',
        fontSize: (w * 0.085) + 'px',
        lineHeight: '1.05',
        letterSpacing: '-0.01em',
        color: p.text,
        textShadow: '0 4px 30px rgba(0,0,0,0.45)',
        willChange: 'transform, opacity, filter'
      }, text: text });
      box.appendChild(inner);
      return { box: box, inner: inner };
    }
    var l1 = makeLine(p.line1);
    var l2 = p.line2 ? makeLine(p.line2) : null;
    titleBox.appendChild(l1.box);
    if (l2) titleBox.appendChild(l2.box);
    content.appendChild(titleBox);

    // Bottom block: subtitle + optional CTA
    var bottom = H.el('div', { style: {
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', gap: '18px',
      alignSelf: 'center'
    }});
    if (p.sub) {
      var sub = H.el('div', { class: 'mr-sub', style: {
        fontFamily: "'Space Grotesk', sans-serif", fontWeight: 500,
        fontSize: (w * 0.025) + 'px',
        color: 'rgba(255,255,255,0.85)',
        maxWidth: '85%',
        textShadow: '0 2px 14px rgba(0,0,0,0.5)'
      }, text: p.sub });
      bottom.appendChild(sub);
    }
    var cta = null;
    if (p.cta) {
      cta = H.el('div', { class: 'mr-cta', style: {
        display: 'inline-flex', alignItems: 'center', gap: '12px',
        padding: '14px 22px 14px 14px',
        borderRadius: '999px',
        background: 'rgba(0,0,0,0.4)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid rgba(255,255,255,0.18)'
      }});
      var arrow = H.el('div', { style: {
        width: (w * 0.045) + 'px', height: (w * 0.045) + 'px',
        borderRadius: '50%', background: '#fff', color: '#000',
        display: 'grid', placeItems: 'center',
        fontWeight: 800, fontSize: (w * 0.025) + 'px'
      }, text: '→' });
      cta.appendChild(arrow);
      cta.appendChild(H.el('span', {
        style: {
          fontFamily: "'Inter', sans-serif", fontWeight: 700,
          fontSize: (w * 0.024) + 'px',
          letterSpacing: '0.16em', textTransform: 'uppercase', color: '#fff'
        }, text: p.cta
      }));
      bottom.appendChild(cta);
    }
    if (p.layout === 'split') {
      content.appendChild(bottom); // pushed to bottom by space-between
    } else if (p.sub || p.cta) {
      content.appendChild(bottom);
    }
    stage.appendChild(content);

    // Always-on smooth painterly drift on the mesh paints
    paintEls.forEach(function (el, i) {
      var dx = (i % 2 ? 1 : -1) * w * (0.06 + (i * 0.012));
      var dy = (i % 3 === 0 ? 1 : -1) * h * (0.05 + (i * 0.01));
      gsap.to(el, {
        x: dx, y: dy,
        duration: 9 + i,
        repeat: -1, yoyo: true, ease: 'sine.inOut'
      });
      gsap.to(el, {
        scale: 1 + (0.05 + i * 0.02),
        duration: 11 + (i % 3),
        repeat: -1, yoyo: true, ease: 'sine.inOut'
      });
    });

    // Foreground reveal
    var lines = [l1.inner].concat(l2 ? [l2.inner] : []);
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    if (p.style === 'reveal') {
      if (content.firstChild && content.firstChild.classList && content.firstChild.classList.contains('mr-top'))
        tl.from('.mr-top', { y: -20, opacity: 0, duration: 0.6 });
      tl.from(lines, {
        yPercent: 130, opacity: 0, filter: 'blur(20px)',
        duration: 0.95, stagger: 0.12
      }, '-=0.2');
      if (p.sub) tl.from('.mr-sub', { y: 20, opacity: 0, filter: 'blur(8px)', duration: 0.6 }, '-=0.4');
      if (cta) tl.from(cta, { y: 26, opacity: 0, scale: 0.9, duration: 0.6, ease: 'back.out(1.6)' }, '-=0.4');
    } else if (p.style === 'wipe') {
      lines.forEach(function (n, idx) {
        tl.fromTo(n, { clipPath: 'inset(0 100% 0 0)', opacity: 1 },
          { clipPath: 'inset(0 0% 0 0)', duration: 0.7 }, idx * 0.15);
      });
      if (p.sub) tl.from('.mr-sub', { opacity: 0, y: 12, duration: 0.5 }, '-=0.1');
      if (cta) tl.from(cta, { opacity: 0, y: 14, duration: 0.5 }, '-=0.2');
    } else { // flow
      var seq = [];
      if (content.querySelector('.mr-top')) seq.push('.mr-top');
      seq = seq.concat(lines);
      if (p.sub) seq.push('.mr-sub');
      if (cta) seq.push(cta);
      tl.from(seq, {
        y: 30, opacity: 0, filter: 'blur(10px)',
        duration: 1.2, stagger: 0.2
      });
      tl.to(lines, {
        scale: 1.012, duration: 2.4, ease: 'sine.inOut',
        yoyo: true, repeat: -1
      }, '+=0.2');
    }
    tl.to(stage, { duration: 1.5 });
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 22: YouTube Title Card  (16:9 thumbnail / intro)
   ============================================================ */
SwishlyTemplates.register({
  id: 'yt-title',
  name: 'YouTube Title Card',
  category: 'launch',
  tier: 'pro',
  duration: 6,
  defaults: {
    channel: 'CREATIVE LAB',
    line1: 'I built this',
    line2: 'in 24 hours',
    sub: 'Behind the scenes · part 1',
    badge: 'NEW VIDEO',
    bg: '#070414',
    mesh1: '#ec4899',
    mesh2: '#7c3aed',
    mesh3: '#0ea5e9',
    mesh4: '#facc15',
    text: '#ffffff',
    accentLine: '#ec4899',
    grain: 1,
    style: 'kinetic',
    titleFont: "'Inter', sans-serif"
  },
  schema: [
    { key: 'channel', label: 'Channel', type: 'text' },
    { key: 'line1', label: 'Title L1', type: 'text' },
    { key: 'line2', label: 'Title L2', type: 'text' },
    { key: 'sub', label: 'Sub line', type: 'text' },
    { key: 'badge', label: 'Badge', type: 'text' },
    { key: 'bg', label: 'Base BG', type: 'color' },
    { key: 'mesh1', label: 'Mesh 1', type: 'color' },
    { key: 'mesh2', label: 'Mesh 2', type: 'color' },
    { key: 'mesh3', label: 'Mesh 3', type: 'color' },
    { key: 'mesh4', label: 'Mesh 4', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' },
    { key: 'accentLine', label: 'Accent line', type: 'color' },
    { key: 'grain', label: 'Grain', type: 'range', min: 0, max: 1, step: 0.1 },
    { key: 'style', label: 'Animation', type: 'select', options: [
      { value: 'kinetic', label: 'Kinetic slam' },
      { value: 'cinematic', label: 'Cinematic flow' },
      { value: 'split',    label: 'Split reveal' }
    ]},
    { key: 'titleFont', label: 'Font', type: 'font' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    stage.style.background = p.bg;
    var w = stage.clientWidth, h = stage.clientHeight;
    var size = Math.max(w, h) * 1.0;

    /* Mesh BG */
    var mesh = H.el('div', { style: {
      position: 'absolute', inset: 0, overflow: 'hidden', filter: 'saturate(1.1)'
    }});
    [
      { c: p.mesh1, x: '20%', y: '20%' },
      { c: p.mesh2, x: '80%', y: '15%' },
      { c: p.mesh3, x: '15%', y: '85%' },
      { c: p.mesh4, x: '90%', y: '85%' }
    ].forEach(function (b, i) {
      var blob = H.el('div', { class: 'yt-blob yt-mb' + i, style: {
        position: 'absolute', left: b.x, top: b.y,
        width: size + 'px', height: size + 'px',
        marginLeft: -(size / 2) + 'px', marginTop: -(size / 2) + 'px',
        borderRadius: '50%',
        background: 'radial-gradient(closest-side, ' + b.c + 'ff, ' + b.c + '88 35%, ' + b.c + '00 70%)',
        filter: 'blur(90px)',
        mixBlendMode: 'plus-lighter',
        opacity: 0.95
      }});
      mesh.appendChild(blob);
    });
    stage.appendChild(mesh);

    /* Vignette + grain */
    stage.appendChild(H.el('div', { style: {
      position: 'absolute', inset: 0,
      background: 'radial-gradient(120% 80% at 50% 50%, transparent 50%, rgba(0,0,0,.6) 100%)',
      pointerEvents: 'none'
    }}));
    if (p.grain > 0) {
      stage.appendChild(H.el('div', { style: {
        position: 'absolute', inset: 0, pointerEvents: 'none',
        opacity: 0.04 + p.grain * 0.06,
        mixBlendMode: 'overlay',
        backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.4 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"
      }}));
    }

    /* Layout: left text block, right floating badge */
    var pad = w * 0.06;
    var content = H.el('div', { style: {
      position: 'absolute', inset: pad + 'px',
      display: 'flex', flexDirection: 'column', justifyContent: 'center',
      gap: (w * 0.012) + 'px', color: p.text
    }});

    /* Channel row */
    var chRow = H.el('div', { class: 'yt-ch', style: {
      display: 'flex', alignItems: 'center', gap: '12px',
      marginBottom: (w * 0.01) + 'px'
    }});
    var chDot = H.el('div', { style: {
      width: (w * 0.022) + 'px', height: (w * 0.022) + 'px',
      borderRadius: '50%',
      background: 'linear-gradient(135deg, ' + p.mesh1 + ',' + p.mesh2 + ')',
      boxShadow: '0 0 14px ' + p.mesh1 + 'aa'
    }});
    chRow.appendChild(chDot);
    chRow.appendChild(H.el('span', {
      style: {
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (w * 0.016) + 'px',
        letterSpacing: '0.32em',
        color: 'rgba(255,255,255,0.85)'
      }, text: p.channel
    }));
    content.appendChild(chRow);

    /* Title lines */
    function makeLine(text, italic) {
      var box = H.el('div', { style: { overflow: 'hidden' }});
      var inner = H.el('div', { class: 'yt-line', style: {
        fontFamily: p.titleFont, fontWeight: 800,
        fontStyle: italic ? 'italic' : 'normal',
        fontSize: (w * 0.085) + 'px', lineHeight: '1',
        letterSpacing: '-0.03em',
        textShadow: '0 4px 40px rgba(0,0,0,0.4)',
        willChange: 'transform, opacity, filter'
      }, text: text });
      if (italic) {
        inner.style.background = 'linear-gradient(135deg, ' + p.mesh1 + ', ' + p.mesh4 + ')';
        inner.style.webkitBackgroundClip = 'text';
        inner.style.backgroundClip = 'text';
        inner.style.color = 'transparent';
      }
      box.appendChild(inner);
      return { box: box, inner: inner };
    }
    var l1 = makeLine(p.line1, false);
    var l2 = makeLine(p.line2, true);
    content.appendChild(l1.box);
    content.appendChild(l2.box);

    /* Sub + accent */
    var subRow = H.el('div', { style: {
      display: 'flex', alignItems: 'center', gap: '14px',
      marginTop: (w * 0.012) + 'px'
    }});
    var line = H.el('div', { class: 'yt-line-bar', style: {
      width: (w * 0.04) + 'px', height: '3px',
      background: p.accentLine,
      borderRadius: '4px',
      transformOrigin: 'left',
      transform: 'scaleX(0)',
      boxShadow: '0 0 10px ' + p.accentLine
    }});
    var sub = H.el('div', { class: 'yt-sub', style: {
      fontFamily: "'Space Grotesk', sans-serif",
      fontSize: (w * 0.022) + 'px',
      color: 'rgba(255,255,255,0.78)',
      letterSpacing: '0.04em'
    }, text: p.sub });
    subRow.appendChild(line);
    subRow.appendChild(sub);
    content.appendChild(subRow);
    stage.appendChild(content);

    /* Badge top-right */
    var badge = H.el('div', { class: 'yt-badge', style: {
      position: 'absolute',
      top: (w * 0.04) + 'px',
      right: (w * 0.04) + 'px',
      display: 'inline-flex', alignItems: 'center', gap: '8px',
      padding: '10px 16px',
      borderRadius: '999px',
      background: 'rgba(255,255,255,0.12)',
      border: '1px solid rgba(255,255,255,0.25)',
      backdropFilter: 'blur(16px)',
      WebkitBackdropFilter: 'blur(16px)',
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: (w * 0.014) + 'px',
      letterSpacing: '0.28em',
      color: '#fff', textTransform: 'uppercase'
    }});
    var bDot = H.el('div', { style: {
      width: '8px', height: '8px', borderRadius: '50%',
      background: '#ef4444', boxShadow: '0 0 10px #ef4444'
    }});
    badge.appendChild(bDot);
    badge.appendChild(H.el('span', { text: p.badge }));
    stage.appendChild(badge);

    /* Animate mesh blobs */
    var blobEls = stage.querySelectorAll('.yt-blob');
    blobEls.forEach(function (b, i) {
      gsap.to(b, {
        x: '+=' + ((i % 2 ? 1 : -1) * w * 0.14),
        y: '+=' + ((i < 2 ? 1 : -1) * h * 0.12),
        scale: 1 + (i * 0.05),
        duration: 6 + i,
        repeat: -1, yoyo: true, ease: 'sine.inOut'
      });
    });
    gsap.to(bDot, { opacity: 0.3, duration: 0.7, repeat: -1, yoyo: true, ease: 'sine.inOut' });

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    if (p.style === 'kinetic') {
      tl.from(chRow, { y: -16, opacity: 0, duration: 0.5 });
      tl.from([l1.inner, l2.inner], {
        yPercent: 120, opacity: 0, filter: 'blur(18px)',
        duration: 0.85, stagger: 0.15
      }, '-=0.2');
      tl.to(line, { scaleX: 1, duration: 0.7 }, '-=0.4');
      tl.from(sub, { x: -18, opacity: 0, duration: 0.55 }, '-=0.5');
      tl.from(badge, {
        x: 30, opacity: 0, scale: 0.85, duration: 0.6, ease: 'back.out(1.5)'
      }, '-=0.7');
      tl.to([l1.inner, l2.inner], {
        scale: 1.015, duration: 2.2, yoyo: true, repeat: -1, ease: 'sine.inOut'
      }, '+=0.2');
    } else if (p.style === 'cinematic') {
      tl.from([chRow, l1.inner, l2.inner, subRow, badge], {
        y: 24, opacity: 0, filter: 'blur(14px)',
        duration: 1.4, stagger: 0.22
      });
      tl.to(line, { scaleX: 1, duration: 0.9 }, '-=1');
    } else { // split
      tl.from(chRow, { x: -40, opacity: 0, duration: 0.6 });
      tl.fromTo(l1.inner, { clipPath: 'inset(0 100% 0 0)' },
        { clipPath: 'inset(0 0% 0 0)', duration: 0.8 }, '-=0.2');
      tl.fromTo(l2.inner, { clipPath: 'inset(0 0 0 100%)' },
        { clipPath: 'inset(0 0 0 0%)', duration: 0.8 }, '-=0.5');
      tl.to(line, { scaleX: 1, duration: 0.6 });
      tl.from(sub, { x: 16, opacity: 0, duration: 0.5 }, '-=0.4');
      tl.from(badge, { x: 30, opacity: 0, duration: 0.5 }, '-=0.4');
    }
    tl.to(stage, { duration: 1.5 });
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 23: Phone Battery Charge (motivational)
   ============================================================ */
SwishlyTemplates.register({
  id: 'phone-battery',
  name: 'Phone Battery Charge',
  category: 'launch',
  tier: 'pro',
  duration: 17,
  defaults: {
    m1Pct: 10,  m1Word: 'Start',
    m2Pct: 25,  m2Word: 'Learn',
    m3Pct: 50,  m3Word: 'Practice',
    m4Pct: 75,  m4Word: 'Persist',
    m5Pct: 100, m5Word: 'Achieve',
    final1: "Success doesn't happen instantly.",
    final2: "Just like a phone needs time to charge, success needs consistent effort.",
    final3: "Keep charging your dreams every day.",
    phoneColor: '#0a0a0f',
    bgStart: '#1a0606',
    bgEnd: '#06251c',
    batteryStart: '#ef4444',
    batteryEnd: '#22c55e',
    accentGlow: '#34d399',
    text: '#ffffff',
    titleFont: "'Inter', sans-serif"
  },
  schema: [
    { key: 'm1Pct', label: 'M1 %',     type: 'number', min: 1, max: 100 },
    { key: 'm1Word', label: 'M1 word', type: 'text' },
    { key: 'm2Pct', label: 'M2 %',     type: 'number', min: 1, max: 100 },
    { key: 'm2Word', label: 'M2 word', type: 'text' },
    { key: 'm3Pct', label: 'M3 %',     type: 'number', min: 1, max: 100 },
    { key: 'm3Word', label: 'M3 word', type: 'text' },
    { key: 'm4Pct', label: 'M4 %',     type: 'number', min: 1, max: 100 },
    { key: 'm4Word', label: 'M4 word', type: 'text' },
    { key: 'm5Pct', label: 'M5 %',     type: 'number', min: 1, max: 100 },
    { key: 'm5Word', label: 'M5 word', type: 'text' },
    { key: 'final1', label: 'Final L1', type: 'textarea' },
    { key: 'final2', label: 'Final L2', type: 'textarea' },
    { key: 'final3', label: 'Final L3', type: 'textarea' },
    { key: 'phoneColor',   label: 'Phone',   type: 'color' },
    { key: 'bgStart',      label: 'BG empty', type: 'color' },
    { key: 'bgEnd',        label: 'BG full',  type: 'color' },
    { key: 'batteryStart', label: 'Bat empty', type: 'color' },
    { key: 'batteryEnd',   label: 'Bat full',  type: 'color' },
    { key: 'accentGlow',   label: 'Glow',     type: 'color' },
    { key: 'text',         label: 'Text',     type: 'color' },
    { key: 'titleFont',    label: 'Font',     type: 'font' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w, h = sz.h;

    // Animated background that shifts red → green
    var bg = H.el('div', { class: 'pb-bg', style: {
      position: 'absolute', inset: 0,
      background: 'radial-gradient(60% 60% at 50% 50%, ' + p.bgStart + ', #000 90%)'
    }});
    stage.appendChild(bg);

    // Phone mockup
    var phoneW = w * 0.55;
    var phoneH = phoneW * 2.06;
    var phone = H.el('div', { class: 'pb-phone', style: {
      position: 'absolute',
      left: '50%', top: '46%',
      transform: 'translate(-50%, -50%)',
      width: phoneW + 'px', height: phoneH + 'px',
      background: p.phoneColor,
      borderRadius: (phoneW * 0.13) + 'px',
      border: '8px solid #1a1a22',
      boxShadow: '0 30px 80px rgba(0,0,0,0.6), inset 0 0 0 2px rgba(255,255,255,0.04)',
      overflow: 'hidden'
    }});
    var notch = H.el('div', { style: {
      position: 'absolute', left: '50%', top: '10px',
      transform: 'translateX(-50%)',
      width: '32%', height: '22px',
      background: '#000', borderRadius: '999px', zIndex: 5
    }});
    var screen = H.el('div', { style: {
      position: 'absolute', inset: '0',
      background: 'linear-gradient(180deg, #0a0a14, #06060c)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: (phoneW * 0.04) + 'px',
      padding: (phoneW * 0.08) + 'px'
    }});
    phone.appendChild(notch);
    phone.appendChild(screen);

    // Battery icon (large, in the center of the phone screen)
    var batW = phoneW * 0.65;
    var batH = batW * 0.42;
    var batShell = H.el('div', { class: 'pb-bat', style: {
      position: 'relative',
      width: batW + 'px', height: batH + 'px',
      borderRadius: (batH * 0.18) + 'px',
      border: '4px solid rgba(255,255,255,0.85)',
      padding: (batH * 0.08) + 'px',
      boxShadow: '0 0 0 0 rgba(0,0,0,0)',
      transition: 'box-shadow .4s'
    }});
    // Tip
    var batTip = H.el('div', { style: {
      position: 'absolute',
      right: -(batH * 0.16) + 'px', top: '30%',
      width: (batH * 0.12) + 'px', height: '40%',
      borderRadius: '0 4px 4px 0',
      background: 'rgba(255,255,255,0.85)'
    }});
    batShell.appendChild(batTip);

    // Fill
    var batFill = H.el('div', { class: 'pb-fill', style: {
      width: '0%', height: '100%',
      borderRadius: (batH * 0.12) + 'px',
      background: 'linear-gradient(90deg, ' + p.batteryStart + ', ' + p.batteryEnd + ')',
      backgroundSize: '500% 100%',
      backgroundPosition: '0% 50%',
      boxShadow: '0 0 0 0 ' + p.accentGlow,
      transition: 'box-shadow .4s'
    }});
    batShell.appendChild(batFill);
    screen.appendChild(batShell);

    // Big % number under battery
    var pctNum = H.el('div', { class: 'pb-pct', style: {
      fontFamily: p.titleFont, fontWeight: 800,
      fontSize: (phoneW * 0.22) + 'px',
      color: '#fff', letterSpacing: '-0.04em',
      fontVariantNumeric: 'tabular-nums',
      lineHeight: 1, marginTop: (phoneW * 0.06) + 'px'
    }, text: '0%' });
    screen.appendChild(pctNum);

    stage.appendChild(phone);

    // Milestone word that rises from above the phone on each milestone
    var wordBox = H.el('div', { style: {
      position: 'absolute', left: 0, right: 0, top: '8%',
      display: 'flex', justifyContent: 'center', pointerEvents: 'none'
    }});
    var word = H.el('div', { class: 'pb-word', style: {
      fontFamily: p.titleFont, fontWeight: 900,
      fontSize: (w * 0.14) + 'px', letterSpacing: '-0.03em',
      color: p.text, textTransform: 'uppercase',
      textShadow: '0 0 30px rgba(255,255,255,.25)',
      opacity: 0, willChange: 'transform, opacity, filter'
    }, text: '' });
    wordBox.appendChild(word);
    stage.appendChild(wordBox);

    // Particles container (energy streaks rising)
    var particleLayer = H.el('div', { style: {
      position: 'absolute', inset: 0, pointerEvents: 'none',
      overflow: 'hidden'
    }});
    stage.appendChild(particleLayer);

    function spawnParticle() {
      var pt = H.el('div', { style: {
        position: 'absolute',
        left: (40 + Math.random() * 20) + '%',
        bottom: '20%',
        width: (4 + Math.random() * 6) + 'px',
        height: (10 + Math.random() * 30) + 'px',
        borderRadius: '4px',
        background: 'linear-gradient(180deg, ' + p.accentGlow + ', transparent)',
        opacity: 0,
        boxShadow: '0 0 14px ' + p.accentGlow
      }});
      particleLayer.appendChild(pt);
      gsap.to(pt, {
        y: -h * 0.7 - Math.random() * h * 0.2,
        x: (Math.random() - 0.5) * w * 0.2,
        opacity: 0.8,
        duration: 1.5 + Math.random(),
        ease: 'power1.out',
        onComplete: function () { pt.remove(); }
      });
      gsap.to(pt, { opacity: 0, duration: 0.6, delay: 1.2 });
    }

    // Final messages overlay
    var finalWrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: (h * 0.025) + 'px',
      padding: '0 ' + (w * 0.08) + 'px',
      textAlign: 'center', opacity: 0,
      pointerEvents: 'none'
    }, class: 'pb-final' });

    function makeFinalLine(text, big) {
      var box = H.el('div', { style: { overflow: 'hidden' }});
      var inner = H.el('div', { class: 'pb-fline', style: {
        fontFamily: p.titleFont, fontWeight: big ? 800 : 500,
        fontSize: (w * (big ? 0.08 : 0.04)) + 'px',
        lineHeight: 1.15, letterSpacing: big ? '-0.03em' : '0',
        color: big ? '#fff' : 'rgba(255,255,255,0.85)',
        textShadow: '0 4px 30px rgba(0,0,0,.5)'
      }, text: text });
      box.appendChild(inner);
      return { box: box, inner: inner };
    }
    var f1 = makeFinalLine(p.final1, true);
    var f2 = makeFinalLine(p.final2, false);
    var f3 = makeFinalLine(p.final3, false);
    finalWrap.appendChild(f1.box);
    finalWrap.appendChild(f2.box);
    finalWrap.appendChild(f3.box);
    stage.appendChild(finalWrap);

    // Success checkmark (big circle that pops in at 100%)
    var checkSize = w * 0.42;
    var checkWrap = H.el('div', { class: 'pb-check', style: {
      position: 'absolute',
      left: '50%', top: '46%',
      transform: 'translate(-50%, -50%) scale(0)',
      width: checkSize + 'px', height: checkSize + 'px',
      borderRadius: '50%',
      background: 'radial-gradient(closest-side, ' + p.accentGlow + ', #064e3b)',
      boxShadow: '0 0 80px ' + p.accentGlow + ', 0 0 160px ' + p.accentGlow + '88',
      display: 'grid', placeItems: 'center',
      opacity: 0, zIndex: 6
    }});
    checkWrap.innerHTML =
      '<svg viewBox="0 0 100 100" width="' + (checkSize * 0.5) + '" height="' + (checkSize * 0.5) + '">' +
      '<path class="pb-tick" d="M 22 52 L 44 72 L 78 32" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    stage.appendChild(checkWrap);

    // ---- Master timeline ----
    var milestones = [
      { pct: p.m1Pct, word: p.m1Word },
      { pct: p.m2Pct, word: p.m2Word },
      { pct: p.m3Pct, word: p.m3Word },
      { pct: p.m4Pct, word: p.m4Word },
      { pct: p.m5Pct, word: p.m5Word }
    ].filter(function (m) { return m.pct && m.word; });

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    var counter = { v: 0 };

    // Phone enters
    tl.from(phone, { y: 60, opacity: 0, scale: 0.92, duration: 1, ease: 'expo.out' });

    var prevPct = 0;
    milestones.forEach(function (m, i) {
      var label = '#m' + i;
      tl.addLabel(label, '+=0.15');

      // Tween battery fill width AND background sweep AND %
      tl.to(batFill, {
        width: m.pct + '%', duration: 1.3, ease: 'power2.inOut',
        backgroundPosition: m.pct + '% 50%'
      }, label);
      tl.to(counter, {
        v: m.pct, duration: 1.3, ease: 'power2.inOut',
        onUpdate: function () { pctNum.textContent = Math.round(counter.v) + '%'; }
      }, label);
      // Background tone shift toward green
      tl.to(bg, {
        background: 'radial-gradient(60% 60% at 50% 50%, ' +
          'rgb(' + Math.round(26 + (m.pct/100)*-20) + ',' +
          Math.round(6 + (m.pct/100)*30) + ',' +
          Math.round(6 + (m.pct/100)*22) + '), #000 90%)',
        duration: 1.3
      }, label);

      // Word swap
      tl.add(function () { word.textContent = m.word; }, label);
      tl.fromTo(word,
        { yPercent: 60, opacity: 0, filter: 'blur(20px)', scale: 0.85 },
        { yPercent: 0, opacity: 1, filter: 'blur(0px)', scale: 1,
          duration: 0.7, ease: 'back.out(1.5)' }, label);
      tl.to(word, { opacity: 0, yPercent: -40, filter: 'blur(14px)',
        duration: 0.5, ease: 'power3.in' }, label + '+=1.0');

      // Spawn particles continuously during this segment
      tl.call(function () {
        var n = 0, tmr = setInterval(function () {
          spawnParticle(); n++;
          if (n > 14) clearInterval(tmr);
        }, 80);
      }, null, label);

      // Glow pulse on battery fill at every milestone
      tl.to(batFill, { boxShadow: '0 0 60px ' + p.accentGlow,
        duration: 0.3, ease: 'power2.out' }, label + '+=0.4');
      tl.to(batFill, { boxShadow: '0 0 0px ' + p.accentGlow,
        duration: 0.6, ease: 'power2.in' }, label + '+=0.7');

      prevPct = m.pct;
    });

    // ---- 100% success burst ----
    tl.addLabel('full', '+=0.2');
    tl.to(phone, { boxShadow: '0 0 120px ' + p.accentGlow + ', 0 30px 80px rgba(0,0,0,0.6)',
      duration: 0.5 }, 'full');
    tl.to(checkWrap, {
      opacity: 1, scale: 1, duration: 0.7, ease: 'back.out(1.7)'
    }, 'full');
    tl.from('.pb-tick', {
      drawSVG: 0, // ignored if DrawSVG not loaded — we still get the pop
      strokeDasharray: 200, strokeDashoffset: 200,
      duration: 0.6, ease: 'power2.out'
    }, 'full+=0.2');
    // Big green ring expand
    var ring = H.el('div', { style: {
      position: 'absolute', left: '50%', top: '46%',
      width: '20px', height: '20px',
      borderRadius: '50%',
      border: '4px solid ' + p.accentGlow,
      transform: 'translate(-50%, -50%)',
      opacity: 0.8, zIndex: 5
    }});
    stage.appendChild(ring);
    tl.to(ring, { width: w + 'px', height: w + 'px', opacity: 0,
      duration: 1.2, ease: 'power2.out' }, 'full');

    // Hold success briefly
    tl.to(stage, { duration: 1.2 }, 'full');

    // ---- Final messages: phone shrinks/fades, messages appear ----
    tl.addLabel('msg', '+=0.2');
    tl.to([phone, checkWrap], { opacity: 0, scale: 0.7, duration: 0.8, ease: 'power2.in' }, 'msg');
    tl.to(finalWrap, { opacity: 1, duration: 0.6 }, 'msg+=0.4');
    tl.from('.pb-fline', {
      yPercent: 60, opacity: 0, filter: 'blur(14px)',
      duration: 0.9, stagger: 0.4, ease: 'expo.out'
    }, 'msg+=0.5');

    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 24: Process Steps Flowchart
   ============================================================ */
SwishlyTemplates.register({
  id: 'process-steps',
  name: 'Process Steps',
  category: 'data',
  tier: 'pro',
  duration: 7,
  defaults: {
    title: 'HOW IT WORKS',
    s1: 'Describe',
    d1: 'Type your idea in plain English',
    s2: 'Generate',
    d2: 'AI builds 4 unique variations',
    s3: 'Customize',
    d3: 'Tweak text, colors, and timing',
    s4: 'Export',
    d4: 'Download MP4 or HTML',
    bg: '#06080d',
    accent: '#a78bfa',
    accent2: '#22d3ee',
    text: '#ffffff'
  },
  schema: [
    { key: 'title', label: 'Title', type: 'text' },
    { key: 's1', label: 'Step 1', type: 'text' },
    { key: 'd1', label: 'Detail 1', type: 'text' },
    { key: 's2', label: 'Step 2', type: 'text' },
    { key: 'd2', label: 'Detail 2', type: 'text' },
    { key: 's3', label: 'Step 3', type: 'text' },
    { key: 'd3', label: 'Detail 3', type: 'text' },
    { key: 's4', label: 'Step 4', type: 'text' },
    { key: 'd4', label: 'Detail 4', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'accent', label: 'Accent A', type: 'color' },
    { key: 'accent2', label: 'Accent B', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w, h = sz.h;
    stage.style.background =
      'radial-gradient(60% 50% at 50% 0%, ' + p.accent + '22, transparent 60%),' +
      'radial-gradient(50% 50% at 50% 100%, ' + p.accent2 + '1c, transparent 60%),' +
      p.bg;

    var wrap = H.el('div', { style: {
      position: 'absolute', inset: '6% 8% 6% 8%',
      display: 'flex', flexDirection: 'column'
    }});
    var title = H.el('div', { style: {
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: (w * 0.022) + 'px', letterSpacing: '0.32em',
      color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase',
      marginBottom: (w * 0.04) + 'px'
    }, text: p.title });
    wrap.appendChild(title);

    var steps = [[p.s1, p.d1], [p.s2, p.d2], [p.s3, p.d3], [p.s4, p.d4]];
    var lineCol = H.el('div', { style: {
      display: 'flex', flexDirection: 'column', gap: (w * 0.02) + 'px',
      flex: 1
    }});
    steps.forEach(function (pair, i) {
      var row = H.el('div', { class: 'ps-row', style: {
        display: 'grid',
        gridTemplateColumns: (w * 0.16) + 'px 1fr',
        gap: (w * 0.04) + 'px',
        alignItems: 'center',
        opacity: 0
      }});
      var num = H.el('div', { class: 'ps-num', style: {
        width: (w * 0.16) + 'px', height: (w * 0.16) + 'px',
        borderRadius: '24px',
        background: 'linear-gradient(135deg, ' + p.accent + ',' + p.accent2 + ')',
        display: 'grid', placeItems: 'center',
        fontFamily: "'Inter', sans-serif", fontWeight: 800,
        fontSize: (w * 0.075) + 'px', color: '#fff',
        boxShadow: '0 12px 40px ' + p.accent + '44'
      }, text: String(i + 1) });
      var col = H.el('div', { style: {} });
      col.appendChild(H.el('div', {
        style: {
          fontFamily: "'Inter', sans-serif", fontWeight: 700,
          fontSize: (w * 0.05) + 'px', color: p.text,
          letterSpacing: '-0.01em',
          marginBottom: '6px', textTransform: 'uppercase'
        }, text: pair[0]
      }));
      col.appendChild(H.el('div', {
        style: {
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: (w * 0.026) + 'px',
          color: 'rgba(255,255,255,0.7)',
          lineHeight: 1.35
        }, text: pair[1]
      }));
      row.appendChild(num);
      row.appendChild(col);
      lineCol.appendChild(row);

      // Connector line below (except last)
      if (i < steps.length - 1) {
        var conn = H.el('div', { class: 'ps-conn', style: {
          marginLeft: (w * 0.075) + 'px',
          width: '3px', height: (w * 0.025) + 'px',
          background: 'linear-gradient(180deg, ' + p.accent2 + ', ' + p.accent + ')',
          opacity: 0.5,
          transformOrigin: 'top',
          transform: 'scaleY(0)'
        }});
        lineCol.appendChild(conn);
      }
    });
    wrap.appendChild(lineCol);
    stage.appendChild(wrap);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    tl.from(title, { y: 16, opacity: 0, duration: 0.5 });
    var rows = stage.querySelectorAll('.ps-row');
    var conns = stage.querySelectorAll('.ps-conn');
    rows.forEach(function (r, i) {
      tl.to(r, { opacity: 1, duration: 0.05 }, '+=0');
      tl.from(r.querySelector('.ps-num'), {
        scale: 0.5, opacity: 0, filter: 'blur(14px)', duration: 0.6, ease: 'back.out(1.6)'
      }, '<');
      tl.from(r.querySelector('.ps-num').nextSibling.children, {
        x: 30, opacity: 0, duration: 0.5, stagger: 0.1
      }, '<+=0.2');
      if (conns[i]) tl.to(conns[i], { scaleY: 1, duration: 0.4 }, '<+=0.3');
    });
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 25: VS Comparison
   ============================================================ */
SwishlyTemplates.register({
  id: 'vs-compare',
  name: 'VS Comparison',
  category: 'graphics',
  tier: 'pro',
  duration: 6,
  defaults: {
    title: 'WHICH ONE WINS?',
    leftLabel: 'OPTION A',
    leftHead: 'Old way',
    leftFeats: 'Slow,Manual,Outdated',
    rightLabel: 'OPTION B',
    rightHead: 'New way',
    rightFeats: 'Fast,Automatic,Modern',
    bg: '#0a0a0f',
    leftColor: '#ef4444',
    rightColor: '#22c55e',
    text: '#ffffff'
  },
  schema: [
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'leftLabel', label: 'L Label', type: 'text' },
    { key: 'leftHead', label: 'L Heading', type: 'text' },
    { key: 'leftFeats', label: 'L Features', type: 'text' },
    { key: 'rightLabel', label: 'R Label', type: 'text' },
    { key: 'rightHead', label: 'R Heading', type: 'text' },
    { key: 'rightFeats', label: 'R Features', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'leftColor', label: 'Left color', type: 'color' },
    { key: 'rightColor', label: 'Right color', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w, h = sz.h;
    stage.style.background = p.bg;

    var title = H.el('div', { class: 'vs-title', style: {
      position: 'absolute', top: '6%', left: 0, right: 0,
      textAlign: 'center',
      fontFamily: "'Inter', sans-serif", fontWeight: 800,
      fontSize: (w * 0.06) + 'px', color: p.text,
      letterSpacing: '-0.02em', textTransform: 'uppercase'
    }, text: p.title });
    stage.appendChild(title);

    function makeColumn(label, head, feats, color, side) {
      var col = H.el('div', { class: 'vs-col vs-col-' + side, style: {
        position: 'absolute',
        top: '20%', bottom: '12%',
        width: '42%',
        left: side === 'l' ? '5%' : '53%',
        background: 'linear-gradient(180deg, ' + color + '25, transparent)',
        border: '2px solid ' + color + '88',
        borderRadius: '20px',
        padding: (w * 0.04) + 'px',
        display: 'flex', flexDirection: 'column', gap: (w * 0.025) + 'px'
      }});
      col.appendChild(H.el('div', {
        style: {
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: (w * 0.022) + 'px',
          letterSpacing: '0.28em', textTransform: 'uppercase',
          color: color
        }, text: label
      }));
      col.appendChild(H.el('div', {
        style: {
          fontFamily: "'Inter', sans-serif", fontWeight: 800,
          fontSize: (w * 0.07) + 'px', color: p.text,
          letterSpacing: '-0.02em',
          marginBottom: (w * 0.01) + 'px'
        }, text: head
      }));
      var list = H.el('div', { style: { display: 'flex', flexDirection: 'column', gap: '12px', flex: 1 }});
      (feats || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean).forEach(function (f) {
        var row = H.el('div', { class: 'vs-feat', style: {
          display: 'flex', alignItems: 'center', gap: '10px',
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: (w * 0.028) + 'px',
          color: 'rgba(255,255,255,0.85)'
        }});
        var dot = H.el('div', { style: {
          width: (w * 0.02) + 'px', height: (w * 0.02) + 'px',
          borderRadius: '50%', background: color,
          flex: 'none',
          boxShadow: '0 0 12px ' + color
        }});
        row.appendChild(dot);
        row.appendChild(H.el('span', { text: f }));
        list.appendChild(row);
      });
      col.appendChild(list);
      return col;
    }
    var L = makeColumn(p.leftLabel, p.leftHead, p.leftFeats, p.leftColor, 'l');
    var R = makeColumn(p.rightLabel, p.rightHead, p.rightFeats, p.rightColor, 'r');
    stage.appendChild(L);
    stage.appendChild(R);

    // Big VS in the middle
    var vs = H.el('div', { class: 'vs-mark', style: {
      position: 'absolute', left: '50%', top: '46%',
      transform: 'translate(-50%, -50%)',
      fontFamily: "'Inter', sans-serif", fontWeight: 900,
      fontSize: (w * 0.13) + 'px',
      background: 'linear-gradient(135deg, ' + p.leftColor + ',' + p.rightColor + ')',
      WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
      letterSpacing: '-0.05em',
      textShadow: '0 0 60px rgba(255,255,255,0.15)',
      zIndex: 10
    }, text: 'VS' });
    stage.appendChild(vs);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    tl.from(title, { y: -20, opacity: 0, duration: 0.6 });
    tl.from(L, { x: -40, opacity: 0, filter: 'blur(14px)', duration: 0.8 }, '-=0.2');
    tl.from(R, { x: 40, opacity: 0, filter: 'blur(14px)', duration: 0.8 }, '<');
    tl.from(vs, { scale: 0.4, opacity: 0, filter: 'blur(20px)',
      duration: 0.6, ease: 'back.out(1.8)' }, '-=0.3');
    tl.from(L.querySelectorAll('.vs-feat'), {
      x: -16, opacity: 0, duration: 0.4, stagger: 0.08
    }, '-=0.4');
    tl.from(R.querySelectorAll('.vs-feat'), {
      x: 16, opacity: 0, duration: 0.4, stagger: 0.08
    }, '<');
    tl.to(vs, { rotate: 5, duration: 1.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }, '+=0.4');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 26: Web Search Animation (Google-style)
   ============================================================ */
SwishlyTemplates.register({
  id: 'web-search',
  name: 'Web Search',
  category: 'ui',
  tier: 'pro',
  duration: 7,
  defaults: {
    query: 'how to make viral motion graphics',
    result1: 'Top creators are using AI tools',
    result2: 'You can do it without After Effects',
    result3: '5 templates trending this week',
    bg: '#0a0a0f',
    cardBg: '#1a1a24',
    text: '#ffffff'
  },
  schema: [
    { key: 'query', label: 'Search query', type: 'text' },
    { key: 'result1', label: 'Result 1', type: 'text' },
    { key: 'result2', label: 'Result 2', type: 'text' },
    { key: 'result3', label: 'Result 3', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'cardBg', label: 'Search bar', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w, h = sz.h;
    stage.style.background = p.bg;

    // Search bar
    var bar = H.el('div', { class: 'ws-bar', style: {
      position: 'absolute', top: '14%', left: '8%', right: '8%',
      background: p.cardBg,
      border: '1px solid rgba(255,255,255,0.08)',
      borderRadius: (w * 0.06) + 'px',
      padding: (w * 0.025) + 'px ' + (w * 0.04) + 'px',
      display: 'flex', alignItems: 'center', gap: '14px',
      boxShadow: '0 12px 40px rgba(0,0,0,0.4)'
    }});
    // Magnifying glass icon
    bar.innerHTML += '<svg viewBox="0 0 24 24" width="' + (w * 0.04) + '" height="' + (w * 0.04) +
      '" style="flex:none;color:rgba(255,255,255,0.55)"><circle cx="10" cy="10" r="6" stroke="currentColor" stroke-width="2.2" fill="none"/><path d="M14 14l5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
    var queryEl = H.el('div', { class: 'ws-query', style: {
      flex: 1,
      fontFamily: "'Inter', sans-serif",
      fontSize: (w * 0.035) + 'px',
      color: p.text,
      whiteSpace: 'nowrap', overflow: 'hidden'
    }});
    bar.appendChild(queryEl);
    var cursor = H.el('span', { class: 'ws-cursor', style: {
      display: 'inline-block', width: '3px', height: '1em',
      background: p.text, marginLeft: '4px',
      verticalAlign: 'middle'
    }});
    bar.appendChild(cursor);
    stage.appendChild(bar);

    // Results stack
    var results = H.el('div', { style: {
      position: 'absolute', top: '32%', left: '8%', right: '8%',
      display: 'flex', flexDirection: 'column', gap: (w * 0.025) + 'px'
    }});
    [p.result1, p.result2, p.result3].forEach(function (r) {
      var card = H.el('div', { class: 'ws-result', style: {
        background: p.cardBg,
        border: '1px solid rgba(255,255,255,0.05)',
        borderRadius: (w * 0.025) + 'px',
        padding: (w * 0.035) + 'px',
        opacity: 0
      }});
      card.appendChild(H.el('div', {
        style: {
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: (w * 0.018) + 'px',
          color: 'rgba(255,255,255,0.4)',
          marginBottom: '6px'
        }, text: 'creator-tools.com › blog'
      }));
      card.appendChild(H.el('div', {
        style: {
          fontFamily: "'Inter', sans-serif", fontWeight: 600,
          fontSize: (w * 0.034) + 'px',
          color: '#60a5fa',
          marginBottom: '6px'
        }, text: r
      }));
      card.appendChild(H.el('div', {
        style: {
          fontFamily: "'Space Grotesk', sans-serif",
          fontSize: (w * 0.022) + 'px',
          color: 'rgba(255,255,255,0.6)',
          lineHeight: 1.4
        }, text: 'Discover proven techniques and ready-to-use templates that pro creators rely on…'
      }));
      results.appendChild(card);
    });
    stage.appendChild(results);

    var tl = gsap.timeline();
    tl.from(bar, { y: -40, opacity: 0, duration: 0.7, ease: 'expo.out' });
    // Type query
    var query = p.query || '';
    tl.to(cursor, { opacity: 0, duration: 0.3, repeat: 2, yoyo: true });
    tl.to({}, {
      duration: query.length * 0.05,
      onUpdate: function () {
        var n = Math.floor(this.progress() * query.length);
        queryEl.textContent = query.slice(0, n);
      }
    });
    tl.to(cursor, { opacity: 0, duration: 0.4, repeat: 3, yoyo: true });
    // Slide bar up, reveal results
    tl.to(bar, { top: '6%', duration: 0.5, ease: 'power3.inOut' });
    tl.from(results, { y: 30, duration: 0.5 }, '<');
    tl.to('.ws-result', {
      opacity: 1, duration: 0.5, stagger: 0.18
    }, '<+=0.1');
    tl.from('.ws-result', {
      y: 30, filter: 'blur(10px)', duration: 0.6, stagger: 0.18, ease: 'expo.out'
    }, '<');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 27: Highlight Text (creator hook)
   ============================================================ */
SwishlyTemplates.register({
  id: 'highlight-text',
  name: 'Highlight Text',
  category: 'text',
  tier: 'pro',
  duration: 5,
  defaults: {
    pre: 'The secret to viral content is',
    highlight: 'consistency',
    post: 'not luck.',
    bg: '#0a0a0f',
    text: '#ffffff',
    highlightBg: '#facc15',
    highlightText: '#0a0a0f'
  },
  schema: [
    { key: 'pre', label: 'Pre-text', type: 'text' },
    { key: 'highlight', label: 'Highlighted', type: 'text' },
    { key: 'post', label: 'Post-text', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' },
    { key: 'highlightBg', label: 'Highlight bg', type: 'color' },
    { key: 'highlightText', label: 'Highlight fg', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w, h = sz.h;
    stage.style.background = p.bg;

    var wrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      flexWrap: 'wrap', gap: '0.2em',
      padding: (w * 0.08) + 'px',
      fontFamily: "'Inter', sans-serif",
      fontWeight: 800, fontSize: (w * 0.085) + 'px',
      lineHeight: 1.15,
      letterSpacing: '-0.02em',
      color: p.text,
      textAlign: 'center'
    }});

    function makeWords(text, cls) {
      return text.split(/\s+/).filter(Boolean).map(function (wd) {
        var s = H.el('span', { class: cls, style: {
          display: 'inline-block', willChange: 'transform, opacity, filter',
          padding: '0 0.05em'
        }, text: wd });
        wrap.appendChild(s);
        return s;
      });
    }

    var preWords = makeWords(p.pre, 'ht-pre');

    // Highlighted token (single span, with animated yellow background)
    var hl = H.el('span', { class: 'ht-hl', style: {
      display: 'inline-block', position: 'relative',
      padding: '0.05em 0.3em',
      color: p.highlightText, fontWeight: 800,
      willChange: 'transform, opacity'
    }});
    var hlBg = H.el('span', { class: 'ht-hl-bg', style: {
      position: 'absolute', inset: 0,
      background: p.highlightBg,
      borderRadius: '0.16em',
      transformOrigin: 'left center',
      transform: 'scaleX(0)',
      zIndex: 0
    }});
    var hlText = H.el('span', { style: {
      position: 'relative', zIndex: 2
    }, text: p.highlight });
    hl.appendChild(hlBg);
    hl.appendChild(hlText);
    wrap.appendChild(hl);

    var postWords = makeWords(p.post, 'ht-post');
    stage.appendChild(wrap);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    tl.from(preWords, {
      yPercent: 60, opacity: 0, filter: 'blur(10px)',
      duration: 0.7, stagger: 0.06
    });
    // Highlight bar slides in
    tl.to(hlBg, { scaleX: 1, duration: 0.55, ease: 'power3.inOut' }, '+=0.05');
    tl.fromTo(hlText, { opacity: 0, scale: 0.9 }, { opacity: 1, scale: 1, duration: 0.4 }, '<+=0.15');
    tl.from(postWords, {
      yPercent: 60, opacity: 0, filter: 'blur(10px)',
      duration: 0.7, stagger: 0.06
    }, '+=0.05');
    // Slight breath on highlight
    tl.to(hl, {
      scale: 1.05, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut'
    }, '+=0.4');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 28: Device Mockup (laptop screen showcase)
   ============================================================ */
SwishlyTemplates.register({
  id: 'device-mockup',
  name: 'Laptop Showcase',
  category: 'launch',
  tier: 'pro',
  duration: 6,
  defaults: {
    title: 'YOUR PRODUCT',
    sub: 'Now in beautiful motion',
    siteName: 'product.com',
    bg: '#0a0a0f',
    laptopColor: '#1a1a22',
    accent: '#a78bfa',
    accent2: '#22d3ee',
    text: '#ffffff'
  },
  schema: [
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'sub', label: 'Subtitle', type: 'text' },
    { key: 'siteName', label: 'URL bar', type: 'text' },
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'laptopColor', label: 'Laptop', type: 'color' },
    { key: 'accent', label: 'Accent A', type: 'color' },
    { key: 'accent2', label: 'Accent B', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w, h = sz.h;
    stage.style.background =
      'radial-gradient(60% 50% at 50% 30%, ' + p.accent + '22, transparent 70%),' +
      p.bg;

    // Laptop assembly
    var laptopW = w * 0.78;
    var laptopH = laptopW * 0.62;
    var laptop = H.el('div', { class: 'dm-laptop', style: {
      position: 'absolute', left: '50%', top: '50%',
      transform: 'translate(-50%, -50%)',
      perspective: '2000px'
    }});
    var screenWrap = H.el('div', { class: 'dm-screen-wrap', style: {
      width: laptopW + 'px', height: laptopH + 'px',
      background: p.laptopColor,
      borderRadius: (laptopW * 0.025) + 'px',
      padding: (laptopW * 0.012) + 'px',
      transformStyle: 'preserve-3d',
      transformOrigin: 'bottom center',
      boxShadow: '0 30px 60px rgba(0,0,0,0.5)'
    }});
    var screen = H.el('div', { style: {
      width: '100%', height: '100%',
      background: '#0a0a14',
      borderRadius: (laptopW * 0.018) + 'px',
      overflow: 'hidden',
      display: 'flex', flexDirection: 'column'
    }});
    // Browser chrome
    var chrome = H.el('div', { style: {
      height: (laptopH * 0.08) + 'px',
      background: '#15151f',
      display: 'flex', alignItems: 'center',
      padding: '0 ' + (laptopW * 0.018) + 'px',
      gap: (laptopW * 0.01) + 'px',
      borderBottom: '1px solid rgba(255,255,255,.06)',
      flex: 'none'
    }});
    ['#ff5f57', '#febc2e', '#28c840'].forEach(function (c) {
      chrome.appendChild(H.el('div', { style: {
        width: (laptopW * 0.012) + 'px', height: (laptopW * 0.012) + 'px',
        borderRadius: '50%', background: c, flex: 'none'
      }}));
    });
    chrome.appendChild(H.el('div', { style: {
      flex: 1,
      marginLeft: (laptopW * 0.04) + 'px',
      padding: '4px 12px',
      background: '#0a0a14',
      borderRadius: '6px',
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: (laptopW * 0.014) + 'px',
      color: 'rgba(255,255,255,0.55)'
    }, text: '🔒  ' + p.siteName }));
    screen.appendChild(chrome);

    // Screen body (animated mock UI)
    var body = H.el('div', { style: {
      flex: 1,
      background: 'linear-gradient(135deg, ' + p.accent + '22, ' + p.accent2 + '22), #0a0a14',
      padding: (laptopW * 0.03) + 'px',
      display: 'flex', flexDirection: 'column', gap: (laptopW * 0.018) + 'px'
    }});
    // Mock header
    body.appendChild(H.el('div', { class: 'dm-mock-h', style: {
      width: '32%', height: (laptopH * 0.04) + 'px',
      background: 'linear-gradient(90deg, ' + p.accent + ',' + p.accent2 + ')',
      borderRadius: '6px',
      transform: 'scaleX(0)', transformOrigin: 'left'
    }}));
    body.appendChild(H.el('div', { class: 'dm-mock-l', style: {
      width: '70%', height: (laptopH * 0.025) + 'px',
      background: 'rgba(255,255,255,0.16)',
      borderRadius: '4px',
      opacity: 0
    }}));
    body.appendChild(H.el('div', { class: 'dm-mock-l', style: {
      width: '55%', height: (laptopH * 0.025) + 'px',
      background: 'rgba(255,255,255,0.16)',
      borderRadius: '4px',
      opacity: 0
    }}));
    // Mock cards row
    var row = H.el('div', { style: {
      display: 'flex', gap: (laptopW * 0.018) + 'px', marginTop: '10px'
    }});
    [0, 1, 2].forEach(function (i) {
      row.appendChild(H.el('div', { class: 'dm-mock-c', style: {
        flex: 1, height: (laptopH * 0.18) + 'px',
        background: i === 1 ? 'linear-gradient(135deg, ' + p.accent + ',' + p.accent2 + ')'
          : 'rgba(255,255,255,0.06)',
        borderRadius: '8px',
        opacity: 0,
        transform: 'translateY(20px)'
      }}));
    });
    body.appendChild(row);
    screen.appendChild(body);
    screenWrap.appendChild(screen);
    laptop.appendChild(screenWrap);

    // Keyboard base
    var base = H.el('div', { style: {
      width: (laptopW * 1.08) + 'px',
      height: (laptopH * 0.04) + 'px',
      background: 'linear-gradient(180deg, ' + p.laptopColor + ', #0a0a0f)',
      borderRadius: '0 0 ' + (laptopW * 0.03) + 'px ' + (laptopW * 0.03) + 'px',
      marginLeft: -(laptopW * 0.04) + 'px',
      marginTop: '-2px'
    }});
    laptop.appendChild(base);
    stage.appendChild(laptop);

    // Title above laptop
    var title = H.el('div', { class: 'dm-title', style: {
      position: 'absolute', top: '8%', left: 0, right: 0,
      textAlign: 'center',
      fontFamily: "'Inter', sans-serif", fontWeight: 800,
      fontSize: (w * 0.062) + 'px',
      color: p.text, letterSpacing: '-0.02em',
      textTransform: 'uppercase'
    }, text: p.title });
    stage.appendChild(title);

    var sub = H.el('div', { class: 'dm-sub', style: {
      position: 'absolute', bottom: '8%', left: 0, right: 0,
      textAlign: 'center',
      fontFamily: "'Space Grotesk', sans-serif",
      fontSize: (w * 0.028) + 'px',
      color: 'rgba(255,255,255,0.7)'
    }, text: p.sub });
    stage.appendChild(sub);

    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    // Laptop opens
    tl.from(screenWrap, {
      rotateX: -90, transformOrigin: 'bottom center',
      duration: 1.4, ease: 'expo.out'
    });
    tl.from(title, { y: -20, opacity: 0, duration: 0.6 }, '-=0.4');
    tl.from(sub, { y: 20, opacity: 0, duration: 0.6 }, '-=0.4');
    // Mock UI animates in
    tl.to('.dm-mock-h', { scaleX: 1, duration: 0.7 }, '-=0.3');
    tl.to('.dm-mock-l', { opacity: 1, duration: 0.4, stagger: 0.1 }, '-=0.5');
    tl.to('.dm-mock-c', { opacity: 1, y: 0, duration: 0.6, stagger: 0.12 }, '-=0.3');
    // Subtle laptop hover
    tl.to(laptop, { y: -10, duration: 2, yoyo: true, repeat: -1, ease: 'sine.inOut' }, '+=0.4');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE: AI Code Runner (executes LLM-generated GSAP code)
   ============================================================ */
SwishlyTemplates.register({
  id: 'ai-code',
  name: 'AI Generated',
  category: 'graphics',
  tier: 'pro',
  duration: 12,
  defaults: {
    code: 'stage.style.background="#0a0a0f";\nvar tl=gsap.timeline();\nvar t=document.createElement("div");\nt.style.cssText="position:absolute;inset:0;display:grid;place-items:center;font-family:Inter,sans-serif;font-weight:800;font-size:"+w*0.12+"px;color:#fff;text-align:center;padding:10%;";\nt.textContent="Type a prompt to generate";\nstage.appendChild(t);\ntl.from(t,{y:30,opacity:0,filter:"blur(20px)",duration:1,ease:"expo.out"});\nreturn {timeline:tl};',
    prompt: ''
  },
  schema: [
    { key: 'prompt', label: 'Original prompt', type: 'textarea' },
    { key: 'code', label: 'Animation code', type: 'textarea' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w, h = sz.h;

    try {
      var fn = new Function('stage', 'gsap', 'w', 'h', p.code);
      var result = fn(stage, gsap, w, h);
      if (result && result.timeline) return result;
      // If no timeline returned, create empty one
      return { timeline: gsap.timeline() };
    } catch (err) {
      // Show error on stage
      stage.style.background = '#0a0a0f';
      var errDiv = document.createElement('div');
      errDiv.style.cssText = 'position:absolute;inset:40px;display:flex;flex-direction:column;justify-content:center;align-items:center;color:#f87171;font-family:JetBrains Mono,monospace;font-size:' + (w * 0.025) + 'px;text-align:center;padding:40px;border:2px dashed #f87171;border-radius:16px;line-height:1.6;';
      errDiv.innerHTML = '<div style="font-size:' + (w * 0.06) + 'px;margin-bottom:20px">⚠️ Code Error</div>' +
        '<div style="color:#fca5a5;word-break:break-word">' + (err.message || String(err)) + '</div>' +
        '<div style="margin-top:20px;color:#737373;font-size:' + (w * 0.02) + 'px">Try regenerating or edit the code in Properties tab</div>';
      stage.appendChild(errDiv);
      return { timeline: gsap.timeline() };
    }
  }
});


/* ============================================================
   TEMPLATE 29: Big Number Reveal (single huge stat)
   ============================================================ */
SwishlyTemplates.register({
  id: 'big-number',
  name: 'Big Number',
  category: 'data',
  tier: 'pro',
  duration: 5,
  defaults: {
    eyebrow: 'this year',
    number: '847',
    suffix: '%',
    label: 'growth',
    bg: '#000000',
    accent: '#a78bfa',
    text: '#ffffff'
  },
  schema: [
    { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
    { key: 'number', label: 'Number', type: 'text' },
    { key: 'suffix', label: 'Suffix', type: 'text' },
    { key: 'label', label: 'Label', type: 'text' },
    { key: 'bg', label: 'BG', type: 'color' },
    { key: 'accent', label: 'Accent', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w;
    stage.style.background = p.bg;

    var wrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: '24px', color: p.text, textAlign: 'center'
    }});
    var eb = H.el('div', { class: 'bn-eb', style: {
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: (w * 0.022) + 'px', fontWeight: 400,
      letterSpacing: '0.4em', textTransform: 'uppercase',
      color: p.accent, opacity: 0.9
    }, text: p.eyebrow });

    var numWrap = H.el('div', { style: { display: 'flex', alignItems: 'baseline', gap: '4px' }});
    var num = H.el('div', { class: 'bn-num', style: {
      fontFamily: "'Inter', sans-serif", fontWeight: 300,
      fontSize: (w * 0.32) + 'px', lineHeight: 0.9,
      letterSpacing: '-0.05em',
      color: p.text, fontVariantNumeric: 'tabular-nums'
    }, text: '0' });
    var suffix = H.el('div', { class: 'bn-suffix', style: {
      fontFamily: "'Inter', sans-serif", fontWeight: 300,
      fontSize: (w * 0.18) + 'px', color: p.accent, lineHeight: 1
    }, text: p.suffix });
    numWrap.appendChild(num);
    numWrap.appendChild(suffix);

    var label = H.el('div', { class: 'bn-label', style: {
      fontFamily: "'Inter', sans-serif", fontWeight: 400,
      fontSize: (w * 0.04) + 'px',
      color: p.text, opacity: 0.7
    }, text: p.label });

    wrap.appendChild(eb);
    wrap.appendChild(numWrap);
    wrap.appendChild(label);
    stage.appendChild(wrap);

    var counter = { v: 0 };
    var target = parseFloat(p.number) || 0;
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' }});
    tl.from(eb, { y: 16, opacity: 0, duration: 0.7 });
    tl.fromTo(num, { scale: 0.6, opacity: 0, filter: 'blur(30px)' },
      { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out' }, '-=0.2');
    tl.to(counter, {
      v: target, duration: 1.5, ease: 'power2.out',
      onUpdate: function () {
        num.textContent = Math.round(counter.v).toString();
      }
    }, '-=0.5');
    tl.from(suffix, { x: -20, opacity: 0, duration: 0.5 }, '-=1.2');
    tl.from(label, { y: 14, opacity: 0, duration: 0.6 }, '-=0.8');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 30: Minimal Title Card
   ============================================================ */
SwishlyTemplates.register({
  id: 'title-card-minimal',
  name: 'Minimal Title Card',
  category: 'text',
  tier: 'pro',
  duration: 5,
  defaults: {
    eyebrow: 'A new chapter',
    title: 'Begin again.',
    sub: 'Every day is a reset.',
    bg: '#000000',
    accent: '#a78bfa',
    text: '#ffffff'
  },
  schema: [
    { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'sub', label: 'Subtitle', type: 'text' },
    { key: 'bg', label: 'BG', type: 'color' },
    { key: 'accent', label: 'Accent', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w;
    stage.style.background = p.bg;

    var wrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: '20px', color: p.text, textAlign: 'center'
    }});
    var eb = H.el('div', { class: 'tcm-eb', style: {
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: (w * 0.018) + 'px', fontWeight: 400,
      letterSpacing: '0.4em', textTransform: 'uppercase',
      color: p.accent, opacity: 0.85
    }, text: p.eyebrow });
    var title = H.el('div', { class: 'tcm-title', style: {
      fontFamily: "Georgia, serif", fontWeight: 400,
      fontStyle: 'italic',
      fontSize: (w * 0.1) + 'px', lineHeight: 1.1,
      letterSpacing: '-0.01em', color: p.text
    }, text: p.title });
    var bar = H.el('div', { class: 'tcm-bar', style: {
      width: (w * 0.05) + 'px', height: '1px',
      background: p.text, opacity: 0.4,
      transformOrigin: 'center', transform: 'scaleX(0)',
      margin: '12px 0'
    }});
    var sub = H.el('div', { class: 'tcm-sub', style: {
      fontFamily: "'Inter', sans-serif", fontWeight: 400,
      fontSize: (w * 0.026) + 'px', color: p.text, opacity: 0.6
    }, text: p.sub });
    wrap.appendChild(eb);
    wrap.appendChild(title);
    wrap.appendChild(bar);
    wrap.appendChild(sub);
    stage.appendChild(wrap);

    var tl = gsap.timeline({ defaults: { ease: 'power3.out' }});
    tl.from(eb, { y: 16, opacity: 0, duration: 0.8 });
    tl.from(title, { y: 30, opacity: 0, filter: 'blur(12px)', duration: 1.2 }, '-=0.4');
    tl.to(bar, { scaleX: 1, duration: 0.7 }, '-=0.4');
    tl.from(sub, { y: 14, opacity: 0, duration: 0.7 }, '-=0.4');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 31: Word List (sequential bullet points)
   ============================================================ */
SwishlyTemplates.register({
  id: 'word-list',
  name: 'Word List',
  category: 'text',
  tier: 'pro',
  duration: 5,
  defaults: {
    eyebrow: '5 things',
    items: 'Focus,Discipline,Patience,Action,Repeat',
    bg: '#000000',
    accent: '#a78bfa',
    text: '#ffffff'
  },
  schema: [
    { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
    { key: 'items', label: 'Items (comma)', type: 'text' },
    { key: 'bg', label: 'BG', type: 'color' },
    { key: 'accent', label: 'Accent', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w;
    stage.style.background = p.bg;

    var wrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: '28px', color: p.text
    }});
    var eb = H.el('div', { class: 'wl-eb', style: {
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: (w * 0.02) + 'px', fontWeight: 400,
      letterSpacing: '0.4em', textTransform: 'uppercase',
      color: p.accent, opacity: 0.85,
      marginBottom: '20px'
    }, text: p.eyebrow });
    wrap.appendChild(eb);

    var items = (p.items || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var rows = [];
    items.forEach(function (it, i) {
      var row = H.el('div', { class: 'wl-row', style: {
        display: 'flex', alignItems: 'center', gap: '20px',
        opacity: 0
      }});
      var n = H.el('div', { style: {
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (w * 0.025) + 'px', color: p.accent,
        fontWeight: 400, letterSpacing: '0.1em',
        minWidth: '40px', textAlign: 'right'
      }, text: '0' + (i + 1) });
      var t = H.el('div', { style: {
        fontFamily: "'Inter', sans-serif", fontWeight: 500,
        fontSize: (w * 0.06) + 'px', color: p.text,
        letterSpacing: '-0.01em'
      }, text: it });
      row.appendChild(n);
      row.appendChild(t);
      wrap.appendChild(row);
      rows.push(row);
    });
    stage.appendChild(wrap);

    var tl = gsap.timeline({ defaults: { ease: 'power3.out' }});
    tl.from(eb, { y: 16, opacity: 0, duration: 0.7 });
    rows.forEach(function (r, i) {
      tl.fromTo(r,
        { opacity: 0, x: -30 },
        { opacity: 1, x: 0, duration: 0.6 }, '-=0.3');
    });
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 32: Single Word Hero (massive minimal word)
   ============================================================ */
SwishlyTemplates.register({
  id: 'single-word',
  name: 'Single Word Hero',
  category: 'text',
  tier: 'pro',
  duration: 4,
  defaults: {
    word: 'Focus',
    sub: 'on what matters',
    bg: '#000000',
    accent: '#a78bfa',
    text: '#ffffff'
  },
  schema: [
    { key: 'word', label: 'Word', type: 'text' },
    { key: 'sub', label: 'Sub', type: 'text' },
    { key: 'bg', label: 'BG', type: 'color' },
    { key: 'accent', label: 'Accent', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w;
    stage.style.background = p.bg;

    var wrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: '18px', color: p.text
    }});
    var word = H.el('div', { class: 'sw-word', style: {
      fontFamily: "'Inter', sans-serif", fontWeight: 200,
      fontSize: (w * 0.28) + 'px', lineHeight: 1,
      letterSpacing: '-0.04em', color: p.text
    }, text: p.word });
    var bar = H.el('div', { style: {
      width: (w * 0.04) + 'px', height: '1px',
      background: p.accent, opacity: 0.6,
      transformOrigin: 'center', transform: 'scaleX(0)'
    }});
    var sub = H.el('div', { class: 'sw-sub', style: {
      fontFamily: "'Inter', sans-serif", fontWeight: 400,
      fontSize: (w * 0.028) + 'px',
      color: p.text, opacity: 0.55,
      textTransform: 'lowercase', letterSpacing: '0.02em'
    }, text: p.sub });
    wrap.appendChild(word);
    wrap.appendChild(bar);
    wrap.appendChild(sub);
    stage.appendChild(wrap);

    var tl = gsap.timeline();
    tl.from(word, {
      opacity: 0, filter: 'blur(40px)', scale: 1.15,
      duration: 1.4, ease: 'power3.out'
    });
    tl.to(bar, { scaleX: 1, duration: 0.6, ease: 'power3.out' }, '-=0.5');
    tl.from(sub, { y: 12, opacity: 0, duration: 0.7 }, '-=0.3');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 33: Date Card (event/announcement)
   ============================================================ */
SwishlyTemplates.register({
  id: 'date-card',
  name: 'Date Card',
  category: 'launch',
  tier: 'pro',
  duration: 5,
  defaults: {
    eyebrow: 'save the date',
    day: '23',
    month: 'November',
    year: '2026',
    title: 'Annual Showcase',
    bg: '#000000',
    accent: '#a78bfa',
    text: '#ffffff'
  },
  schema: [
    { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
    { key: 'day', label: 'Day', type: 'text' },
    { key: 'month', label: 'Month', type: 'text' },
    { key: 'year', label: 'Year', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'bg', label: 'BG', type: 'color' },
    { key: 'accent', label: 'Accent', type: 'color' },
    { key: 'text', label: 'Text', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w;
    stage.style.background = p.bg;

    var wrap = H.el('div', { style: {
      position: 'absolute', inset: 0,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      gap: '12px', color: p.text
    }});
    var eb = H.el('div', { class: 'dc-eb', style: {
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: (w * 0.02) + 'px', letterSpacing: '0.4em',
      textTransform: 'uppercase', color: p.accent, opacity: 0.85,
      marginBottom: '20px'
    }, text: p.eyebrow });
    var day = H.el('div', { class: 'dc-day', style: {
      fontFamily: "'Inter', sans-serif", fontWeight: 200,
      fontSize: (w * 0.36) + 'px', lineHeight: 0.9,
      letterSpacing: '-0.05em', color: p.text
    }, text: p.day });
    var monthRow = H.el('div', { style: {
      display: 'flex', alignItems: 'center', gap: '18px',
      marginTop: '6px'
    }});
    var month = H.el('div', { class: 'dc-month', style: {
      fontFamily: "'Inter', sans-serif", fontWeight: 400,
      fontSize: (w * 0.04) + 'px', color: p.text
    }, text: p.month });
    var dot = H.el('div', { style: {
      width: '4px', height: '4px', borderRadius: '50%',
      background: p.accent, opacity: 0.6
    }});
    var year = H.el('div', { class: 'dc-year', style: {
      fontFamily: "'JetBrains Mono', monospace",
      fontSize: (w * 0.034) + 'px', color: p.text, opacity: 0.7
    }, text: p.year });
    monthRow.appendChild(month);
    monthRow.appendChild(dot);
    monthRow.appendChild(year);

    var title = H.el('div', { class: 'dc-title', style: {
      fontFamily: "Georgia, serif", fontStyle: 'italic',
      fontSize: (w * 0.05) + 'px', color: p.text, opacity: 0.85,
      marginTop: '24px'
    }, text: p.title });

    wrap.appendChild(eb);
    wrap.appendChild(day);
    wrap.appendChild(monthRow);
    wrap.appendChild(title);
    stage.appendChild(wrap);

    var tl = gsap.timeline({ defaults: { ease: 'power3.out' }});
    tl.from(eb, { y: 16, opacity: 0, duration: 0.7 });
    tl.from(day, { y: 30, opacity: 0, filter: 'blur(20px)', duration: 1.0 }, '-=0.3');
    tl.from(monthRow.children, { y: 14, opacity: 0, duration: 0.6, stagger: 0.08 }, '-=0.4');
    tl.from(title, { y: 16, opacity: 0, duration: 0.7 }, '-=0.3');
    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 34: Reel Remix — uses YOUR reference reels as background
   Pulls from /assets/reels/ and overlays minimal text
   ============================================================ */
SwishlyTemplates.register({
  id: 'reel-remix',
  name: 'Reel Remix',
  category: 'social',
  tier: 'premium',
  duration: 12,
  defaults: {
    reelFile: 'reel-1033.mp4',
    eyebrow: '',
    title: 'Your bold message',
    sub: '',
    textColor: '#ffffff',
    textPosition: 'center',
    overlay: 'soft',
    speed: 1
  },
  schema: [
    { key: 'reelFile', label: 'Reel video', type: 'select', options: [] },
    { key: 'eyebrow', label: 'Eyebrow', type: 'text' },
    { key: 'title', label: 'Title', type: 'text' },
    { key: 'sub', label: 'Subtitle', type: 'text' },
    { key: 'textColor', label: 'Text color', type: 'color' },
    { key: 'textPosition', label: 'Text position', type: 'select', options: [
      { value: 'top', label: 'Top' },
      { value: 'center', label: 'Center' },
      { value: 'bottom', label: 'Bottom' }
    ]},
    { key: 'overlay', label: 'Dark overlay', type: 'select', options: [
      { value: 'none', label: 'None' },
      { value: 'soft', label: 'Soft' },
      { value: 'medium', label: 'Medium' },
      { value: 'strong', label: 'Strong' }
    ]},
    { key: 'speed', label: 'Speed', type: 'range', min: 0.5, max: 2, step: 0.25 }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w, h = sz.h;
    stage.style.background = '#000';

    // === BACKGROUND VIDEO ===
    var vid = document.createElement('video');
    vid.src = 'assets/reels/' + p.reelFile;
    vid.autoplay = true;
    vid.muted = true;
    vid.loop = true;
    vid.playsInline = true;
    vid.playbackRate = p.speed || 1;
    vid.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1;will-change:transform;';
    vid.addEventListener('loadeddata', function () { try { vid.play(); } catch (e) {} });
    stage.appendChild(vid);

    // === VIGNETTE ===
    stage.appendChild(H.el('div', { style: {
      position: 'absolute', inset: 0,
      background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.55) 100%)',
      zIndex: 2, pointerEvents: 'none'
    }}));

    // === KINETIC TYPOGRAPHY LAYER ===
    // Split title into "word groups" — phrases that cycle on screen
    // e.g. "Track your growth. Time is running out." → ["Track your", "growth.", "Time is", "running out."]
    var fullText = (p.title || '').trim();
    if (p.sub) fullText += '. ' + p.sub;

    // Break into chunks of 1-3 words for a punchy rhythm
    var allWords = fullText.split(/\s+/).filter(Boolean);
    var chunks = [];
    var i = 0;
    while (i < allWords.length) {
      var len = (allWords[i].length >= 8) ? 1 : (allWords[i].length >= 5 ? 2 : 3);
      chunks.push(allWords.slice(i, i + len).join(' ').replace(/[.,;:]+$/, ''));
      i += len;
    }
    if (!chunks.length) chunks = ['Your message'];

    // The kinetic text container — single element, content swaps
    var pos = p.textPosition || 'center';
    var textWrap = H.el('div', { class: 'rr-text', style: {
      position: 'absolute',
      left: '8%', right: '8%',
      top: pos === 'top' ? '15%' : (pos === 'center' ? '50%' : 'auto'),
      bottom: pos === 'bottom' ? '15%' : 'auto',
      transform: pos === 'center' ? 'translateY(-50%)' : 'none',
      textAlign: 'center',
      color: p.textColor,
      zIndex: 5,
      pointerEvents: 'none',
      willChange: 'transform, opacity'
    }});

    // Eyebrow (static) — appears once at start, stays visible
    if (p.eyebrow) {
      textWrap.appendChild(H.el('div', { class: 'rr-eb', style: {
        fontFamily: "'JetBrains Mono', monospace",
        fontSize: (w * 0.018) + 'px',
        fontWeight: 400,
        letterSpacing: '0.42em',
        textTransform: 'uppercase',
        opacity: 0.9,
        marginBottom: '24px',
        textShadow: '0 0 20px rgba(0,0,0,0.9)'
      }, text: p.eyebrow }));
    }

    // The kinetic word — gets replaced with each chunk
    var wordEl = H.el('div', { class: 'rr-kinetic', style: {
      fontFamily: "'Inter', sans-serif",
      fontWeight: 700,
      fontSize: (w * 0.11) + 'px',
      lineHeight: 1.0,
      letterSpacing: '-0.03em',
      textShadow: '0 0 30px rgba(0,0,0,0.85), 0 4px 20px rgba(0,0,0,0.95), 0 0 60px rgba(0,0,0,0.5)',
      willChange: 'transform, opacity, filter',
      minHeight: '1em',
      whiteSpace: 'nowrap',
      overflow: 'hidden'
    }, text: chunks[0] });
    textWrap.appendChild(wordEl);

    // Animated underline that grows + retracts with each word
    var bar = H.el('div', { class: 'rr-bar', style: {
      width: (w * 0.08) + 'px', height: '3px',
      background: p.textColor,
      borderRadius: '4px',
      margin: '24px auto 0',
      transformOrigin: 'left',
      transform: 'scaleX(0)',
      opacity: 0.7,
      boxShadow: '0 0 14px ' + p.textColor + 'cc'
    }});
    textWrap.appendChild(bar);

    // Live timer/progress dot row (visual rhythm marker)
    var dotRow = H.el('div', { class: 'rr-dots', style: {
      display: 'flex', justifyContent: 'center', gap: '8px',
      marginTop: '18px', opacity: 0.6
    }});
    chunks.forEach(function (_, idx) {
      var dot = H.el('div', { class: 'rr-dot rr-dot-' + idx, style: {
        width: '6px', height: '6px', borderRadius: '50%',
        background: p.textColor,
        opacity: 0.3,
        transition: 'opacity 0.3s'
      }});
      dotRow.appendChild(dot);
    });
    textWrap.appendChild(dotRow);

    stage.appendChild(textWrap);

    // === MASTER TIMELINE ===
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' }});

    // 1. Eyebrow drops in
    var eb = textWrap.querySelector('.rr-eb');
    if (eb) tl.from(eb, { y: -16, opacity: 0, filter: 'blur(8px)', duration: 0.8 }, 0.3);

    // 2. KINETIC CYCLE — each chunk gets its own reveal/exit
    var perChunk = 1.4; // seconds each chunk stays on screen
    chunks.forEach(function (chunk, idx) {
      var t = 0.7 + idx * perChunk;

      // Swap text content + activate corresponding dot
      tl.add(function () {
        wordEl.textContent = chunk;
        var dots = stage.querySelectorAll('.rr-dot');
        dots.forEach(function (d, di) {
          d.style.opacity = di === idx ? '1' : '0.3';
        });
      }, t);

      // Reveal style rotates per chunk for energy
      var revealType = idx % 4;
      if (revealType === 0) {
        // Slam up + un-blur
        tl.fromTo(wordEl,
          { yPercent: 60, opacity: 0, filter: 'blur(20px)', scale: 1.1 },
          { yPercent: 0, opacity: 1, filter: 'blur(0px)', scale: 1, duration: 0.5, ease: 'power3.out' }, t);
      } else if (revealType === 1) {
        // Drop down + scale
        tl.fromTo(wordEl,
          { yPercent: -60, opacity: 0, filter: 'blur(15px)' },
          { yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.5, ease: 'back.out(1.5)' }, t);
      } else if (revealType === 2) {
        // Mask wipe right
        tl.fromTo(wordEl,
          { clipPath: 'inset(0 100% 0 0)', opacity: 1, scale: 1 },
          { clipPath: 'inset(0 0% 0 0)', duration: 0.55, ease: 'power3.inOut' }, t);
      } else {
        // Scale-pop + rotate
        tl.fromTo(wordEl,
          { scale: 0.5, opacity: 0, rotation: -3, filter: 'blur(20px)' },
          { scale: 1, opacity: 1, rotation: 0, filter: 'blur(0px)', duration: 0.6, ease: 'back.out(1.7)' }, t);
      }

      // Bar wipe in
      tl.fromTo(bar,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.45, ease: 'power3.inOut' }, t + 0.15);

      // Subtle continuous float during this chunk's hold
      tl.to(wordEl, {
        y: -6, duration: perChunk - 0.3, ease: 'sine.inOut'
      }, t + 0.3);

      // Exit (only if not the last chunk — last one stays)
      if (idx < chunks.length - 1) {
        tl.to(wordEl, {
          opacity: 0, scale: 0.95, filter: 'blur(8px)',
          duration: 0.25, ease: 'power3.in'
        }, t + perChunk - 0.25);
        tl.to(bar, {
          scaleX: 0, transformOrigin: 'right',
          duration: 0.3, ease: 'power3.in'
        }, t + perChunk - 0.3);
      }
    });

    // 3. Continuous breathing on the whole text wrap (always alive, never static)
    gsap.to(textWrap, {
      scale: 1.015, duration: 2.5, ease: 'sine.inOut',
      yoyo: true, repeat: -1
    });
    // 4. Slight parallax drift
    gsap.to(textWrap, {
      y: pos === 'top' ? '+=10' : (pos === 'bottom' ? '-=10' : '+=5'),
      duration: 4, ease: 'sine.inOut',
      yoyo: true, repeat: -1
    });

    return { timeline: tl };
  }
});


/* ============================================================
   TEMPLATE 35: Asset Reel Composer
   Sequences your motion graphic clips into a multi-scene reel
   with varied text styles per scene (cursive, bold, minimal, etc.)
   ============================================================ */
SwishlyTemplates.register({
  id: 'asset-reel',
  name: 'Asset Reel',
  category: 'social',
  tier: 'premium',
  duration: 12,
  defaults: {
    scenesJson: '[]',
    bg: '#000000',
    accent: '#ffffff'
  },
  schema: [
    { key: 'bg', label: 'Background', type: 'color' },
    { key: 'accent', label: 'Accent', type: 'color' }
  ],
  build: function (stage, p) {
    var H = SwishlyTemplates.helpers;
    H.clear(stage);
    var sz = H.stageSize(stage);
    var w = sz.w, h = sz.h;
    stage.style.background = p.bg || '#000';

    var scenes = [];
    try { scenes = JSON.parse(p.scenesJson || '[]'); } catch (e) {}
    if (!scenes.length) {
      var msg = H.el('div', { style: {
        position: 'absolute', inset: 0,
        display: 'grid', placeItems: 'center',
        color: '#fff', fontFamily: 'Inter, sans-serif',
        fontSize: (w * 0.04) + 'px', textAlign: 'center', padding: '10%'
      }, text: 'Type a prompt and hit Generate.' });
      stage.appendChild(msg);
      return { timeline: gsap.timeline() };
    }

    // 8 different text style presets — better fonts, more variety
    var TEXT_STYLES = [
      { // 0 — Anton condensed display (HUGE punchy)
        font: "'Anton', 'Bebas Neue', 'Inter', sans-serif", weight: 400,
        sizeFactor: 0.16, lineHeight: 0.95, letterSpacing: '0.02em',
        textTransform: 'uppercase', italic: false
      },
      { // 1 — Cormorant Garamond italic (elegant editorial)
        font: "'Cormorant Garamond', 'Playfair Display', Georgia, serif", weight: 400,
        sizeFactor: 0.13, lineHeight: 1.05, letterSpacing: '-0.01em',
        textTransform: 'none', italic: true
      },
      { // 2 — Inter Light (modern minimal)
        font: "'Inter', sans-serif", weight: 300,
        sizeFactor: 0.085, lineHeight: 1.3, letterSpacing: '0',
        textTransform: 'none', italic: false
      },
      { // 3 — JetBrains Mono (tech/code)
        font: "'JetBrains Mono', monospace", weight: 500,
        sizeFactor: 0.07, lineHeight: 1.2, letterSpacing: '0.06em',
        textTransform: 'uppercase', italic: false
      },
      { // 4 — Dancing Script (true cursive flowing)
        font: "'Dancing Script', cursive", weight: 700,
        sizeFactor: 0.16, lineHeight: 1.0, letterSpacing: '0',
        textTransform: 'none', italic: false
      },
      { // 5 — Caveat (handwritten casual)
        font: "'Caveat', cursive", weight: 700,
        sizeFactor: 0.14, lineHeight: 1.05, letterSpacing: '0.01em',
        textTransform: 'none', italic: false
      },
      { // 6 — Bebas Neue (poster style)
        font: "'Bebas Neue', 'Anton', sans-serif", weight: 400,
        sizeFactor: 0.14, lineHeight: 1.0, letterSpacing: '0.04em',
        textTransform: 'uppercase', italic: false
      },
      { // 7 — Playfair italic (luxury fashion)
        font: "'Playfair Display', serif", weight: 700,
        sizeFactor: 0.11, lineHeight: 1.05, letterSpacing: '-0.02em',
        textTransform: 'none', italic: true
      }
    ];

    // Build all scene elements upfront, hidden
    var sceneEls = [];
    scenes.forEach(function (sc, i) {
      var sceneRoot = H.el('div', { class: 'ar-scene ar-scene-' + i, style: {
        position: 'absolute', inset: 0,
        opacity: 0,
        zIndex: 1 + i,
        willChange: 'transform, opacity'
      }});

      // Video clip — apply green-screen filter via CSS for green-screen videos
      var isGreen = window.SwishlyChromaKey && SwishlyChromaKey.isGreenScreen(sc.videoUrl);
      var vid = document.createElement('video');
      vid.src = sc.videoUrl;
      vid.muted = true;
      vid.loop = true;
      vid.playsInline = true;
      vid.preload = 'auto';
      vid.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:1;background:#000;will-change:transform,opacity;';
      if (isGreen) {
        // Apply SVG chroma-key filter — strips green pixels in real-time
        SwishlyChromaKey.applyToVideo(vid);
      }
      sceneRoot.appendChild(vid);
      var ckHandle = null;

      // Vignette + bottom gradient (improves text legibility)
      sceneRoot.appendChild(H.el('div', { style: {
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.55) 100%)',
        zIndex: 2, pointerEvents: 'none'
      }}));
      // Force text into safe zones: bottom or center only (never top)
      var textPos = sc.textPos === 'top' ? 'center' : (sc.textPos || (i % 2 === 0 ? 'bottom' : 'center'));
      // Strong dark gradient under text area for legibility
      var gradTop, gradHeight;
      if (textPos === 'bottom') {
        gradTop = '50%'; gradHeight = '50%';
      } else { // center
        gradTop = '20%'; gradHeight = '60%';
      }
      sceneRoot.appendChild(H.el('div', { style: {
        position: 'absolute',
        left: 0, right: 0,
        top: gradTop, height: gradHeight,
        background: textPos === 'bottom'
          ? 'linear-gradient(0deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 50%, rgba(0,0,0,0) 100%)'
          : 'radial-gradient(ellipse at center, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 70%)',
        zIndex: 3, pointerEvents: 'none'
      }}));

      // Text style for this scene (rotates through presets)
      var styleIdx = i % TEXT_STYLES.length;
      // If user chose a specific style for this scene, use it
      if (typeof sc.styleIdx === 'number') styleIdx = sc.styleIdx % TEXT_STYLES.length;
      var ts = TEXT_STYLES[styleIdx];

      // Text overlay — center or bottom only (never top, never overlaps subject)
      var textPosFinal = textPos === 'bottom' ? 'bottom' : 'center';
      var textBox = H.el('div', { class: 'ar-text', style: {
        position: 'absolute',
        left: '6%', right: '6%',
        top: textPosFinal === 'center' ? '50%' : 'auto',
        bottom: textPosFinal === 'bottom' ? '8%' : 'auto',
        transform: textPosFinal === 'center' ? 'translateY(-50%)' : 'none',
        textAlign: 'center', color: '#fff',
        zIndex: 5, pointerEvents: 'none',
        willChange: 'transform, opacity, filter',
        padding: textPosFinal === 'center' ? '32px 24px' : '20px 24px',
        // Translucent dark backdrop directly behind text — guarantees legibility
        background: textPosFinal === 'center'
          ? 'linear-gradient(180deg, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.85) 100%)'
          : 'rgba(0,0,0,0.55)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        borderRadius: textPosFinal === 'center' ? '0' : '14px',
        margin: textPosFinal === 'bottom' ? '0 4%' : '0'
      }});

      // Optional eyebrow (mono)
      if (sc.eyebrow) {
        textBox.appendChild(H.el('div', { class: 'ar-eb', style: {
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: (w * 0.018) + 'px',
          fontWeight: 400,
          letterSpacing: '0.42em',
          textTransform: 'uppercase',
          opacity: 0.85,
          marginBottom: '20px',
          textShadow: '0 2px 12px rgba(0,0,0,0.85)'
        }, text: sc.eyebrow }));
      }

      // Title with the chosen style
      var titleEl = H.el('div', { class: 'ar-title', style: {
        fontFamily: ts.font,
        fontWeight: ts.weight,
        fontStyle: ts.italic ? 'italic' : 'normal',
        fontSize: (w * ts.sizeFactor) + 'px',
        lineHeight: ts.lineHeight,
        letterSpacing: ts.letterSpacing,
        textTransform: ts.textTransform,
        textShadow: '0 0 30px rgba(0,0,0,0.85), 0 4px 20px rgba(0,0,0,0.95), 0 0 60px rgba(0,0,0,0.4)',
        willChange: 'transform, opacity, filter'
      }, text: sc.title });
      textBox.appendChild(titleEl);

      // Subtle accent line (color rotates by scene)
      var accentColors = ['#ffffff', '#a78bfa', '#f472b6', '#22d3ee', '#fbbf24'];
      var accent = accentColors[i % accentColors.length];
      var bar = H.el('div', { class: 'ar-bar', style: {
        width: (w * 0.05) + 'px', height: '2px',
        background: accent,
        borderRadius: '4px',
        margin: '20px auto 0',
        transformOrigin: 'center',
        transform: 'scaleX(0)',
        opacity: 0.7,
        boxShadow: '0 0 12px ' + accent
      }});
      textBox.appendChild(bar);

      sceneRoot.appendChild(textBox);
      stage.appendChild(sceneRoot);
      sceneEls.push({ root: sceneRoot, vid: vid, title: titleEl, bar: bar, eb: textBox.querySelector('.ar-eb'), styleIdx: styleIdx, ckHandle: ckHandle });
    });

    // === MASTER TIMELINE ===
    var sceneDur = 3.0;
    var tl = gsap.timeline();

    sceneEls.forEach(function (se, i) {
      var t = i * sceneDur;

      // Start playing this scene's video at the scene start
      tl.add(function () {
        if (se.ckHandle) {
          se.ckHandle.start();
        } else {
          try { se.vid.play(); } catch (e) {}
        }
      }, t);

      // Scene fade in (with slight zoom for life)
      tl.fromTo(se.root,
        { opacity: 0, scale: 1.04 },
        { opacity: 1, scale: 1, duration: 0.45, ease: 'power2.out' }, t);

      // SFX: scene cut
      tl.add(function () {
        if (window.SwishlySound) SwishlySound.sfx(i === 0 ? 'chime' : 'whoosh');
      }, t);

      // Eyebrow drop-in
      if (se.eb) {
        tl.from(se.eb, {
          y: -14, opacity: 0, filter: 'blur(8px)',
          duration: 0.55, ease: 'power3.out'
        }, t + 0.2);
      }

      // Title reveal — distinct, visible animation per style index
      var styleIdx = se.styleIdx;
      if (styleIdx === 0) {
        // Anton: SLAM up + un-blur (BOLD entrance)
        tl.fromTo(se.title,
          { yPercent: 100, opacity: 0, filter: 'blur(24px)', scale: 1.15 },
          { yPercent: 0, opacity: 1, filter: 'blur(0px)', scale: 1, duration: 0.85, ease: 'expo.out' }, t + 0.3);
      } else if (styleIdx === 1) {
        // Cormorant italic: gentle fade with slight scale (elegant)
        tl.fromTo(se.title,
          { opacity: 0, scale: 1.1, filter: 'blur(18px)', y: -10 },
          { opacity: 1, scale: 1, filter: 'blur(0px)', y: 0, duration: 1.4, ease: 'power2.out' }, t + 0.3);
      } else if (styleIdx === 2) {
        // Inter Light: clean slide up
        tl.fromTo(se.title,
          { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.95, ease: 'power3.out' }, t + 0.3);
      } else if (styleIdx === 3) {
        // Mono: typewriter character-by-character
        var origText3 = se.title.textContent;
        se.title.textContent = '';
        var letters3 = [];
        origText3.split('').forEach(function (ch) {
          var s = document.createElement('span');
          s.textContent = ch === ' ' ? '\u00A0' : ch;
          s.style.cssText = 'display:inline-block;will-change:opacity;opacity:0';
          se.title.appendChild(s);
          letters3.push(s);
        });
        tl.to(letters3, {
          opacity: 1, duration: 0.04, stagger: 0.03, ease: 'none'
        }, t + 0.3);
      } else if (styleIdx === 4) {
        // Dancing Script: handwritten-style draw — words appear with cursive flow
        var origText4 = se.title.textContent;
        se.title.textContent = '';
        var words4 = origText4.split(/\s+/).map(function (wd) {
          var sp = document.createElement('span');
          sp.textContent = wd;
          sp.style.cssText = 'display:inline-block;margin:0 0.18em;will-change:transform,opacity;';
          se.title.appendChild(sp);
          return sp;
        });
        tl.fromTo(words4,
          { x: -30, opacity: 0, filter: 'blur(12px)', skewX: -10 },
          { x: 0, opacity: 1, filter: 'blur(0px)', skewX: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out' },
          t + 0.3);
      } else if (styleIdx === 5) {
        // Caveat: words rise per-word with wobble
        var origText5 = se.title.textContent;
        se.title.textContent = '';
        var words5 = origText5.split(/\s+/).map(function (wd) {
          var sp = document.createElement('span');
          sp.textContent = wd;
          sp.style.cssText = 'display:inline-block;margin:0 0.15em;will-change:transform,opacity;';
          se.title.appendChild(sp);
          return sp;
        });
        tl.fromTo(words5,
          { y: 30, opacity: 0, rotation: -2, scale: 0.9 },
          { y: 0, opacity: 1, rotation: 0, scale: 1, duration: 0.6, stagger: 0.08, ease: 'back.out(1.6)' },
          t + 0.3);
      } else if (styleIdx === 6) {
        // Bebas Neue: mask wipe right (poster reveal)
        tl.fromTo(se.title,
          { clipPath: 'inset(0 100% 0 0)', opacity: 1 },
          { clipPath: 'inset(0 0% 0 0)', duration: 0.9, ease: 'power3.inOut' }, t + 0.3);
      } else {
        // Playfair italic: drift in from side with slight rotation
        tl.fromTo(se.title,
          { x: -40, opacity: 0, filter: 'blur(14px)', rotation: -2 },
          { x: 0, opacity: 1, filter: 'blur(0px)', rotation: 0, duration: 1.0, ease: 'power3.out' }, t + 0.3);
      }

      // Bar wipe in
      tl.to(se.bar, { scaleX: 1, duration: 0.6, ease: 'power3.inOut' }, t + 0.7);

      // SFX impact on title arrival
      tl.add(function () {
        if (window.SwishlySound) SwishlySound.sfx('impact');
      }, t + 0.5);

      // Continuous title breath during the hold
      tl.to(se.title, {
        scale: 1.02, duration: sceneDur - 0.6, ease: 'sine.inOut'
      }, t + 0.5);

      // Scene exit (overlap with next)
      if (i < sceneEls.length - 1) {
        tl.to(se.root, {
          opacity: 0, scale: 0.97, filter: 'blur(6px)',
          duration: 0.5, ease: 'power3.in'
        }, t + sceneDur - 0.3);
        // Pause this video as it exits
        tl.add(function () {
          if (se.ckHandle) se.ckHandle.stop();
          else try { se.vid.pause(); } catch (e) {}
        }, t + sceneDur);
      } else {
        // Final scene success chime
        tl.add(function () {
          if (window.SwishlySound) SwishlySound.sfx('success');
        }, t + sceneDur - 0.5);
      }
    });

    return { timeline: tl };
  }
});
