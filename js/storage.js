/* ============================================================
   Swishly — LocalStorage projects
   ============================================================ */
(function (global) {
  'use strict';

  var KEY = 'swishly.projects.v1';

  function read() {
    try {
      var raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }
  function write(list) {
    localStorage.setItem(KEY, JSON.stringify(list));
  }

  global.SwishlyStorage = {
    list: function () { return read(); },
    save: function (project) {
      var all = read();
      var idx = all.findIndex(function (p) { return p.id === project.id; });
      project.updatedAt = Date.now();
      if (idx === -1) {
        project.createdAt = Date.now();
        all.unshift(project);
      } else {
        all[idx] = project;
      }
      write(all);
      return project;
    },
    remove: function (id) {
      write(read().filter(function (p) { return p.id !== id; }));
    },
    get: function (id) {
      return read().find(function (p) { return p.id === id; });
    },
    newId: function () {
      return 'p_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    }
  };
})(window);
