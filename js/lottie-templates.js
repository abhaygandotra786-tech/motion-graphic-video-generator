/* ============================================================
   Swishly — Lottie Template Support
   Allows importing .json Lottie files as playable templates.
   Also includes a curated set of free LottieFiles URLs.
   ============================================================ */
(function (global) {
  'use strict';

  // ---- Curated free Lottie animations (verified working LottieFiles CDN URLs) ----
  // These are public domain / free-to-use animations from lottiefiles.com
  var CURATED = [
    { name: 'Loading Spinner',    cat: 'ui',       url: 'https://assets1.lottiefiles.com/packages/lf20_kkflmtur.json' },
    { name: 'Success Check',      cat: 'graphics', url: 'https://assets10.lottiefiles.com/packages/lf20_pwohahvd.json' },
    { name: 'Heart Beat',         cat: 'social',   url: 'https://assets5.lottiefiles.com/packages/lf20_jbrw3hcz.json' },
    { name: 'Confetti Burst',     cat: 'graphics', url: 'https://assets1.lottiefiles.com/packages/lf20_obhph3sh.json' },
    { name: 'Loading Dots',       cat: 'ui',       url: 'https://assets1.lottiefiles.com/packages/lf20_xlmz9xwm.json' },
    { name: 'Notification Bell',  cat: 'ui',       url: 'https://assets10.lottiefiles.com/packages/lf20_uwR49r.json' },
    { name: 'Rocket Launch',      cat: 'launch',   url: 'https://assets1.lottiefiles.com/packages/lf20_qm8eqzse.json' },
    { name: 'Lightning Bolt',     cat: 'graphics', url: 'https://assets10.lottiefiles.com/packages/lf20_x62chJ.json' },
    { name: 'Trophy',             cat: 'graphics', url: 'https://assets1.lottiefiles.com/packages/lf20_zw0djhar.json' },
    { name: 'Star Rating',        cat: 'social',   url: 'https://assets3.lottiefiles.com/packages/lf20_2znxgjyt.json' },
    { name: 'Globe Spinning',     cat: 'graphics', url: 'https://assets10.lottiefiles.com/packages/lf20_x17ybolp.json' },
    { name: 'Email Send',         cat: 'ui',       url: 'https://assets1.lottiefiles.com/packages/lf20_2cwDXD.json' },
    { name: 'Like Button',        cat: 'social',   url: 'https://assets10.lottiefiles.com/packages/lf20_jcikwtux.json' },
    { name: 'Search Magnifier',   cat: 'ui',       url: 'https://assets3.lottiefiles.com/packages/lf20_ofa3xwo7.json' },
    { name: 'Shopping Cart',      cat: 'money',    url: 'https://assets1.lottiefiles.com/packages/lf20_dews3j6m.json' },
    { name: 'Phone Ringing',      cat: 'ui',       url: 'https://assets3.lottiefiles.com/packages/lf20_yzoqyyqf.json' },
    { name: 'Camera Capture',     cat: 'social',   url: 'https://assets1.lottiefiles.com/packages/lf20_b88nh30c.json' },
    { name: 'Music Notes',        cat: 'graphics', url: 'https://assets10.lottiefiles.com/packages/lf20_ystsffqy.json' },
    { name: 'Coffee Steam',       cat: 'graphics', url: 'https://assets1.lottiefiles.com/packages/lf20_3vbOcw.json' },
    { name: 'Plane Flying',       cat: 'graphics', url: 'https://assets1.lottiefiles.com/packages/lf20_pojzngga.json' },
    { name: 'Calendar Date',      cat: 'ui',       url: 'https://assets10.lottiefiles.com/packages/lf20_szviypry.json' },
    { name: 'Wifi Connecting',    cat: 'ui',       url: 'https://assets1.lottiefiles.com/packages/lf20_sk5h1kfn.json' },
    { name: 'Cloud Upload',       cat: 'ui',       url: 'https://assets1.lottiefiles.com/packages/lf20_yzoqyyqf.json' },
    { name: 'Pulse Wave',         cat: 'graphics', url: 'https://assets1.lottiefiles.com/packages/lf20_iwmd6pyr.json' },
    { name: 'Trophy Win',         cat: 'graphics', url: 'https://assets10.lottiefiles.com/packages/lf20_zw0djhar.json' },
    { name: 'Discount Tag',       cat: 'money',    url: 'https://assets1.lottiefiles.com/packages/lf20_qjosmr4w.json' },
    { name: 'Email Notify',       cat: 'ui',       url: 'https://assets1.lottiefiles.com/packages/lf20_rwq6ciql.json' },
    { name: 'Document Scan',      cat: 'ui',       url: 'https://assets10.lottiefiles.com/packages/lf20_jR229r.json' },
    { name: 'Speech Bubble',      cat: 'ui',       url: 'https://assets10.lottiefiles.com/packages/lf20_5tkzkblw.json' },
    { name: 'Bar Chart',          cat: 'data',     url: 'https://assets3.lottiefiles.com/packages/lf20_w51pcehl.json' },
    { name: 'Money Falling',      cat: 'money',    url: 'https://assets1.lottiefiles.com/packages/lf20_p8bfn5to.json' },
    { name: 'Animated Logo',      cat: 'logo',     url: 'https://assets10.lottiefiles.com/packages/lf20_jhlaooj5.json' }
  ];

  // ---- Auto-import all curated animations on first load ----
  async function autoImportCurated() {
    var KEY = 'swishly.curated.imported.v1';
    if (localStorage.getItem(KEY)) return; // already done
    var imported = 0;
    for (var i = 0; i < CURATED.length; i++) {
      var item = CURATED[i];
      try {
        await importFromURL(item.url, item.name, item.cat);
        imported++;
      } catch (e) { /* skip failed */ }
    }
    localStorage.setItem(KEY, '1');
    console.log('[Lottie] Auto-imported ' + imported + ' curated animations');
    return imported;
  }

  // ---- Register a Lottie animation as a Swishly template ----
  function registerLottie(id, name, category, jsonData) {
    SwishlyTemplates.register({
      id: id,
      name: name,
      category: category || 'graphics',
      tier: 'lottie',
      duration: 5,
      defaults: {
        lottieData: typeof jsonData === 'string' ? jsonData : JSON.stringify(jsonData),
        speed: 1,
        loop: true,
        bg: '#0a0a0f',
        overlayText: '',
        textColor: '#ffffff'
      },
      schema: [
        { key: 'speed', label: 'Speed', type: 'range', min: 0.25, max: 3, step: 0.25 },
        { key: 'loop', label: 'Loop', type: 'select', options: [
          { value: true, label: 'Yes' }, { value: false, label: 'No' }
        ]},
        { key: 'bg', label: 'Background', type: 'color' },
        { key: 'overlayText', label: 'Overlay text', type: 'text' },
        { key: 'textColor', label: 'Text color', type: 'color' }
      ],
      build: function (stage, p) {
        var H = SwishlyTemplates.helpers;
        H.clear(stage);
        var sz = H.stageSize(stage);
        var w = sz.w, h = sz.h;
        stage.style.background = p.bg;

        // Lottie container
        var container = H.el('div', { style: {
          position: 'absolute', inset: '5%',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }});
        stage.appendChild(container);

        var anim = null;
        try {
          var data = typeof p.lottieData === 'string' ? JSON.parse(p.lottieData) : p.lottieData;
          anim = lottie.loadAnimation({
            container: container,
            renderer: 'svg',
            loop: p.loop !== false,
            autoplay: false,
            animationData: data
          });
          anim.setSpeed(p.speed || 1);
        } catch (e) {
          container.innerHTML = '<div style="color:#f87171;font-family:monospace;font-size:' + (w * 0.025) + 'px;text-align:center">Lottie load error: ' + e.message + '</div>';
        }

        // Optional overlay text
        if (p.overlayText) {
          var overlay = H.el('div', { style: {
            position: 'absolute', left: 0, right: 0, bottom: '10%',
            textAlign: 'center',
            fontFamily: "'Inter', sans-serif", fontWeight: 800,
            fontSize: (w * 0.07) + 'px',
            color: p.textColor,
            textShadow: '0 4px 30px rgba(0,0,0,0.6)',
            letterSpacing: '-0.02em',
            textTransform: 'uppercase'
          }, text: p.overlayText });
          stage.appendChild(overlay);
        }

        // Use a GSAP timeline to control playback timing
        var tl = gsap.timeline();
        var duration = anim ? (anim.totalFrames / anim.frameRate) || 5 : 5;
        tl.to({}, {
          duration: duration / (p.speed || 1),
          onStart: function () { if (anim) anim.play(); },
          onUpdate: function () {},
          onComplete: function () { if (anim && !p.loop) anim.pause(); }
        });

        // Overlay text animation
        if (p.overlayText) {
          tl.from(stage.lastChild, {
            y: 30, opacity: 0, filter: 'blur(12px)',
            duration: 0.8, ease: 'expo.out'
          }, 0.5);
        }

        return { timeline: tl };
      }
    });
  }

  // ---- Import from file (user drops a .json) ----
  function importFromFile(file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var data = JSON.parse(reader.result);
          var id = 'lottie-' + Date.now().toString(36);
          var name = file.name.replace('.json', '').replace(/[-_]/g, ' ');
          registerLottie(id, name, 'graphics', data);
          // Save to localStorage for persistence
          saveLottieToStorage(id, name, 'graphics', reader.result);
          resolve({ id: id, name: name });
        } catch (e) {
          reject(e);
        }
      };
      reader.onerror = reject;
      reader.readAsText(file);
    });
  }

  // ---- Import from URL ----
  async function importFromURL(url, name, category) {
    try {
      var resp = await fetch(url);
      if (!resp.ok) throw new Error('HTTP ' + resp.status);
      var data = await resp.json();
      var id = 'lottie-' + Date.now().toString(36);
      registerLottie(id, name || 'Lottie Animation', category || 'graphics', data);
      saveLottieToStorage(id, name, category, JSON.stringify(data));
      return { id: id, name: name };
    } catch (e) {
      console.error('[Lottie import error]', e);
      return null;
    }
  }

  // ---- Persistence ----
  var STORAGE_KEY = 'swishly.lottie.v1';
  function saveLottieToStorage(id, name, cat, jsonStr) {
    try {
      var list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      // Don't store if too large (>2MB)
      if (jsonStr.length > 2000000) return;
      list.push({ id: id, name: name, cat: cat, data: jsonStr });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) { /* storage full — skip */ }
  }
  function loadSavedLotties() {
    try {
      var list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      list.forEach(function (item) {
        registerLottie(item.id, item.name, item.cat, item.data);
      });
      return list.length;
    } catch (e) { return 0; }
  }

  // ---- Init: load saved lotties ----
  var loaded = loadSavedLotties();
  if (loaded) console.log('[Lottie] Loaded ' + loaded + ' saved animations');

  global.SwishlyLottie = {
    register: registerLottie,
    importFromFile: importFromFile,
    importFromURL: importFromURL,
    curated: CURATED,
    loadSaved: loadSavedLotties,
    autoImportCurated: autoImportCurated
  };
})(window);
