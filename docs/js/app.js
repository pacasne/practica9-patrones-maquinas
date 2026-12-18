(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', () => {
    const navTabs = document.querySelectorAll('.nav-tab');
    const panels = {
      patterns: document.getElementById('module-patterns'),
      boards: document.getElementById('module-boards'),
      lab: document.getElementById('module-lab')
    };

    function activateModule(target) {
      if (!panels[target]) return;
      navTabs.forEach((t) => {
        const isAct = t.dataset.module === target;
        t.classList.toggle('active', isAct);
        t.setAttribute('aria-selected', isAct ? 'true' : 'false');
      });
      Object.keys(panels).forEach((k) => {
        panels[k].classList.toggle('active', k === target);
      });
    }

    navTabs.forEach((tab) => {
      tab.addEventListener('click', () => activateModule(tab.dataset.module));
    });

    window.PatternsView.createPatternsController();
    window.BoardsView.createBoardsController();
    window.LabView.createLabController();

    const params = new URLSearchParams(window.location.search);
    const mod = params.get('module');
    if (mod && panels[mod]) {
      activateModule(mod);
    }
  });
})();
