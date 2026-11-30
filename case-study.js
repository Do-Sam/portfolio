// Shared behavior for all case study pages.
// Each piece only runs if its elements exist on the page.

// Password gate (Ethos pages). Light protection only: the password is visible in this file.
(function () {
  const PASSWORD = "cloudy";
  const form = document.getElementById('csGateForm');
  if (!form) return;
  const gate = document.getElementById('csGate');
  const locked = document.getElementById('csLocked');
  const input = document.getElementById('csGateInput');
  const error = document.getElementById('csGateError');
  const body = document.getElementById('csBody');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (input.value.trim().toLowerCase() === PASSWORD) {
      gate.hidden = true;
      locked.hidden = false;
      if (body) body.classList.add('is-unlocked');
      error.classList.remove('is-visible');
    } else {
      error.classList.add('is-visible');
      input.value = '';
      input.focus();
    }
  });
})();

// Full / TL;DR toggle
(function () {
  const body = document.getElementById('csBody');
  const buttons = document.querySelectorAll('.cs-toggle-btn');
  if (!body || !buttons.length) return;
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const tldr = btn.dataset.mode === 'tldr';
      body.classList.toggle('is-tldr', tldr);
      buttons.forEach(function (b) {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', active);
      });
    });
  });
})();

// Side nav: highlight the section currently in view
(function () {
  const index = document.querySelector('.cs-index');
  if (!index) return;
  const links = index.querySelectorAll('a');
  const sections = Array.from(links).map(function (a) {
    return document.querySelector(a.getAttribute('href'));
  });
  function update() {
    let current = 0;
    sections.forEach(function (sec, i) {
      if (sec && sec.offsetParent !== null && sec.getBoundingClientRect().top < 140) current = i;
    });
    links.forEach(function (a, i) { a.classList.toggle('is-current', i === current); });
    // On narrow screens, keep the current link visible in the scrolling row
    if (index.scrollWidth > index.clientWidth) {
      index.scrollLeft = links[current].offsetLeft - index.offsetLeft - 24;
    }
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

// Key features: click a feature to show its panel
(function () {
  const tabs = document.querySelectorAll('.cs-feature-tab');
  const panels = document.querySelectorAll('.cs-feature-panel');
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      tabs.forEach(function (t, j) {
        t.classList.toggle('is-active', i === j);
        t.setAttribute('aria-selected', i === j);
        panels[j].hidden = i !== j;
        panels[j].classList.toggle('is-active', i === j);
      });
    });
  });
})();

// Expand before/after comparisons in an overlay (only ones that contain images)
(function () {
  const blocks = Array.from(document.querySelectorAll('.cs-compare')).filter(function (el) {
    return el.querySelector('img');
  });
  if (!blocks.length) return;

  // Build the overlay once
  const overlay = document.createElement('div');
  overlay.className = 'cs-lightbox';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Expanded comparison');
  overlay.hidden = true;
  overlay.innerHTML =
    '<div class="cs-lightbox-panel">' +
    '<button type="button" class="cs-lightbox-close" aria-label="Close">&times;</button>' +
    '<div class="cs-lightbox-body"></div>' +
    '</div>';
  document.body.appendChild(overlay);
  const body = overlay.querySelector('.cs-lightbox-body');
  const closeBtn = overlay.querySelector('.cs-lightbox-close');
  let lastFocus = null;

  function open(block) {
    lastFocus = document.activeElement;
    body.innerHTML = '';
    body.appendChild(block.cloneNode(true));
    overlay.hidden = false;
    document.documentElement.classList.add('cs-no-scroll');
    requestAnimationFrame(function () { overlay.classList.add('is-open'); });
    closeBtn.focus();
  }

  function close() {
    overlay.classList.remove('is-open');
    document.documentElement.classList.remove('cs-no-scroll');
    overlay.hidden = true;
    body.innerHTML = '';
    if (lastFocus) lastFocus.focus();
  }

  blocks.forEach(function (block) {
    block.classList.add('is-expandable');
    block.setAttribute('role', 'button');
    block.setAttribute('tabindex', '0');
    block.setAttribute('aria-label', 'Expand comparison');
    const hint = document.createElement('span');
    hint.className = 'cs-expand-hint';
    hint.setAttribute('aria-hidden', 'true');
    hint.textContent = 'Click to expand';
    block.appendChild(hint);

    block.addEventListener('click', function () { open(block); });
    block.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(block); }
    });
  });

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', function (e) {
    if (e.target === overlay) close();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !overlay.hidden) close();
  });
})();
