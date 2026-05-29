/* ============================================================
   Swishly — AI helper (offline heuristic mock)
   Maps natural language prompts to template + property edits.
   In production this would call an LLM endpoint with the schema.
   ============================================================ */
(function (global) {
  'use strict';

  // Keyword routing for picking templates from a prompt
  var ROUTES = [
    { id: 'countdown',     kws: ['countdown', 'timer', 'starts in', 'launch in'] },
    { id: 'logo-reveal',   kws: ['logo', 'reveal', 'brand'] },
    { id: 'bar-chart',     kws: ['chart', 'graph', 'bar', 'data', 'growth', 'stats'] },
    { id: 'ios-notif',     kws: ['notification', 'notif', 'pop up', 'alert', 'iphone'] },
    { id: 'lower-third',   kws: ['lower third', 'name tag', 'caption', 'speaker'] },
    { id: 'glitch-hook',   kws: ['glitch', 'cyber', 'cyberpunk', 'neon', 'hook', 'stop scroll'] },
    { id: 'particle-burst',kws: ['particle', 'burst', 'explosion', 'boom', 'fireworks'] },
    { id: 'money-counter', kws: ['money', 'revenue', 'sales', '$', 'counter', 'count up'] },
    { id: 'phone-messages',kws: ['message', 'imessage', 'chat', 'sms', 'phone messages'] },
    { id: 'audio-viz',     kws: ['audio', 'music', 'visualizer', 'song', 'track', 'spotify'] },
    { id: 'apple-reveal',  kws: ['apple', 'introducing', 'launch', 'announcement', 'product'] },
    { id: 'liquid-gradient', kws: ['liquid', 'gradient', 'ambient', 'calm', 'blur', 'aurora'] },
    { id: 'split-letters', kws: ['letters', 'split', 'per letter', 'flip', 'shuffle'] },
    { id: 'cube-3d',       kws: ['cube', '3d', 'rotate', 'spin', 'isometric'] },
    { id: 'typewriter',    kws: ['typewriter', 'terminal', 'typing', 'console', 'cli', 'code typing'] },
    { id: 'pricing-card',  kws: ['pricing', 'plan', 'price', 'subscription', 'tier'] },
    { id: 'confetti-celebrate', kws: ['confetti', 'celebrate', 'congrats', 'congratulations', 'milestone', 'subscribers'] },
    { id: 'quote-card',    kws: ['quote', 'testimonial', 'said', 'philosophy'] },
    { id: 'phone-battery', kws: ['battery', 'charge', 'charging', 'phone charge', '0%', '100%', 'milestone', 'persist', 'achieve', 'consistent effort', 'motivational reel', 'motivational video', 'percent'] },
    { id: 'stats-grid',    kws: ['stats', 'numbers', 'kpi', 'metrics', 'dashboard'] },
    { id: 'mesh-reel',     kws: ['mesh', 'reel', 'reels', 'instagram', 'tiktok', 'ig', 'gradient bg'] },
    { id: 'yt-title',      kws: ['youtube', 'yt', 'thumbnail', 'title card', 'video intro', 'channel'] },
    { id: 'kinetic-type',  kws: ['kinetic', 'typography', 'words', 'text animation'] }
  ];

  function pickTemplate(prompt) {
    var p = (prompt || '').toLowerCase();
    var best = null, bestScore = 0;
    ROUTES.forEach(function (r) {
      var score = 0;
      r.kws.forEach(function (k) { if (p.indexOf(k) !== -1) score += k.length; });
      if (score > bestScore) { bestScore = score; best = r.id; }
    });
    return best || 'kinetic-type';
  }

  // Try to extract quoted strings as title text
  function extractText(prompt) {
    var m = (prompt || '').match(/["“”']([^"“”']{2,80})["“”']/);
    return m ? m[1] : null;
  }

  // Color keyword routing
  var COLOR_WORDS = {
    pink: '#f472b6', magenta: '#ec4899', red: '#ef4444', orange: '#f97316',
    yellow: '#facc15', green: '#34d399', cyan: '#22d3ee', blue: '#60a5fa',
    purple: '#a78bfa', violet: '#7c3aed', white: '#ffffff', black: '#0a0a0f',
    gold: '#fbbf24', neon: '#00f0ff', lime: '#a3e635'
  };
  function findColors(prompt) {
    var p = (prompt || '').toLowerCase();
    var found = [];
    Object.keys(COLOR_WORDS).forEach(function (k) {
      if (p.indexOf(k) !== -1) found.push(COLOR_WORDS[k]);
    });
    return found;
  }

  function buildFromPrompt(prompt) {
    var id = pickTemplate(prompt);
    var tpl = SwishlyTemplates.byId(id);
    var props = Object.assign({}, tpl.defaults);
    var quoted = extractText(prompt);
    if (quoted) {
      // Apply quoted text to the most prominent text field
      var firstTextKey = (tpl.schema.find(function (s) { return s.type === 'text'; }) || {}).key;
      if (firstTextKey) props[firstTextKey] = quoted;
    }
    var colors = findColors(prompt);
    if (colors.length) {
      var colorKeys = tpl.schema.filter(function (s) { return s.type === 'color'; }).map(function (s) { return s.key; });
      colorKeys.forEach(function (k, i) {
        if (colors[i]) props[k] = colors[i];
      });
    }

    // ----- Special extractor: phone battery milestones + final messages -----
    if (id === 'phone-battery') {
      // Match patterns like:  10% - Start   |   25% – "Learn"   |   50%: Practice
      var mRe = /(\d{1,3})\s*%\s*[–\-:]\s*["']?([A-Za-z][A-Za-z\s]{0,18})["']?/g;
      var matches = [], m;
      while ((m = mRe.exec(prompt)) !== null) {
        matches.push({ pct: parseInt(m[1], 10), word: m[2].trim() });
        if (matches.length >= 5) break;
      }
      ['m1', 'm2', 'm3', 'm4', 'm5'].forEach(function (key, i) {
        if (matches[i]) {
          props[key + 'Pct']  = matches[i].pct;
          props[key + 'Word'] = matches[i].word;
        }
      });

      // Final messages — capture quoted lines with at least 4 words.
      var qRe = /["“”]([^"“”]{12,180})["“”]/g;
      var quotes = [], qm;
      while ((qm = qRe.exec(prompt)) !== null) quotes.push(qm[1].trim());
      if (quotes[0]) props.final1 = quotes[0];
      if (quotes[1]) props.final2 = quotes[1];
      if (quotes[2]) props.final3 = quotes[2];
    }

    return { templateId: id, props: props };
  }

  // Edit existing project from natural language
  function editFromPrompt(project, prompt) {
    var tpl = SwishlyTemplates.byId(project.templateId);
    var rawPrompt = prompt || '';
    var p = rawPrompt.toLowerCase();
    var changes = {};
    var notes = [];

    // ----- Color changes -----
    var colorKeys = tpl.schema.filter(function (s) { return s.type === 'color'; }).map(function (s) { return s.key; });
    Object.keys(COLOR_WORDS).forEach(function (cw) {
      if (p.indexOf(cw) !== -1) {
        var target = colorKeys[0];
        if (p.indexOf('background') !== -1 || /\bbg\b/.test(p)) {
          target = colorKeys.find(function (k) { return /bg|background/i.test(k); }) || target;
        } else if (p.indexOf('accent') !== -1) {
          target = colorKeys.find(function (k) { return /accent/i.test(k); }) || target;
        } else if (p.indexOf('text') !== -1 || p.indexOf('title') !== -1) {
          target = colorKeys.find(function (k) { return /color|text|line/i.test(k); }) || target;
        }
        if (target) {
          changes[target] = COLOR_WORDS[cw];
          notes.push('Set ' + target + ' to ' + cw + '.');
        }
      }
    });

    // ----- Speed -----
    if (/faster|speed up|quicker/i.test(rawPrompt) && tpl.schema.find(function (s) { return s.key === 'speed'; })) {
      changes.speed = Math.min(2, (project.props.speed || 1) + 0.4);
      notes.push('Sped it up.');
    }
    if (/slower|slow down/i.test(rawPrompt) && tpl.schema.find(function (s) { return s.key === 'speed'; })) {
      changes.speed = Math.max(0.5, (project.props.speed || 1) - 0.4);
      notes.push('Slowed it down.');
    }

    // ----- Smart text-field updates -----
    // Pattern A: "change <field> to <value>"  /  "set <field> to <value>"  /  "<field> = <value>"
    // <field> can be a schema label (case-insensitive) or schema key.
    var textKeys = tpl.schema.filter(function (s) {
      return s.type === 'text' || s.type === 'textarea';
    });
    var pairRe = /(?:change|set|update|make|edit|replace)\s+([a-z0-9 ]{1,30})(?:\s+to|\s+with|\s*=|\s*:)\s+["“]?([^"”\n]{1,180})["”]?/gi;
    var pairMatch;
    while ((pairMatch = pairRe.exec(rawPrompt)) !== null) {
      var fieldRaw = pairMatch[1].trim().toLowerCase();
      var newVal = pairMatch[2].trim().replace(/[.,;]+$/, '');
      // Strip filler words from the field reference
      fieldRaw = fieldRaw.replace(/^(the|a|an)\s+/, '');
      var hit = textKeys.find(function (s) {
        var lbl = (s.label || '').toLowerCase();
        var key = (s.key || '').toLowerCase();
        return lbl === fieldRaw || key === fieldRaw ||
               lbl.indexOf(fieldRaw) !== -1 || key.indexOf(fieldRaw) !== -1 ||
               fieldRaw.indexOf(lbl) !== -1 || fieldRaw.indexOf(key) !== -1;
      });
      if (hit) {
        changes[hit.key] = newVal;
        notes.push('Updated ' + (hit.label || hit.key) + ' to "' + newVal + '".');
      }
    }

    // Pattern B: any quoted text → first text field if no other change found
    if (Object.keys(changes).filter(function (k) { return textKeys.find(function (s) { return s.key === k; }); }).length === 0) {
      var quoted = extractText(rawPrompt);
      if (quoted && textKeys[0]) {
        changes[textKeys[0].key] = quoted;
        notes.push('Updated ' + (textKeys[0].label || textKeys[0].key) + ' to "' + quoted + '".');
      }
    }

    // ----- Range / number updates: "set m1 % to 15" / "blur 1.4" -----
    var numKeys = tpl.schema.filter(function (s) { return s.type === 'number' || s.type === 'range'; });
    numKeys.forEach(function (s) {
      var lbl = (s.label || '').toLowerCase();
      var key = (s.key || '').toLowerCase();
      var re = new RegExp('(' + lbl.replace(/[^a-z0-9]/g, '.?') + '|\\b' + key + '\\b)\\s*(?:to|=|:)?\\s*([0-9]+(?:\\.[0-9]+)?)', 'i');
      var mm = rawPrompt.match(re);
      if (mm) {
        changes[s.key] = parseFloat(mm[2]);
        notes.push('Set ' + s.label + ' to ' + mm[2] + '.');
      }
    });

    // ----- Switch template entirely -----
    var newId = pickTemplate(rawPrompt);
    if (newId !== project.templateId && /(switch|change to|use|make it a|turn into)/i.test(rawPrompt)) {
      return { switchTemplateId: newId, notes: ['Switching to ' + SwishlyTemplates.byId(newId).name + '.'] };
    }

    // ----- Auto-generator specific: regenerate / try again -----
    if (project.templateId === 'auto-generate') {
      if (/regenerate|try again|another|different|new variation|surprise/i.test(rawPrompt)) {
        changes.seed = ((project.props.seed || 1) % 20) + 1;
        notes.push('Generated a new variation.');
      }
      // If they typed a fresh prompt sentence (no field references), treat it as the new prompt
      if (rawPrompt.length > 30 && !/change|set|update|make.*color|switch/i.test(rawPrompt)) {
        changes.prompt = rawPrompt;
        notes.push('Updated the prompt and regenerated.');
      }
    }

    if (Object.keys(changes).length === 0 && notes.length === 0) {
      notes.push("I couldn't parse that. Try: 'change line 1 to NEW TEXT', 'make accent green', or 'set m1 word to Begin'.");
    }
    return { changes: changes, notes: notes };
  }

  global.SwishlyAI = {
    buildFromPrompt: buildFromPrompt,
    editFromPrompt: editFromPrompt,
    pickTemplate: pickTemplate
  };
})(window);
