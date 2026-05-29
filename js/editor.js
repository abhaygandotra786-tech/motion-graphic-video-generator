/* ============================================================
   Swishly — Editor controller
   ============================================================ */
(function (global) {
  'use strict';

  var SIZES = {
    portrait:  { w: 1080, h: 1920, label: '1080 × 1920' },
    landscape: { w: 1920, h: 1080, label: '1920 × 1080' },
    square:    { w: 1080, h: 1080, label: '1080 × 1080' }
  };

  var state = {
    project: null,
    timeline: null,
    isPlaying: false,
    sizeKey: 'portrait',
    transparent: false,
    recording: null
  };

  // ------- DOM refs (cached on init) -------
  var dom = {};

  function init() {
    dom.stage     = document.getElementById('canvas-stage');
    dom.wrap      = document.getElementById('canvas-wrap');
    dom.bgGrid    = document.getElementById('canvas-bg');
    dom.scrubber  = document.getElementById('scrubber');
    dom.timeCur   = document.getElementById('time-current');
    dom.timeTot   = document.getElementById('time-total');
    dom.btnPlay   = document.getElementById('btn-play');
    dom.btnRestart= document.getElementById('btn-restart');
    dom.btnSave   = document.getElementById('btn-save');
    dom.btnRecord = document.getElementById('btn-record');
    dom.btnExport = document.getElementById('btn-export');
    dom.btnBack   = document.getElementById('btn-back');
    dom.projName  = document.getElementById('project-name');
    dom.sizeSeg   = document.getElementById('size-seg');
    dom.transparent = document.getElementById('transparent-bg');
    dom.scenes    = document.getElementById('scenes-list');
    dom.layers    = document.getElementById('layers-list');
    dom.chat      = document.getElementById('chat');
    dom.chatText  = document.getElementById('chat-text');
    dom.chatSend  = document.getElementById('btn-chat-send');
    dom.tabs      = document.querySelectorAll('.tab');
    dom.panes     = document.querySelectorAll('.tab-pane');
    dom.props     = document.getElementById('props');

    initBrandKit();

    // Tabs
    dom.tabs.forEach(function (t) {
      t.addEventListener('click', function () {
        dom.tabs.forEach(function (x) { x.classList.remove('active'); });
        dom.panes.forEach(function (x) { x.classList.remove('active'); });
        t.classList.add('active');
        document.querySelector('[data-pane="' + t.dataset.tab + '"]').classList.add('active');
      });
    });

    // Size segment
    dom.sizeSeg.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        dom.sizeSeg.querySelectorAll('button').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
        state.sizeKey = b.dataset.size;
        var s = SIZES[state.sizeKey];
        dom.stage.style.width = s.w + 'px';
        dom.stage.style.height = s.h + 'px';
        requestAnimationFrame(function () {
          applySize();
          rebuild();
        });
      });
    });

    dom.transparent.addEventListener('change', function () {
      state.transparent = dom.transparent.checked;
      dom.bgGrid.classList.toggle('show', state.transparent);
      if (state.transparent) {
        dom.stage.style.background = 'transparent';
      } else if (state.project) {
        dom.stage.style.background = state.project.props.bg || '#0c0c14';
      }
    });

    dom.btnPlay.addEventListener('click', function () {
      // Auto-enable sound on first play (browser requires user gesture)
      if (window.SwishlySound && !SwishlySound.isEnabled()) {
        SwishlySound.enable();
        SwishlySound.startMusic('cinematic');
        var btnSound = document.getElementById('btn-sound');
        if (btnSound) {
          btnSound.textContent = '🔊';
          btnSound.title = 'Sound on — click to mute';
        }
      }
      togglePlay();
    });
    dom.btnRestart.addEventListener('click', function () {
      if (window.SwishlySound && !SwishlySound.isEnabled()) {
        SwishlySound.enable();
        SwishlySound.startMusic('cinematic');
        var btnSound = document.getElementById('btn-sound');
        if (btnSound) { btnSound.textContent = '🔊'; }
      }
      if (state.timeline) { state.timeline.restart(); state.isPlaying = true; updatePlayBtn(); }
    });
    dom.scrubber.addEventListener('input', function () {
      if (!state.timeline) return;
      var t = (parseFloat(dom.scrubber.value) / 1000) * state.timeline.duration();
      state.timeline.pause(t);
      state.isPlaying = false;
      updatePlayBtn();
    });

    dom.projName.addEventListener('blur', function () {
      if (state.project) state.project.name = dom.projName.value || 'Untitled';
    });

    dom.btnSave.addEventListener('click', saveProject);
    dom.btnBack.addEventListener('click', function () {
      if (state.timeline) state.timeline.kill();
      if (window.SwishlySound) SwishlySound.stopMusic();
      global.SwishlyApp.go('home');
    });

    // Sound toggle
    var btnSound = document.getElementById('btn-sound');
    if (btnSound && window.SwishlySound) {
      btnSound.addEventListener('click', function () {
        if (SwishlySound.isEnabled()) {
          SwishlySound.disable();
          btnSound.textContent = '🔇';
          btnSound.title = 'Sound off — click to enable';
        } else {
          SwishlySound.enable();
          SwishlySound.startMusic('cinematic');
          btnSound.textContent = '🔊';
          btnSound.title = 'Sound on — click to mute';
          toast('Sound enabled · cinematic mood', 'success');
        }
      });
    }

    dom.btnRecord.addEventListener('click', toggleRecord);
    dom.btnExport.addEventListener('click', openExport);

    // Chat
    dom.chatSend.addEventListener('click', sendChat);
    dom.chatText.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); }
    });

    // Export modal
    document.getElementById('export-close').addEventListener('click', closeExport);
    document.getElementById('export-modal').addEventListener('click', function (e) {
      if (e.target.id === 'export-modal') closeExport();
    });
    document.querySelectorAll('.export-card').forEach(function (c) {
      c.addEventListener('click', function () {
        if (c.disabled) return;
        runExport(c.dataset.export);
      });
    });
    document.querySelectorAll('#quality-seg button').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('#quality-seg button').forEach(function (x) { x.classList.remove('active'); });
        b.classList.add('active');
      });
    });

    window.addEventListener('resize', function () {
      if (document.querySelector('.view-editor.active')) applySize();
    });
  }

  // ------- Sizing -------
  function applySize() {
    var s = SIZES[state.sizeKey];
    dom.stage.style.width = s.w + 'px';
    dom.stage.style.height = s.h + 'px';
    var wrapRect = dom.wrap.getBoundingClientRect();
    var pad = 32;
    var sx = (wrapRect.width - pad) / s.w;
    var sy = (wrapRect.height - pad) / s.h;
    var scale = Math.min(sx, sy);
    if (!isFinite(scale) || scale <= 0) scale = 0.4;
    // Stage is absolutely positioned with top/left:50%; combine translate
    // and scale so the stage doesn't claim 1080×1920 of layout space.
    dom.stage.style.transform = 'translate(-50%, -50%) scale(' + scale + ')';
  }

  // ------- Open / build a project -------
  function openProject(project) {
    state.project = project;
    dom.projName.value = project.name || 'Untitled animation';

    // size seg
    state.sizeKey = project.size || 'portrait';
    dom.sizeSeg.querySelectorAll('button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.size === state.sizeKey);
    });
    state.transparent = !!project.transparent;
    dom.transparent.checked = state.transparent;
    dom.bgGrid.classList.toggle('show', state.transparent);

    // Force the stage to its native pixel size BEFORE first build so templates
    // get a real clientWidth even if the editor view hasn't fully laid out yet.
    var s = SIZES[state.sizeKey];
    dom.stage.style.width = s.w + 'px';
    dom.stage.style.height = s.h + 'px';

    renderScenesList();
    renderProps();
    renderChat();
    // Two RAFs so layout has fully settled before applySize + rebuild
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        applySize();
        rebuild();
      });
    });
  }

  function rebuild() {
    if (!state.project) return;
    if (state.timeline) state.timeline.kill();
    // Dispose previous Three.js scene if any (saves GPU memory)
    if (dom.stage._threeDispose) {
      try { dom.stage._threeDispose(); } catch (e) {}
      dom.stage._threeDispose = null;
    }
    var tpl = SwishlyTemplates.byId(state.project.templateId);
    if (!tpl) return;

    // Make sure the stage has its native pixel dimensions before any template
    // build() reads stage.clientWidth/clientHeight. We force a synchronous
    // layout flush by reading offsetWidth.
    var s = SIZES[state.sizeKey];
    dom.stage.style.width = s.w + 'px';
    dom.stage.style.height = s.h + 'px';
    // touch offsetWidth to flush layout BEFORE build() runs
    /* eslint-disable no-unused-expressions */
    dom.stage.offsetWidth;
    /* eslint-enable no-unused-expressions */

    // Hard guarantee: if for any reason clientWidth still reports 0
    // (because the stage is in a hidden ancestor), shadow the getter so
    // any template that reads it gets the configured pixel size.
    var origDescW = Object.getOwnPropertyDescriptor(Element.prototype, 'clientWidth');
    var origDescH = Object.getOwnPropertyDescriptor(Element.prototype, 'clientHeight');
    if (dom.stage.clientWidth === 0) {
      Object.defineProperty(dom.stage, 'clientWidth', { configurable: true, get: function () { return s.w; }});
      Object.defineProperty(dom.stage, 'clientHeight', { configurable: true, get: function () { return s.h; }});
    }

    var built;
    var diag = { stageW: dom.stage.clientWidth, stageH: dom.stage.clientHeight, children: 0, error: null };
    try {
      built = tpl.build(dom.stage, state.project.props);
      diag.children = dom.stage.children.length;
    } catch (err) {
      diag.error = err && err.message ? err.message : String(err);
      console.error('[Swishly build error]', tpl.id, err);
    }

    // Restore native getters
    try { delete dom.stage.clientWidth; } catch (e) {}
    try { delete dom.stage.clientHeight; } catch (e) {}

    // If render produced no children OR an error, show a diagnostic overlay
    // right on the stage instead of leaving it blank.
    if (!built || diag.error) {
      var msg = document.createElement('div');
      msg.style.cssText = 'position:absolute;inset:24px;display:flex;flex-direction:column;justify-content:center;align-items:center;color:#fff;font-family:JetBrains Mono,monospace;font-size:32px;text-align:center;padding:40px;background:#1a1a24;border:2px dashed #f87171;border-radius:12px;line-height:1.5;gap:14px;';
      msg.innerHTML =
        '<div style="font-size:48px;font-weight:800;color:#f87171">RENDER FAILED</div>' +
        '<div style="font-size:24px;color:#fbbf24">Template: ' + tpl.id + '</div>' +
        '<div style="font-size:22px">Stage size: ' + diag.stageW + ' × ' + diag.stageH + '</div>' +
        '<div style="font-size:22px">Children rendered: ' + diag.children + '</div>' +
        (diag.error ? '<div style="font-size:20px;color:#fca5a5;max-width:80%;word-break:break-word">' + diag.error + '</div>' : '');
      dom.stage.appendChild(msg);
      // create an empty timeline so the rest of the editor doesn't crash
      built = { timeline: gsap.timeline() };
    }

    state.timeline = built.timeline;
    if (state.transparent) dom.stage.style.background = 'transparent';

    // scrubber binding
    state.timeline.eventCallback('onUpdate', function () {
      var p = state.timeline.progress();
      dom.scrubber.value = String(Math.round(p * 1000));
      dom.timeCur.textContent = state.timeline.time().toFixed(2) + 's';
    });
    state.timeline.eventCallback('onComplete', function () {
      state.isPlaying = false;
      updatePlayBtn();
    });
    dom.timeTot.textContent = state.timeline.duration().toFixed(2) + 's';
    state.timeline.play();
    state.isPlaying = true;
    updatePlayBtn();

    renderLayersList();
  }

  function togglePlay() {
    if (!state.timeline) return;
    if (state.isPlaying) {
      state.timeline.pause();
    } else {
      if (state.timeline.progress() >= 1) state.timeline.restart();
      else state.timeline.play();
    }
    state.isPlaying = !state.isPlaying;
    updatePlayBtn();
  }
  function updatePlayBtn() {
    dom.btnPlay.innerHTML = state.isPlaying
      ? '<svg viewBox="0 0 24 24" width="14"><path d="M6 5h4v14H6zM14 5h4v14h-4z" fill="currentColor"/></svg>'
      : '<svg viewBox="0 0 24 24" width="14"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
  }

  // ------- Scenes / Layers panels -------
  function renderScenesList() {
    var H = SwishlyTemplates.helpers;
    H.clear(dom.scenes);
    var scenes = state.project.scenes || [{ name: 'Main', duration: SwishlyTemplates.byId(state.project.templateId).duration }];
    scenes.forEach(function (s, i) {
      var row = H.el('div', { class: 'scene-row' + (i === 0 ? ' active' : '') });
      row.appendChild(H.el('div', { class: 'scene-num', text: String(i + 1) }));
      row.appendChild(H.el('div', { class: 'scene-name', text: s.name }));
      row.appendChild(H.el('div', { class: 'scene-dur', text: s.duration.toFixed(1) + 's' }));
      dom.scenes.appendChild(row);
    });
  }

  function renderLayersList() {
    var H = SwishlyTemplates.helpers;
    H.clear(dom.layers);
    // approximate: count direct children of the stage as layers
    var els = dom.stage.children;
    if (!els.length) {
      dom.layers.appendChild(H.el('div', {
        style: { fontSize: '12px', color: 'var(--ink-3)', padding: '8px' },
        text: 'No layers yet.'
      }));
      return;
    }
    Array.from(els).slice(0, 8).forEach(function (e, i) {
      var row = H.el('div', { class: 'layer-row' });
      row.appendChild(H.el('span', {
        style: { fontFamily: "'JetBrains Mono', monospace", fontSize: '10.5px', color: 'var(--ink-3)', width: '20px' },
        text: String(i + 1).padStart(2, '0')
      }));
      var label = e.tagName.toLowerCase();
      if (e.className && typeof e.className === 'string') {
        var cls = e.className.split(' ')[0];
        if (cls) label = cls;
      }
      row.appendChild(H.el('span', { class: 'scene-name', text: label }));
      dom.layers.appendChild(row);
    });
  }

  // ------- Properties panel (auto-rendered from schema) -------
  function renderProps() {
    var H = SwishlyTemplates.helpers;
    H.clear(dom.props);
    if (!state.project) return;
    var tpl = SwishlyTemplates.byId(state.project.templateId);

    var group = H.el('div', { class: 'prop-group' });
    group.appendChild(H.el('div', { class: 'prop-group-title', text: tpl.name + ' · Properties' }));

    tpl.schema.forEach(function (field) {
      var row = H.el('div', { class: 'prop-row' });
      row.appendChild(H.el('label', { class: 'prop-label', text: field.label }));
      var value = state.project.props[field.key];
      var input;
      if (field.type === 'color') {
        input = H.el('input', { type: 'color', class: 'prop-input', value: value || '#000000' });
        input.addEventListener('input', function () { setProp(field.key, input.value); });
      } else if (field.type === 'number') {
        input = H.el('input', { type: 'number', class: 'prop-input', value: value });
        if (field.min !== undefined) input.min = field.min;
        if (field.max !== undefined) input.max = field.max;
        input.addEventListener('change', function () { setProp(field.key, parseFloat(input.value) || 0); });
      } else if (field.type === 'range') {
        var wrap = H.el('div', { class: 'range-wrap' });
        input = H.el('input', { type: 'range', value: value });
        if (field.min !== undefined) input.min = field.min;
        if (field.max !== undefined) input.max = field.max;
        if (field.step !== undefined) input.step = field.step;
        var val = H.el('span', { class: 'range-value', text: String(value) });
        input.addEventListener('input', function () {
          val.textContent = input.value;
          setProp(field.key, parseFloat(input.value));
        });
        wrap.appendChild(input);
        wrap.appendChild(val);
        row.appendChild(wrap);
        group.appendChild(row);
        return;
      } else if (field.type === 'select') {
        input = H.el('select', { class: 'prop-input' });
        field.options.forEach(function (o) {
          var opt = H.el('option', { value: o.value, text: o.label });
          if (String(o.value) === String(value)) opt.selected = true;
          input.appendChild(opt);
        });
        input.addEventListener('change', function () {
          var v = input.value;
          if (!isNaN(parseFloat(v))) v = parseFloat(v);
          setProp(field.key, v);
        });
      } else if (field.type === 'font') {
        input = H.el('select', { class: 'prop-input' });
        (SwishlyTemplates.fonts || []).forEach(function (o) {
          var opt = H.el('option', { value: o.value, text: o.label });
          if (o.value === value) opt.selected = true;
          input.appendChild(opt);
        });
        input.addEventListener('change', function () { setProp(field.key, input.value); });
      } else if (field.type === 'textarea') {
        input = H.el('textarea', { class: 'prop-input', rows: '3' });
        input.value = value || '';
        input.style.resize = 'vertical';
        input.style.minHeight = '60px';
        input.addEventListener('change', function () { setProp(field.key, input.value); });
      } else {
        // text
        input = H.el('input', { type: 'text', class: 'prop-input', value: value || '' });
        input.addEventListener('change', function () { setProp(field.key, input.value); });
      }
      row.appendChild(input);
      group.appendChild(row);
    });
    dom.props.appendChild(group);

    // Palette presets
    var pgroup = H.el('div', { class: 'prop-group' });
    pgroup.appendChild(H.el('div', { class: 'prop-group-title', text: 'Color palette presets' }));
    var palette = H.el('div', { class: 'palette' });
    Object.keys(SwishlyTemplates.palettes).forEach(function (name) {
      var pal = SwishlyTemplates.palettes[name];
      var sw = H.el('button', {
        title: name,
        style: {
          background: 'linear-gradient(135deg,' + pal[1] + ',' + pal[2] + ',' + pal[3] + ')'
        }
      });
      sw.addEventListener('click', function () { applyPalette(name); });
      palette.appendChild(sw);
    });
    pgroup.appendChild(palette);
    dom.props.appendChild(pgroup);
  }

  function setProp(key, val) {
    state.project.props[key] = val;
    rebuild();
  }
  function applyPalette(name) {
    var pal = SwishlyTemplates.palettes[name];
    var tpl = SwishlyTemplates.byId(state.project.templateId);
    var colorKeys = tpl.schema.filter(function (s) { return s.type === 'color'; }).map(function (s) { return s.key; });
    colorKeys.forEach(function (k, i) {
      // map: bg → 0, accents → 1..n
      if (/bg|background/i.test(k)) state.project.props[k] = pal[0];
      else state.project.props[k] = pal[(i % (pal.length - 1)) + 1];
    });
    renderProps();
    rebuild();
    toast('Palette: ' + name);
  }

  // ------- Chat -------
  function renderChat() {
    var H = SwishlyTemplates.helpers;
    H.clear(dom.chat);
    var greeting = H.el('div', { class: 'msg ai' });
    greeting.innerHTML = "I'm your AI motion designer. Tell me what to change and I'll edit the animation. Try: <em>'make the title pink'</em>, <em>'speed up'</em>, or <em>'change line 1 to \"BLACK FRIDAY\"'</em>.";
    dom.chat.appendChild(greeting);
    (state.project.chat || []).forEach(function (m) {
      var msg = H.el('div', { class: 'msg ' + m.role, text: m.text });
      dom.chat.appendChild(msg);
    });
    dom.chat.scrollTop = dom.chat.scrollHeight;
  }

  function sendChat() {
    var text = dom.chatText.value.trim();
    if (!text) return;
    var H = SwishlyTemplates.helpers;
    state.project.chat = state.project.chat || [];
    state.project.chat.push({ role: 'user', text: text });
    var userMsg = H.el('div', { class: 'msg user', text: text });
    dom.chat.appendChild(userMsg);
    dom.chatText.value = '';

    // thinking
    var thinking = H.el('div', { class: 'msg thinking' });
    thinking.appendChild(H.el('span'));
    thinking.appendChild(H.el('span'));
    thinking.appendChild(H.el('span'));
    dom.chat.appendChild(thinking);
    dom.chat.scrollTop = dom.chat.scrollHeight;

    // Use Gemini LLM for real natural language understanding
    SwishlyLLM.edit(state.project, text).then(function (result) {
      thinking.remove();
      if (result.switchTemplateId) {
        state.project.templateId = result.switchTemplateId;
        state.project.props = Object.assign({}, SwishlyTemplates.byId(result.switchTemplateId).defaults);
        renderProps();
      } else if (result.changes && Object.keys(result.changes).length > 0) {
        Object.assign(state.project.props, result.changes);
        renderProps();
      }
      var note = (result.notes || []).join(' ');
      var aiMsg = H.el('div', { class: 'msg ai', text: note || 'Done.' });
      dom.chat.appendChild(aiMsg);
      state.project.chat.push({ role: 'ai', text: note });
      dom.chat.scrollTop = dom.chat.scrollHeight;
      rebuild();
    }).catch(function (err) {
      thinking.remove();
      // Fallback to local heuristic
      var result = SwishlyAI.editFromPrompt(state.project, text);
      if (result.changes) {
        Object.assign(state.project.props, result.changes);
        renderProps();
      }
      var note = (result.notes || []).join(' ') + ' (offline mode)';
      var aiMsg = H.el('div', { class: 'msg ai', text: note });
      dom.chat.appendChild(aiMsg);
      state.project.chat.push({ role: 'ai', text: note });
      dom.chat.scrollTop = dom.chat.scrollHeight;
      rebuild();
    });
  }

  // ------- Save -------
  function saveProject() {
    if (!state.project) return;
    state.project.size = state.sizeKey;
    state.project.transparent = state.transparent;
    state.project.name = dom.projName.value || 'Untitled animation';
    SwishlyStorage.save(state.project);
    toast('Project saved', 'success');
  }

  // ------- Record (MediaRecorder on canvas via captureStream of stage) -------
  function toggleRecord() {
    if (state.recording) { stopRecord(); return; }
    startRecord();
  }
  function startRecord() {
    // Render stage to a canvas via html2canvas-like approach is heavy.
    // Instead: use captureStream on a hidden canvas that mirrors the stage at intervals.
    var s = SIZES[state.sizeKey];
    var cv = document.createElement('canvas');
    cv.width = s.w; cv.height = s.h;
    var ctx2d = cv.getContext('2d');
    var stream;
    try { stream = cv.captureStream(60); }
    catch (e) { toast('Recording not supported in this browser', 'error'); return; }

    var mr;
    var mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9'
              : MediaRecorder.isTypeSupported('video/webm;codecs=vp8') ? 'video/webm;codecs=vp8'
              : 'video/webm';
    try { mr = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8_000_000 }); }
    catch (e) { toast('Recording failed to start', 'error'); return; }

    var chunks = [];
    mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    mr.onstop = function () {
      var blob = new Blob(chunks, { type: 'video/webm' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = (state.project.name || 'animation').replace(/[^a-z0-9]/gi, '-').toLowerCase() + '.webm';
      a.click();
      URL.revokeObjectURL(url);
      toast('WebM downloaded', 'success');
    };

    // Restart timeline for a clean recording
    if (state.timeline) state.timeline.restart();
    mr.start();
    var startTime = performance.now();
    var dur = state.timeline ? state.timeline.duration() * 1000 : 5000;

    function frame() {
      drawStageToCanvas(ctx2d, cv.width, cv.height);
      var elapsed = performance.now() - startTime;
      if (state.recording && elapsed < dur + 200) {
        requestAnimationFrame(frame);
      } else {
        stopRecord();
      }
    }
    state.recording = { mr: mr, frame: frame };
    dom.btnRecord.innerHTML = '<span class="rec-pulse"></span>Stop';
    requestAnimationFrame(frame);
  }
  function stopRecord() {
    if (!state.recording) return;
    try { state.recording.mr.stop(); } catch (e) {}
    state.recording = null;
    dom.btnRecord.innerHTML = '● Record';
  }

  // Rasterize the live stage to a canvas using SVG foreignObject
  function drawStageToCanvas(ctx2d, w, h) {
    // Snapshot the stage HTML into an SVG foreignObject and draw it
    var stage = dom.stage;
    var data =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '">' +
      '<foreignObject width="100%" height="100%">' +
      '<div xmlns="http://www.w3.org/1999/xhtml" style="width:' + w + 'px;height:' + h + 'px;">' +
      stage.outerHTML.replace(/transform:\s*scale\([^\)]+\)/, '') +
      '</div></foreignObject></svg>';
    var blob = new Blob([data], { type: 'image/svg+xml;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var img = new Image();
    img.onload = function () {
      ctx2d.fillStyle = '#000';
      ctx2d.fillRect(0, 0, w, h);
      try { ctx2d.drawImage(img, 0, 0, w, h); } catch (e) {}
      URL.revokeObjectURL(url);
    };
    img.src = url;
  }

  // ------- Export modal -------
  function openExport() { document.getElementById('export-modal').classList.add('active'); }
  function closeExport() { document.getElementById('export-modal').classList.remove('active'); }

  function runExport(kind) {
    closeExport();
    if (kind === 'webm') { startRecord(); return; }
    if (kind === 'png') { exportPNG(); return; }
    if (kind === 'html') { exportHTML(); return; }
  }

  function exportPNG() {
    var s = SIZES[state.sizeKey];
    var cv = document.createElement('canvas');
    cv.width = s.w; cv.height = s.h;
    var ctx2d = cv.getContext('2d');
    drawStageToCanvas(ctx2d, s.w, s.h);
    setTimeout(function () {
      cv.toBlob(function (blob) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = (state.project.name || 'animation').replace(/[^a-z0-9]/gi, '-').toLowerCase() + '.png';
        a.click();
        toast('PNG snapshot downloaded', 'success');
      });
    }, 200);
  }

  function exportHTML() {
    if (!state.project) return;
    var s = SIZES[state.sizeKey];
    var tplId = state.project.templateId;
    var props = state.project.props;
    // We embed the template registry + GSAP CDN into a self-contained file.
    // To keep file size sane, we ship the same templates.js by inlining it via fetch.
    fetch('js/templates.js').then(function (r) { return r.text(); }).then(function (tplJS) {
      var html =
'<!DOCTYPE html><html><head><meta charset="UTF-8"><title>' + (state.project.name || 'Animation') + '</title>' +
'<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700;800;900&family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@400;700&display=swap" rel="stylesheet">' +
'<style>html,body{margin:0;background:#000;height:100%;display:flex;align-items:center;justify-content:center;overflow:hidden;font-family:Inter,sans-serif}' +
'.stage{position:relative;width:' + s.w + 'px;height:' + s.h + 'px;background:#0c0c14;overflow:hidden;transform-origin:center;box-shadow:0 30px 100px rgba(0,0,0,.6)}' +
'</style></head><body>' +
'<div class="stage" id="stage"></div>' +
'<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"><\/script>' +
'<script>' + tplJS + '<\/script>' +
'<script>(function(){' +
'var stage=document.getElementById("stage");' +
'function fit(){var sx=innerWidth/' + s.w + ',sy=innerHeight/' + s.h + ';var k=Math.min(sx,sy)*0.95;stage.style.transform="scale("+k+")"}' +
'addEventListener("resize",fit);fit();' +
'function play(){var built=SwishlyTemplates.byId(' + JSON.stringify(tplId) + ').build(stage,' + JSON.stringify(props) + ');' +
'built.timeline.eventCallback("onComplete",function(){setTimeout(play,800)})}' +
'play();' +
'})();<\/script></body></html>';
      var blob = new Blob([html], { type: 'text/html' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = (state.project.name || 'animation').replace(/[^a-z0-9]/gi, '-').toLowerCase() + '.html';
      a.click();
      toast('HTML exported', 'success');
    });
  }

  // ------- Brand Kit -------
  function initBrandKit() {
    var brand = SwishlyBrand.get();

    var $name = document.getElementById('bk-name');
    var $logo = document.getElementById('bk-logo');
    var $logoInput = document.getElementById('bk-logo-input');
    var $logoImg = document.getElementById('bk-logo-img');
    var $logoEmpty = document.getElementById('bk-logo-empty');
    var $font = document.getElementById('bk-font');
    var $apply = document.getElementById('bk-apply');
    var colorInputs = ['bk-c1', 'bk-c2', 'bk-c3', 'bk-c4'].map(function (id) {
      return document.getElementById(id);
    });
    var colorWraps = ['bk-c1-wrap', 'bk-c2-wrap', 'bk-c3-wrap', 'bk-c4-wrap'].map(function (id) {
      return document.getElementById(id);
    });

    if (!$name) return; // brand pane not in DOM (resilient)

    // Hydrate from saved
    $name.value = brand.name || '';
    $font.value = brand.font || "'Inter', sans-serif";
    if (brand.logo) {
      $logoImg.src = brand.logo;
      $logoImg.style.display = 'block';
      $logoEmpty.style.display = 'none';
    }
    colorInputs.forEach(function (inp, i) {
      inp.value = brand.colors[i] || '#a78bfa';
      colorWraps[i].style.background = inp.value;
    });

    function persist() {
      SwishlyBrand.save({
        name: $name.value,
        logo: $logoImg.src && $logoImg.style.display !== 'none' ? $logoImg.src : null,
        colors: colorInputs.map(function (i) { return i.value; }),
        font: $font.value
      });
    }
    $name.addEventListener('input', persist);
    $font.addEventListener('change', persist);
    colorInputs.forEach(function (inp, i) {
      inp.addEventListener('input', function () {
        colorWraps[i].style.background = inp.value;
        persist();
      });
    });
    $logoInput.addEventListener('change', function () {
      var f = $logoInput.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        $logoImg.src = r.result;
        $logoImg.style.display = 'block';
        $logoEmpty.style.display = 'none';
        persist();
      };
      r.readAsDataURL(f);
    });

    $apply.addEventListener('click', function () {
      if (!state.project) return;
      SwishlyBrand.applyTo(state.project);
      renderProps();
      rebuild();
      toast('Brand applied', 'success');
    });
  }

  // ------- Toast -------
  function toast(text, kind) {
    var stack = document.getElementById('toast-stack');
    var t = document.createElement('div');
    t.className = 'toast' + (kind ? ' ' + kind : '');
    t.textContent = text;
    stack.appendChild(t);
    setTimeout(function () { t.style.opacity = '0'; }, 2400);
    setTimeout(function () { t.remove(); }, 2900);
  }

  global.SwishlyEditor = {
    init: init,
    open: openProject,
    rebuild: rebuild,
    toast: toast
  };
})(window);
