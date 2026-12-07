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
  const indicator = document.createElement('span');
  indicator.className = 'cs-index-indicator';
  indicator.setAttribute('aria-hidden', 'true');
  index.appendChild(indicator);
  function update() {
    let current = 0;
    sections.forEach(function (sec, i) {
      if (sec && sec.offsetParent !== null && sec.getBoundingClientRect().top < 140) current = i;
    });
    links.forEach(function (a, i) { a.classList.toggle('is-current', i === current); });
    // Slide the accent indicator to the current link (vertical desktop nav only)
    const link = links[current];
    if (link && link.offsetParent !== null) {
      indicator.style.transform = 'translateY(' + link.offsetTop + 'px)';
      indicator.style.height = link.offsetHeight + 'px';
    }
    // On narrow screens, keep the current link visible in the scrolling row
    if (index.scrollWidth > index.clientWidth) {
      index.scrollLeft = links[current].offsetLeft - index.offsetLeft - 24;
    }
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  // TL;DR and the password change which links are visible, so re-measure after clicks
  document.addEventListener('click', function () { requestAnimationFrame(update); });
  document.addEventListener('submit', function () { requestAnimationFrame(update); });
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
  const shots = document.querySelectorAll('img.cs-shot');
  if (!blocks.length && !shots.length) return;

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
    const annot = block.tagName === 'IMG' ? block.closest('.cs-annot') : null;
    if (annot) {
      // Annotated screenshot: bring the numbered pins and notes along
      const wrap = document.createElement('div');
      wrap.className = 'cs-lb-annot';
      const a = annot.cloneNode(true);
      const img = a.querySelector('img');
      img.className = 'cs-lightbox-shot'; img.removeAttribute('loading'); img.removeAttribute('tabindex'); img.removeAttribute('role');
      wrap.appendChild(a);
      const src = annot.nextElementSibling;
      let n = null;
      if (src && src.classList.contains('cs-notes')) { n = src.cloneNode(true); wrap.appendChild(n); }
      body.appendChild(wrap);
      const pins = a.querySelectorAll('.cs-pin');
      const set = function (k) {
        pins.forEach(function (p) { p.classList.toggle('is-active', p.dataset.pin === k); });
        if (n) n.querySelectorAll('li').forEach(function (li) { li.classList.toggle('is-active', li.dataset.pin === k); });
      };
      pins.forEach(function (p) {
        p.addEventListener('click', function (e) { e.stopPropagation(); set(p.dataset.pin); });
        p.addEventListener('mouseenter', function () { set(p.dataset.pin); });
      });
      if (n) n.querySelectorAll('li').forEach(function (li) {
        li.addEventListener('click', function () { set(li.dataset.pin); });
        li.addEventListener('mouseenter', function () { set(li.dataset.pin); });
      });
      const cur = annot.querySelector('.cs-pin.is-active') || pins[0];
      if (cur) set(cur.dataset.pin);
    } else {
      const copy = block.cloneNode(true);
      if (copy.tagName === 'IMG') {
        copy.className = 'cs-lightbox-shot';
        copy.removeAttribute('loading');
      }
      body.appendChild(copy);
    }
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

  // Any framed screenshot opens full-size in the same overlay
  shots.forEach(function (img) {
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.addEventListener('click', function () { open(img); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); }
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

// Scroll reveal + stat count-up (skipped when the visitor prefers reduced motion)
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) return;

  // Fade sections up as they scroll into view
  const targets = document.querySelectorAll('.cs-content > .cs-block, .cs-locked > .cs-block, .cs-insights, .cs-gate');
  if (targets.length) {
    document.documentElement.classList.add('cs-motion');
    targets.forEach(function (el) { el.classList.add('cs-reveal'); });
    const revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    targets.forEach(function (el) { revealer.observe(el); });
  }

  // Count impact numbers up from 0 the first time they appear (e.g. "89", "78%", "11K+")
  const stats = document.querySelectorAll('.cs-stat-num');
  const counter = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      counter.unobserve(entry.target);
      const el = entry.target;
      const match = el.textContent.trim().match(/^(\d+)(.*)$/);
      if (!match) return;
      const end = parseInt(match[1], 10);
      const suffix = match[2];
      const duration = 1200;
      const start = performance.now();
      function tick(now) {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = Math.round(end * eased) + suffix;
        if (t < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  stats.forEach(function (el) { counter.observe(el); });
})();

// Carousels: arrows, counter, and left/right keys on top of native swipe
(function () {
  document.querySelectorAll('.cs-carousel').forEach(function (carousel) {
    const track = carousel.querySelector('.cs-carousel-track');
    const slides = carousel.querySelectorAll('.cs-slide');
    const prev = carousel.querySelector('[data-dir="-1"]');
    const next = carousel.querySelector('[data-dir="1"]');
    const count = carousel.querySelector('.cs-carousel-count');
    if (!track || !slides.length) return;

    function currentIndex() {
      let best = 0, bestDist = Infinity;
      slides.forEach(function (s, i) {
        const d = Math.abs(s.offsetLeft - track.offsetLeft - track.scrollLeft);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      return best;
    }
    function goTo(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      track.scrollTo({ left: slides[i].offsetLeft - track.offsetLeft });
    }
    function refresh() {
      const i = currentIndex();
      if (count) count.textContent = (i + 1) + ' / ' + slides.length;
      if (prev) prev.disabled = i === 0;
      if (next) next.disabled = i === slides.length - 1;
    }
    if (prev) prev.addEventListener('click', function () { goTo(currentIndex() - 1); });
    if (next) next.addEventListener('click', function () { goTo(currentIndex() + 1); });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(currentIndex() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(currentIndex() - 1); }
    });
    let t;
    track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(refresh, 80); }, { passive: true });
    window.addEventListener('resize', refresh);
    refresh();
  });
})();

// Annotated screenshots: pins on the image + matching notes list
(function () {
  document.querySelectorAll('.cs-annot').forEach(function (annot) {
    const notes = annot.nextElementSibling && annot.nextElementSibling.classList.contains('cs-notes')
      ? annot.nextElementSibling : null;
    const pins = annot.querySelectorAll('.cs-pin');
    function setActive(n) {
      pins.forEach(function (p) { p.classList.toggle('is-active', p.dataset.pin === n); });
      if (notes) notes.querySelectorAll('li').forEach(function (li) {
        li.classList.toggle('is-active', li.dataset.pin === n);
      });
    }
    pins.forEach(function (p) {
      p.addEventListener('click', function (e) { e.stopPropagation(); setActive(p.dataset.pin); });
      p.addEventListener('mouseenter', function () { setActive(p.dataset.pin); });
    });
    if (notes) notes.querySelectorAll('li').forEach(function (li) {
      li.addEventListener('click', function () { setActive(li.dataset.pin); });
      li.addEventListener('mouseenter', function () { setActive(li.dataset.pin); });
    });
    if (pins.length) setActive(pins[0].dataset.pin);
  });
})();

// Phones/tablets: compact "current section" bar with progress + a bottom sheet to jump
(function () {
  const controls = document.querySelector('.cs-controls');
  const index = document.querySelector('.cs-index');
  if (!controls || !index) return;
  const links = Array.from(index.querySelectorAll('a'));
  const items = links.map(function (a) {
    return { label: a.textContent.trim(), sec: document.querySelector(a.getAttribute('href')), gated: a.hasAttribute('data-gated'), fullOnly: a.hasAttribute('data-full-only') };
  });
  const content = document.querySelector('.cs-content') || document.body;

  const jump = document.createElement('button');
  jump.type = 'button';
  jump.className = 'cs-jump';
  jump.setAttribute('aria-haspopup', 'dialog');
  jump.innerHTML = '<span class="cs-jump-label"></span><span class="cs-jump-count"></span>' +
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  controls.insertBefore(jump, controls.firstChild);
  const bar = document.createElement('span');
  bar.className = 'cs-jump-progress';
  bar.setAttribute('aria-hidden', 'true');
  bar.innerHTML = '<i></i>';
  controls.appendChild(bar);

  const sheet = document.createElement('div');
  sheet.className = 'cs-sheet';
  sheet.setAttribute('role', 'dialog');
  sheet.setAttribute('aria-modal', 'true');
  sheet.setAttribute('aria-label', 'Jump to section');
  sheet.innerHTML = '<div class="cs-sheet-backdrop"></div><div class="cs-sheet-panel">' +
    '<div class="cs-sheet-grab" aria-hidden="true"></div><p class="cs-sheet-title">Sections</p><ol class="cs-sheet-list"></ol></div>';
  document.body.appendChild(sheet);
  const list = sheet.querySelector('.cs-sheet-list');

  function visible() {
    return items.filter(function (it) { return it.sec && it.sec.offsetParent !== null; });
  }
  function currentOf(vis) {
    let c = 0;
    vis.forEach(function (it, i) { if (it.sec.getBoundingClientRect().top < 160) c = i; });
    return c;
  }
  function update() {
    const vis = visible();
    if (!vis.length) return;
    const c = currentOf(vis);
    jump.querySelector('.cs-jump-label').textContent = vis[c].label;
    jump.querySelector('.cs-jump-count').textContent = (c + 1) + ' of ' + vis.length;
    jump.setAttribute('aria-label', 'Section ' + (c + 1) + ' of ' + vis.length + ': ' + vis[c].label + '. Jump to another section');
    const r = content.getBoundingClientRect();
    const total = r.height - window.innerHeight;
    const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
    bar.firstChild.style.transform = 'scaleX(' + p + ')';
  }
  function build() {
    const vis = visible();
    const c = currentOf(vis);
    list.innerHTML = '';
    vis.forEach(function (it, i) {
      const li = document.createElement('li');
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cs-sheet-item' + (i < c ? ' is-done' : '') + (i === c ? ' is-current' : '');
      b.innerHTML = '<span class="cs-sheet-mark" aria-hidden="true"></span><span class="cs-sheet-num">' + (i + 1) + '</span><span>' + it.label + '</span>';
      if (i === c) b.setAttribute('aria-current', 'true');
      b.addEventListener('click', function () {
        close();
        it.sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      li.appendChild(b);
      list.appendChild(li);
    });
    // Before unlocking, list the locked sections too; tapping goes to the password gate
    const gate = document.getElementById('csGate');
    const csBody = document.querySelector('.cs-body');
    const tldr = csBody && csBody.classList.contains('is-tldr');
    const locked = items.filter(function (it) {
      return it.gated && !(it.sec && it.sec.offsetParent !== null) && !(tldr && it.fullOnly);
    });
    if (gate && gate.offsetParent !== null && locked.length) {
      const head = document.createElement('li');
      head.className = 'cs-sheet-locked-head';
      head.textContent = 'Password protected';
      list.appendChild(head);
      locked.forEach(function (it) {
        const li = document.createElement('li');
        li.className = 'is-locked';
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'cs-sheet-item is-locked';
        b.innerHTML = '<span class="cs-sheet-mark" aria-hidden="true"></span><span>' + it.label + '</span>';
        b.setAttribute('aria-label', it.label + ', password protected. Go to the password form');
        b.addEventListener('click', function () {
          close();
          gate.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        li.appendChild(b);
        list.appendChild(li);
      });
    }
  }
  function open() {
    build();
    sheet.classList.add('is-open');
    document.documentElement.classList.add('cs-sheet-lock');
    const cur = list.querySelector('.is-current');
    if (cur) cur.focus({ preventScroll: true });
  }
  function close() {
    sheet.classList.remove('is-open');
    document.documentElement.classList.remove('cs-sheet-lock');
    jump.focus({ preventScroll: true });
  }
  jump.addEventListener('click', open);
  sheet.querySelector('.cs-sheet-backdrop').addEventListener('click', close);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('is-open')) close(); });
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  document.addEventListener('click', function () { requestAnimationFrame(update); });
  document.addEventListener('submit', function () { requestAnimationFrame(update); });
  update();
})();

// Locked sidebar links: mark the first one (for the divider label) and send clicks to the gate
(function () {
  const index = document.querySelector('.cs-index');
  const gate = document.getElementById('csGate');
  const csBody = document.querySelector('.cs-body');
  if (!index || !gate || !csBody) return;
  const gated = Array.from(index.querySelectorAll('a[data-gated]'));
  function mark() {
    let first = true;
    gated.forEach(function (a) {
      const shown = a.offsetParent !== null || getComputedStyle(a).display !== 'none';
      a.classList.toggle('is-first-locked', first && shown && !csBody.classList.contains('is-unlocked'));
      if (shown) first = false;
    });
  }
  gated.forEach(function (a) {
    a.addEventListener('click', function (e) {
      if (csBody.classList.contains('is-unlocked')) return;
      e.preventDefault();
      gate.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const input = gate.querySelector('input');
      if (input) setTimeout(function () { input.focus({ preventScroll: true }); }, 500);
    });
  });
  document.addEventListener('click', function () { requestAnimationFrame(mark); });
  document.addEventListener('submit', function () { requestAnimationFrame(mark); });
  mark();
})();

// Password gate fallback: copy email without showing it on the page
document.querySelectorAll('.cs-gate-copy').forEach(function (btn) {
  const label = btn.textContent;
  btn.addEventListener('click', function () {
    const email = btn.dataset.email;
    const done = function () {
      btn.textContent = 'Copied!';
      btn.classList.add('is-copied');
      setTimeout(function () { btn.textContent = label; btn.classList.remove('is-copied'); }, 1800);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(email).then(done, function () { window.prompt('Copy my email:', email); });
    } else {
      const t = document.createElement('textarea');
      t.value = email; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      try { document.execCommand('copy'); done(); } catch (e) { window.prompt('Copy my email:', email); }
      document.body.removeChild(t);
    }
  });
});
