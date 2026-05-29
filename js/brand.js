/* ============================================================
   Swishly — Brand Kit  (logo + colors + font, persisted)
   ============================================================ */
(function (global) {
  'use strict';
  var KEY = 'swishly.brand.v1';

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  function write(b) { localStorage.setItem(KEY, JSON.stringify(b)); }

  var defaults = {
    name: '',
    logo: null,            // data URL
    colors: ['#a78bfa', '#f472b6', '#22d3ee', '#0a0a0f'],
    font: "'Inter', sans-serif"
  };

  function get() { return read() || defaults; }
  function save(b) { write(b); }

  // Apply brand to project props for any template — maps colors to color schema
  // keys, font to any 'font' schema key, brand name to brand/title-like fields.
  function applyTo(project) {
    var brand = get();
    var tpl = SwishlyTemplates.byId(project.templateId);
    if (!tpl) return;
    var colorKeys = tpl.schema.filter(function (s) { return s.type === 'color'; });
    colorKeys.forEach(function (s, i) {
      // Background-like keys → last (darkest) color, accents → 0/1, text → 0
      if (/bg|background|deep|dark/i.test(s.key)) {
        project.props[s.key] = brand.colors[3] || '#0a0a0f';
      } else if (/text|color\b|line|ink|fg/i.test(s.key)) {
        project.props[s.key] = '#ffffff';
      } else {
        project.props[s.key] = brand.colors[i % 3] || brand.colors[0];
      }
    });
    var fontKeys = tpl.schema.filter(function (s) { return s.type === 'font'; });
    fontKeys.forEach(function (s) { project.props[s.key] = brand.font; });
    // Brand name into known keys
    ['brand', 'channel', 'handle', 'appName'].forEach(function (k) {
      if (k in project.props && brand.name) project.props[k] = brand.name;
    });
  }

  global.SwishlyBrand = { get: get, save: save, applyTo: applyTo };
})(window);
