/* Columbus Bath Design – page template interactions */
(function () {
  'use strict';

  // Mobile menu
  var toggle = document.querySelector('.cbd-nav__toggle');
  var menu = document.getElementById('cbd-menu');
  var svg = function (d) { return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="' + d + '"/></svg>'; };
  var ICON_MENU = svg('M3 6h18M3 12h18M3 18h18');
  var ICON_CLOSE = svg('M18 6 6 18M6 6l12 12');
  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? 'Open menu' : 'Close menu');
      menu.classList.toggle('is-open', !open);
      document.body.classList.toggle('cbd-menu-open', !open);
      toggle.innerHTML = open ? ICON_MENU : ICON_CLOSE;
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) toggle.click();
    });
  }

  // Sub-menu toggle on touch / small screens
  document.querySelectorAll('.cbd-menu .menu-item-has-children > a').forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (window.matchMedia('(max-width: 1024px)').matches) {
        var li = a.parentElement;
        if (!li.classList.contains('is-open')) {
          e.preventDefault();
          li.classList.add('is-open');
        }
      }
    });
  });

  // FAQ: keep one open at a time
  var faqs = document.querySelectorAll('.cbd-faq__item');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  // Service area chips: close when clicking elsewhere
  document.addEventListener('click', function (e) {
    document.querySelectorAll('details.cbd-chip[open]').forEach(function (d) {
      if (!d.contains(e.target)) d.open = false;
    });
  });
})();
