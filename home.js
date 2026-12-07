// Home page behavior: Seattle clock, project dots, scroll reveal, rotating verb.
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Seattle clock + "hours ahead/behind you"
  const clock = document.getElementById('hmClock');
  const diff = document.getElementById('hmClockDiff');
  const zone = 'America/Los_Angeles';

  function offsetMinutes(timeZone, date) {
    // Minutes east of UTC for a time zone at a given moment
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timeZone, hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
    }).formatToParts(date).reduce(function (o, p) { o[p.type] = p.value; return o; }, {});
    const asUTC = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
    return Math.round((asUTC - date.getTime()) / 60000);
  }

  function tick() {
    const now = new Date();
    if (clock) {
      clock.textContent = new Intl.DateTimeFormat('en-US', {
        timeZone: zone, hour: 'numeric', minute: '2-digit', timeZoneName: 'short'
      }).format(now);
    }
    if (diff) {
      const mine = -now.getTimezoneOffset();
      const sea = offsetMinutes(zone, now);
      const hours = Math.round(((sea - mine) / 60) * 2) / 2; // nearest half hour
      const n = Math.abs(hours);
      const unit = n === 1 ? 'hour' : 'hours';
      diff.textContent = hours === 0 ? 'Same time zone as you'
        : hours > 0 ? n + ' ' + unit + ' ahead of you'
        : n + ' ' + unit + ' behind you';
    }
  }
  tick();
  setInterval(tick, 30000);

  // Project dots: highlight the project in view
  const dots = document.querySelectorAll('.hm-dots a');
  const projects = document.querySelectorAll('.hm-project');
  if (dots.length && 'IntersectionObserver' in window) {
    const spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        dots.forEach(function (d) { d.classList.toggle('is-current', d.getAttribute('href') === '#' + id); });
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    projects.forEach(function (p) { spy.observe(p); });
  }
  // Show dots only while a case study fills the screen
  const dotNav = document.querySelector('.hm-dots');
  if (dotNav && projects.length) {
    let ticking = false;
    const update = function () {
      ticking = false;
      const mid = window.innerHeight / 2;
      let inside = false;
      projects.forEach(function (p) {
        const r = p.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) inside = true;
      });
      const first = projects[0].getBoundingClientRect();
      const last = projects[projects.length - 1].getBoundingClientRect();
      dotNav.classList.toggle('is-visible', inside && first.top <= window.innerHeight * 0.25 && last.bottom >= window.innerHeight * 0.4);
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  // Fade sections up as they scroll into view
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const targets = document.querySelectorAll('.hm-hero, .hm-project, .hm-row, .hm-contact');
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

  // Rotating verb in the contact line
  const verb = document.getElementById('hmVerb');
  if (verb && !reduceMotion) {
    const words = ['design', 'build', 'eat', 'play'];
    let i = 0;
    setInterval(function () {
      verb.classList.add('is-out');
      setTimeout(function () {
        i = (i + 1) % words.length;
        verb.textContent = words[i];
        verb.classList.remove('is-out');
        if (verb.parentElement) verb.parentElement.dataset.word = words[i];
      }, 250);
    }, 2400);
  }
})();

// Douglas fir: tap for a visitor (bird flies out, or a raccoon scurries off)
(function () {
  const scene = document.querySelector('.hm-scene');
  if (!scene) return;
  const bird = scene.querySelector('.hm-bird');
  const raccoon = scene.querySelector('.hm-raccoon');
  const flip = scene.querySelector('.hm-raccoon-flip');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let busy = false;
  let next = Math.random() < 0.5 ? 'bird' : 'raccoon';

  function flyBird() {
    const startX = 170 + Math.random() * 80;
    const startY = 110 + Math.random() * 80;
    const dir = Math.random() < 0.5 ? 1 : -1;
    const a = bird.animate([
      { transform: `translate(${startX}px, ${startY}px) scale(0.5)`, opacity: 0 },
      { transform: `translate(${startX + dir * 30}px, ${startY - 30}px) scale(0.8)`, opacity: 1, offset: 0.15 },
      { transform: `translate(${startX + dir * 140}px, ${startY - 100}px) scale(1)`, opacity: 1, offset: 0.6 },
      { transform: `translate(${startX + dir * 260}px, ${startY - 190}px) scale(1.1)`, opacity: 0 }
    ], { duration: reduce ? 1 : 2200, easing: 'cubic-bezier(.3,.1,.6,1)', fill: 'forwards' });
    return a.finished;
  }

  function runRaccoon() {
    const dir = Math.random() < 0.5 ? 1 : -1;
    flip.setAttribute('transform', dir === 1 ? '' : 'scale(-1 1)');
    const base = 300;
    const hideX = 210 - dir * 6;
    raccoon.classList.add('is-walking');
    const a = raccoon.animate([
      { transform: `translate(${hideX}px, ${base}px)`, opacity: 0 },
      { transform: `translate(${210 + dir * 22}px, ${base}px)`, opacity: 1, offset: 0.18 },
      { transform: `translate(${210 + dir * 30}px, ${base}px)`, opacity: 1, offset: 0.35 },
      { transform: `translate(${210 + dir * 250}px, ${base}px)`, opacity: 0 }
    ], { duration: reduce ? 1 : 2600, easing: 'ease-in', fill: 'forwards' });
    return a.finished.then(() => raccoon.classList.remove('is-walking'));
  }

  function play() {
    if (busy) return;
    busy = true;
    scene.classList.add('has-played');
    scene.classList.remove('is-shaken');
    void scene.offsetWidth;
    scene.classList.add('is-shaken');
    const run = next === 'bird' ? flyBird() : runRaccoon();
    next = next === 'bird' ? 'raccoon' : 'bird';
    run.then(() => { busy = false; }, () => { busy = false; });
  }

  scene.addEventListener('click', play);
  scene.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); }
  });
})();
