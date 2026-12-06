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
  // Show dots only while the work section is on screen
  const work = document.getElementById('work');
  const dotNav = document.querySelector('.hm-dots');
  if (work && dotNav && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      dotNav.classList.toggle('is-visible', entries[0].isIntersecting);
    }, { rootMargin: '-30% 0px -30% 0px' }).observe(work);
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
