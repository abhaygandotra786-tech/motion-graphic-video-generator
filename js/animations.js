/* ============================================================
   Swishly — Reusable text animations + scene transitions
   Pro patterns: typewriter, split letters, mask wipe, slot machine, etc.
   ============================================================ */
(function (global) {
  'use strict';

  // ============================================================
  // TEXT ANIMATIONS — pass an element + GSAP timeline, returns timeline
  // ============================================================

  // Typewriter: characters appear one-at-a-time
  function typewriter(el, opts) {
    opts = opts || {};
    var text = el.textContent;
    el.textContent = '';
    var chars = text.split('');
    var spans = chars.map(function (c) {
      var span = document.createElement('span');
      span.textContent = c === ' ' ? '\u00A0' : c;
      span.style.opacity = '0';
      el.appendChild(span);
      return span;
    });
    var dur = opts.duration || 0.04;
    var tl = gsap.timeline();
    tl.to(spans, {
      opacity: 1,
      duration: dur,
      stagger: dur,
      ease: 'none',
      onUpdate: opts.onChar
    });
    return tl;
  }

  // Split letters with custom animation per letter
  function splitLetters(el, opts) {
    opts = opts || {};
    var text = el.textContent;
    el.textContent = '';
    el.style.display = 'inline-block';
    var letters = [];
    text.split('').forEach(function (ch) {
      var span = document.createElement('span');
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      span.style.cssText = 'display:inline-block;will-change:transform,opacity,filter;';
      el.appendChild(span);
      letters.push(span);
    });
    var tl = gsap.timeline();
    var style = opts.style || 'rise';

    if (style === 'rise') {
      tl.from(letters, {
        yPercent: 100, opacity: 0, filter: 'blur(10px)',
        duration: 0.6, stagger: 0.03, ease: 'expo.out'
      });
    } else if (style === 'flip') {
      tl.from(letters, {
        rotateX: -90, opacity: 0, transformOrigin: '50% 100%',
        duration: 0.6, stagger: 0.04, ease: 'expo.out'
      });
    } else if (style === 'wave') {
      tl.from(letters, {
        y: 60, opacity: 0, scale: 0.6,
        duration: 0.6, stagger: 0.04, ease: 'back.out(2)'
      });
    } else if (style === 'shuffle') {
      letters.forEach(function (l) {
        var orig = l.textContent;
        gsap.to(l, {
          duration: 0.4, repeat: 4,
          onRepeat: function () { l.textContent = String.fromCharCode(65 + Math.floor(Math.random() * 26)); },
          onComplete: function () { l.textContent = orig; }
        });
      });
      tl.from(letters, { opacity: 0, duration: 0.3, stagger: 0.04 });
    } else if (style === 'rotate') {
      tl.from(letters, {
        rotation: -180, scale: 0, opacity: 0,
        duration: 0.7, stagger: 0.04, ease: 'back.out(1.5)'
      });
    }
    return tl;
  }

  // Mask wipe — text revealed by a moving rectangle
  function maskWipe(el, opts) {
    opts = opts || {};
    var direction = opts.direction || 'left'; // left, right, up, down
    var clipFrom, clipTo;
    if (direction === 'left')  { clipFrom = 'inset(0 100% 0 0)';   clipTo = 'inset(0 0% 0 0)'; }
    if (direction === 'right') { clipFrom = 'inset(0 0 0 100%)';   clipTo = 'inset(0 0 0 0%)'; }
    if (direction === 'up')    { clipFrom = 'inset(100% 0 0 0)';   clipTo = 'inset(0% 0 0 0)'; }
    if (direction === 'down')  { clipFrom = 'inset(0 0 100% 0)';   clipTo = 'inset(0 0 0% 0)'; }
    var tl = gsap.timeline();
    tl.fromTo(el, { clipPath: clipFrom }, {
      clipPath: clipTo, duration: opts.duration || 0.8, ease: 'expo.out'
    });
    return tl;
  }

  // Slot machine — characters scroll vertically to final
  function slotMachine(el, opts) {
    opts = opts || {};
    var text = el.textContent;
    el.textContent = '';
    var dur = opts.duration || 0.8;
    var letters = [];
    text.split('').forEach(function (ch) {
      var slot = document.createElement('span');
      slot.style.cssText = 'display:inline-block;overflow:hidden;height:1em;line-height:1em;vertical-align:bottom;';
      var inner = document.createElement('span');
      inner.style.cssText = 'display:block;will-change:transform;';
      // Stack: random char, random char, random char, final
      var stack = [];
      for (var i = 0; i < 4; i++) {
        var d = document.createElement('span');
        d.style.display = 'block';
        d.textContent = i === 3 ? (ch === ' ' ? '\u00A0' : ch) : String.fromCharCode(65 + Math.floor(Math.random() * 26));
        inner.appendChild(d);
        stack.push(d);
      }
      slot.appendChild(inner);
      el.appendChild(slot);
      letters.push(inner);
    });
    var tl = gsap.timeline();
    tl.from(letters, {
      y: '0em',
      duration: 0,
      onStart: function () { letters.forEach(function (l) { l.style.transform = 'translateY(0)'; }); }
    });
    tl.to(letters, {
      y: '-3em',
      duration: dur,
      stagger: 0.05,
      ease: 'power3.out'
    });
    return tl;
  }

  // ============================================================
  // SCENE TRANSITIONS — between scenes in a sequence
  // ============================================================

  // Slide transition (left/right/up/down)
  function slideTransition(outEl, inEl, opts) {
    opts = opts || {};
    var direction = opts.direction || 'left';
    var dur = opts.duration || 0.8;
    var w = outEl.clientWidth || 1080;
    var h = outEl.clientHeight || 1920;
    var dx = 0, dy = 0;
    if (direction === 'left') dx = -w;
    if (direction === 'right') dx = w;
    if (direction === 'up') dy = -h;
    if (direction === 'down') dy = h;
    var tl = gsap.timeline();
    tl.to(outEl, { x: dx, y: dy, duration: dur, ease: 'expo.inOut' }, 0);
    tl.fromTo(inEl,
      { x: -dx, y: -dy, opacity: 1 },
      { x: 0, y: 0, duration: dur, ease: 'expo.inOut' }, 0);
    return tl;
  }

  // Wipe transition (a colored rectangle sweeps across)
  function wipeTransition(outEl, inEl, opts) {
    opts = opts || {};
    var color = opts.color || '#ffffff';
    var dur = opts.duration || 0.7;
    var wipe = document.createElement('div');
    wipe.style.cssText = 'position:absolute;inset:0;background:' + color + ';transform:translateX(-100%);will-change:transform;z-index:99;';
    var parent = outEl.parentNode;
    parent.appendChild(wipe);
    var tl = gsap.timeline({
      onComplete: function () { wipe.remove(); }
    });
    tl.to(wipe, { x: 0, duration: dur / 2, ease: 'expo.in' });
    tl.add(function () {
      gsap.set(outEl, { opacity: 0 });
      gsap.set(inEl, { opacity: 1 });
    });
    tl.to(wipe, { x: '100%', duration: dur / 2, ease: 'expo.out' });
    return tl;
  }

  // Glitch cut — quick RGB-split jitter cut
  function glitchTransition(outEl, inEl, opts) {
    opts = opts || {};
    var dur = opts.duration || 0.3;
    var tl = gsap.timeline();
    for (var i = 0; i < 4; i++) {
      tl.to(outEl, {
        x: (Math.random() - 0.5) * 30,
        filter: 'hue-rotate(' + (Math.random() * 60) + 'deg) contrast(1.5)',
        duration: dur / 8,
        ease: 'none'
      });
    }
    tl.set(outEl, { opacity: 0, x: 0, filter: 'none' });
    tl.set(inEl, { opacity: 1 });
    tl.from(inEl, { x: -10, opacity: 0, duration: 0.15 });
    return tl;
  }

  // Zoom transition (out scales out, in scales from large)
  function zoomTransition(outEl, inEl, opts) {
    opts = opts || {};
    var dur = opts.duration || 0.7;
    var tl = gsap.timeline();
    tl.to(outEl, { scale: 1.5, opacity: 0, duration: dur, ease: 'power3.in' }, 0);
    tl.fromTo(inEl,
      { scale: 0.6, opacity: 0 },
      { scale: 1, opacity: 1, duration: dur, ease: 'power3.out' }, 0.1);
    return tl;
  }

  global.SwishlyAnim = {
    text: {
      typewriter: typewriter,
      splitLetters: splitLetters,
      maskWipe: maskWipe,
      slotMachine: slotMachine
    },
    transition: {
      slide: slideTransition,
      wipe: wipeTransition,
      glitch: glitchTransition,
      zoom: zoomTransition
    }
  };
})(window);
