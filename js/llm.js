/* ============================================================
   Swishly — LLM Integration with caching, Groq fallback, queue
   Powers generation and chat edits.
   ============================================================ */
(function (global) {
  'use strict';

  // ---- API config ----
  var GEMINI_KEY = 'AIzaSyCFDC5fgeEISt8wPDHy3vlCzQBoUxuWh8E';
  var GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + GEMINI_KEY;

  // Optional Groq key (user can set in localStorage as 'swishly.groq.key')
  function getGroqKey() {
    return localStorage.getItem('swishly.groq.key') || '';
  }

  // ---- Cache (sessionStorage so it persists per-tab) ----
  var CACHE_PREFIX = 'swishly.llm.cache.';
  function cacheKey(prompt, kind) {
    return CACHE_PREFIX + kind + '.' + hash(prompt);
  }
  function hash(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) {
      h = ((h << 5) - h) + s.charCodeAt(i);
      h |= 0;
    }
    return Math.abs(h).toString(36);
  }
  function cacheGet(prompt, kind) {
    try { return sessionStorage.getItem(cacheKey(prompt, kind)); }
    catch (e) { return null; }
  }
  function cacheSet(prompt, kind, value) {
    try { sessionStorage.setItem(cacheKey(prompt, kind), value); }
    catch (e) { /* full — ignore */ }
  }

  // ---- Request queue (prevents rate-limit hits) ----
  var queue = [];
  var processing = false;
  var lastCallTime = 0;
  var MIN_CALL_GAP_MS = 4500; // ~13 calls/min, safe under Gemini's 15/min limit

  function enqueue(fn) {
    return new Promise(function (resolve) {
      queue.push({ fn: fn, resolve: resolve });
      processQueue();
    });
  }
  async function processQueue() {
    if (processing) return;
    processing = true;
    while (queue.length) {
      var since = Date.now() - lastCallTime;
      if (since < MIN_CALL_GAP_MS) {
        await new Promise(function (r) { setTimeout(r, MIN_CALL_GAP_MS - since); });
      }
      var job = queue.shift();
      try {
        var result = await job.fn();
        lastCallTime = Date.now();
        job.resolve(result);
      } catch (e) {
        job.resolve(null);
      }
    }
    processing = false;
  }

  // ---- System prompt for generation ----
  var GEN_SYSTEM = [
    'You are a SENIOR motion graphics animator at a top agency. You create VISUALLY RICH animations — NOT just text on backgrounds.',
    '',
    'CRITICAL RULES:',
    '- You MUST create visual elements: shapes, icons (SVG), mockups, progress bars, charts, device frames, illustrations, geometric patterns.',
    '- Text alone is NOT motion graphics. Every animation MUST have at least 3-4 visual/graphic elements beyond text.',
    '- Use SVG for icons and illustrations (inline SVG elements).',
    '- Create device mockups (phones, laptops) with CSS when the prompt mentions them.',
    '- Use animated progress bars, circular gauges, counters for data/progress concepts.',
    '- Add particle effects, floating shapes, animated lines, glowing orbs as ambient decoration.',
    '- Layer elements: background layer (gradient/mesh) -> mid layer (shapes/particles) -> foreground (main content + text).',
    '',
    'TECHNICAL FORMAT:',
    '- The function receives (stage, gsap, w, h) where stage is a div, gsap is GSAP, w/h are pixel dimensions.',
    '- Create elements with document.createElement or innerHTML for SVG.',
    '- Style everything inline. Size relative to w and h.',
    '- Use gsap.timeline() for sequencing. Return { timeline: tl }.',
    '- Duration: 10-18 seconds.',
    '- Use professional easings: expo.out, back.out(1.7), elastic.out(1,0.5), power3.inOut.',
    '- Add box-shadow for glows, filter:blur for depth, gradients for richness.',
    '',
    'OUTPUT: ONLY the raw JavaScript function body. No markdown, no code fences, no comments, no explanation.',
    'The code must work with new Function("stage","gsap","w","h", code).'
  ].join('\n');

  // ---- Edit system prompt ----
  function makeEditSystem(tpl, currentProps) {
    if (tpl.id === 'ai-code' && currentProps.code) {
      return [
        'You are an AI motion graphics editor. The user has an animation defined by this GSAP code:',
        '---',
        currentProps.code,
        '---',
        'The user wants to make a change. Modify the code to implement their request.',
        'Output ONLY the complete modified function body.',
        'No markdown, no code fences, no explanation.',
        'The function receives (stage, gsap, w, h).'
      ].join('\n');
    }
    var schemaDesc = tpl.schema.map(function (s) {
      return '  "' + s.key + '": ' + s.type + ' — ' + s.label + ' (current: ' + JSON.stringify(currentProps[s.key]) + ')';
    }).join('\n');
    return [
      'You are an AI motion graphics editor. The user has an animation with these editable properties:',
      schemaDesc,
      '',
      'The user will ask you to change something in natural language.',
      'Output ONLY a JSON object with the keys you want to change and their new values.',
      'Example: if user says "make the title pink", output: {"color1": "#f472b6"}',
      'Example: if user says "change line 1 to HELLO", output: {"line1": "HELLO"}',
      'If the user asks something you cannot map to a property, output: {"_note": "explanation"}',
      'Output ONLY valid JSON, no markdown.'
    ].join('\n');
  }

  // ---- Call Gemini (returns parsed object or null) ----
  async function callGeminiRaw(systemPrompt, userMessage, isCode) {
    var body = {
      contents: [{ role: 'user', parts: [{ text: systemPrompt + '\n\nUser:\n' + userMessage }]}],
      generationConfig: { temperature: 0.8, maxOutputTokens: 8000 }
    };
    var resp = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!resp.ok) {
      var err = await resp.text();
      throw new Error('Gemini ' + resp.status + ': ' + err.slice(0, 100));
    }
    var data = await resp.json();
    var text = data.candidates && data.candidates[0] && data.candidates[0].content &&
               data.candidates[0].content.parts && data.candidates[0].content.parts[0].text;
    if (!text) return null;
    text = text.replace(/```javascript\s*/gi, '').replace(/```js\s*/gi, '')
               .replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    return isCode ? text : JSON.parse(text);
  }

  // ---- Call Groq (fallback when Gemini rate-limited) ----
  async function callGroqRaw(systemPrompt, userMessage, isCode) {
    var key = getGroqKey();
    if (!key) return null;
    var body = {
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage }
      ],
      temperature: 0.8,
      max_tokens: 4000
    };
    var resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + key,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });
    if (!resp.ok) throw new Error('Groq ' + resp.status);
    var data = await resp.json();
    var text = data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (!text) return null;
    text = text.replace(/```javascript\s*/gi, '').replace(/```js\s*/gi, '')
               .replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    return isCode ? text : JSON.parse(text);
  }

  // ---- Generate (cached + queued + Groq fallback) ----
  async function generate(prompt) {
    // Check cache first
    var cached = cacheGet(prompt, 'gen');
    if (cached) {
      console.log('[LLM] Cache hit for generate');
      return { code: cached };
    }

    // Try Gemini (queued)
    var result = await enqueue(function () { return callGeminiRaw(GEN_SYSTEM, prompt, true); });
    if (result) {
      cacheSet(prompt, 'gen', result);
      return { code: result };
    }

    // Try Groq fallback
    if (getGroqKey()) {
      try {
        var groqResult = await callGroqRaw(GEN_SYSTEM, prompt, true);
        if (groqResult) {
          cacheSet(prompt, 'gen', groqResult);
          return { code: groqResult };
        }
      } catch (e) { console.warn('[LLM] Groq failed', e.message); }
    }

    return null;
  }

  // ---- Edit ----
  async function edit(project, userMessage) {
    var tpl = SwishlyTemplates.byId(project.templateId);
    if (!tpl) return { changes: {}, notes: ['Template not found.'] };

    var systemPrompt = makeEditSystem(tpl, project.props);
    var isCode = tpl.id === 'ai-code';

    // Cache key includes template id + current state digest
    var cacheInput = userMessage + '|' + tpl.id + '|' + hash(JSON.stringify(project.props));
    var cached = cacheGet(cacheInput, 'edit');
    if (cached) {
      try {
        var parsed = isCode ? cached : JSON.parse(cached);
        if (isCode) return { changes: { code: parsed }, notes: ['Updated (cached).'] };
        return parseEditResult(parsed, tpl);
      } catch (e) {}
    }

    // Try Gemini
    var result = await enqueue(function () { return callGeminiRaw(systemPrompt, userMessage, isCode); });

    // Try Groq fallback
    if (!result && getGroqKey()) {
      try {
        result = await callGroqRaw(systemPrompt, userMessage, isCode);
      } catch (e) {}
    }

    if (!result) {
      // Local heuristic fallback
      return SwishlyAI.editFromPrompt(project, userMessage);
    }

    cacheSet(cacheInput, 'edit', isCode ? result : JSON.stringify(result));

    if (isCode) {
      return { changes: { code: result }, notes: ['Updated the animation code.'] };
    }
    return parseEditResult(result, tpl);
  }

  function parseEditResult(result, tpl) {
    if (result._note) return { changes: {}, notes: [result._note] };
    var changes = {}, notes = [];
    Object.keys(result).forEach(function (k) {
      if (k === '_note') return;
      var field = tpl.schema.find(function (s) { return s.key === k; });
      if (field) {
        changes[k] = result[k];
        notes.push('Set ' + (field.label || k) + ' to ' + JSON.stringify(result[k]).slice(0, 40));
      }
    });
    if (Object.keys(changes).length === 0) {
      notes = ['Could not map your request to any editable property.'];
    }
    return { changes: changes, notes: notes };
  }

  // ---- Status / health ----
  function status() {
    return {
      gemini: !!GEMINI_KEY,
      groq: !!getGroqKey(),
      queueLength: queue.length,
      lastCall: lastCallTime
    };
  }

  function setGroqKey(key) {
    if (key) localStorage.setItem('swishly.groq.key', key);
    else localStorage.removeItem('swishly.groq.key');
  }

  global.SwishlyLLM = {
    generate: generate,
    edit: edit,
    status: status,
    setGroqKey: setGroqKey,
    clearCache: function () {
      Object.keys(sessionStorage).forEach(function (k) {
        if (k.indexOf(CACHE_PREFIX) === 0) sessionStorage.removeItem(k);
      });
    }
  };
})(window);
