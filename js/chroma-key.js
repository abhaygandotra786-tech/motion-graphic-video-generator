/* ============================================================
   Swishly — Green Screen Removal via SVG Filter
   Uses SVG feColorMatrix to map green pixels to transparent.
   Works on any video, no canvas, no CORS issues, GPU-accelerated.
   ============================================================ */
(function (global) {
  'use strict';

  // Auto-detect: filenames containing these tokens are green-screen
  var GREEN_HINTS = /neon|green\s*screen|gs[\s_-]|alpha|vfx pack|chroma/i;

  function isGreenScreen(filenameOrUrl) {
    return GREEN_HINTS.test(filenameOrUrl || '');
  }

  // Inject the SVG filter once globally
  function ensureSvgFilter() {
    if (document.getElementById('swishly-chroma-svg')) return;
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.id = 'swishly-chroma-svg';
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;';
    svg.innerHTML =
      '<defs>' +
      '<filter id="swishly-chroma-key" color-interpolation-filters="sRGB">' +
        // Step 1: shift green channel — boost red and blue when green is high
        // This creates an alpha mask: where green dominated, alpha drops
        '<feColorMatrix type="matrix" values="' +
          '1 0 0 0 0 ' +     // R = R
          '0 1 0 0 0 ' +     // G = G
          '0 0 1 0 0 ' +     // B = B
          '-2 4 -2 0 0' +    // A = -2R + 4G -2B  (alpha = green dominance)
        '"/>' +
        // Step 2: invert the alpha (so green areas become transparent, not opaque)
        '<feColorMatrix type="matrix" values="' +
          '1 0 0 0 0 ' +
          '0 1 0 0 0 ' +
          '0 0 1 0 0 ' +
          '0 0 0 -1 1' +     // invert alpha: A = 1 - A
        '"/>' +
        // Step 3: composite original color with new alpha mask
        '<feComposite in="SourceGraphic" in2="" operator="in"/>' +
      '</filter>' +
      // Simpler, more reliable filter: aggressive green removal
      '<filter id="swishly-chroma-key-v2" color-interpolation-filters="sRGB">' +
        '<feColorMatrix type="matrix" values="' +
          '1   0   0   0   0 ' +
          '0   1   0   0   0 ' +
          '0   0   1   0   0 ' +
          '-1  2  -1   0  -0.4' +
        '"/>' +
        '<feComposite in="SourceGraphic" in2="" operator="in"/>' +
      '</filter>' +
      '</defs>';
    document.body.appendChild(svg);
  }

  // Apply chroma-key to a video element via CSS filter URL
  function applyToVideo(videoEl) {
    ensureSvgFilter();
    videoEl.style.filter = 'url(#swishly-chroma-key-v2)';
    // Also set a fallback CSS that handles bright greens via blend mode
    videoEl.style.mixBlendMode = 'screen';
  }

  // Wrap a video URL into a green-screened element ready to be appended
  function createKeyedVideo(videoUrl, options) {
    options = options || {};
    var vid = document.createElement('video');
    vid.src = videoUrl;
    vid.muted = true;
    vid.loop = true;
    vid.playsInline = true;
    vid.preload = 'auto';
    vid.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block;';
    applyToVideo(vid);
    return vid;
  }

  global.SwishlyChromaKey = {
    isGreenScreen: isGreenScreen,
    applyToVideo: applyToVideo,
    create: function (url, opts) {
      // Compatibility wrapper for old API
      var vid = createKeyedVideo(url, opts);
      return {
        canvas: vid,    // alias — use the video itself as the visual element
        video: vid,
        start: function () { try { vid.play(); } catch (e) {} },
        stop: function () { try { vid.pause(); } catch (e) {} },
        dispose: function () {
          try { vid.pause(); } catch (e) {}
          vid.src = '';
        }
      };
    }
  };

  // Init on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', ensureSvgFilter);
  } else {
    ensureSvgFilter();
  }
})(window);
