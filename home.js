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

// Seattle at dusk: pixel-art hero scene
(function () {
  const canvas = document.getElementById('hmDusk');
  if (!canvas) return;
  const W = 240, H = 96;
  const ctx = canvas.getContext('2d');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // seeded random so the scene is the same every visit
  let seed = 7;
  const rnd = function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  const bg = document.createElement('canvas'); bg.width = W; bg.height = H;
  const b = bg.getContext('2d');
  const px = function (g, x, y, c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); };
  const rect = function (g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); };

  // Sky: banded dusk gradient with checker dithering between bands
  const bands = ['#1B1834', '#221E42', '#2C2550', '#3A2E5D', '#4E3666', '#6A4068', '#8C4C66', '#B25E61', '#D2735B', '#E8935A', '#F1AE66'];
  const bandH = 6.4;
  for (let y = 0; y < 72; y++) {
    const f = y / bandH, i = Math.min(bands.length - 1, Math.floor(f)), t = f - i;
    for (let x = 0; x < W; x++) {
      let c = bands[i];
      if (i < bands.length - 1) {
        if (t > 0.55 && (x + y) % 2 === 0) c = bands[i + 1];
        if (t > 0.8 && (x + y) % 2 === 1) c = bands[i + 1];
      }
      px(b, x, y, c);
    }
  }
  // Moon: a full crescent with a soft dithered halo
  const mcx = 38, mcy = 15, mr = 7;
  for (let y = mcy - 12; y <= mcy + 12; y++) for (let x = mcx - 12; x <= mcx + 12; x++) {
    const d = Math.hypot(x - mcx, y - mcy);
    if (d > mr && d < mr + 5 && (x + y) % 2 === 0) { b.fillStyle = 'rgba(246,223,160,' + (0.28 - (d - mr) * 0.05) + ')'; b.fillRect(x, y, 1, 1); }
  }
  for (let y = mcy - mr; y <= mcy + mr; y++) for (let x = mcx - mr; x <= mcx + mr; x++) {
    const inMoon = Math.hypot(x - mcx, y - mcy) <= mr;
    const inBite = Math.hypot(x - (mcx + 4), y - (mcy - 2)) <= mr - 1;
    if (inMoon && !inBite) px(b, x, y, '#F6DFA0');
    else if (inMoon) px(b, x, y, 'rgba(246,223,160,0.12)');
  }
  px(b, mcx - 4, mcy + 1, '#E2C27E'); px(b, mcx - 3, mcy + 4, '#E2C27E');

  // Stars (kept for twinkling)
  const stars = [];
  for (let k = 0; k < 46; k++) { const sx = Math.floor(rnd() * W), sy = Math.floor(rnd() * 34), sp = rnd(); if (Math.hypot(sx - 38, sy - 15) > 13) stars.push([sx, sy, sp]); }

  // Mount Rainier
  const mx = 176;
  for (let y = 34; y < 64; y++) {
    const half = Math.floor((y - 34) * 1.9 + 2 + Math.sin(y * 1.7) * 1);
    rect(b, mx - half, y, half * 2, 1, y < 41 ? '#D8C3E3' : (y < 44 && (y + mx) % 2 ? '#BFA6D0' : '#6E4E7C'));
  }
  // far hills
  for (let x = 0; x < W; x++) {
    const h = 60 + Math.round(Math.sin(x / 13) * 2 + Math.sin(x / 5.3) * 1);
    rect(b, x, h, 1, 72 - h, '#4A3561');
  }
  // Elliott Bay: water band with shimmering reflections
  rect(b, 0, 70, W, 8, '#33284F');
  for (let y = 71; y < 78; y++) for (let x = (y % 2); x < W; x += 2) if (((x * 7 + y * 13) % 11) < 2) px(b, x, y, '#4B3B6B');
  for (let x = 120; x < 140; x++) if (x % 2 === 0) px(b, x, 72 + (x % 3), '#7A5A7E');
  // Skyline
  const city = '#2E2448';
  let x0 = 54;
  const heights = [10, 16, 12, 22, 14, 26, 18, 12, 20, 9, 15, 11];
  heights.forEach(function (h, idx) {
    const w = 5 + (idx % 3);
    rect(b, x0, 70 - h, w, h, city);
    for (let wy = 70 - h + 2; wy < 68; wy += 3) for (let wx = x0 + 1; wx < x0 + w - 1; wx += 2) if (rnd() < 0.35) px(b, wx, wy, '#F5C86A');
    x0 += w + 1;
  });
  // Space Needle
  const nx = 128;
  rect(b, nx, 30, 2, 40, '#2A2142');           // core
  for (let y = 46; y < 70; y++) { const o = Math.floor((y - 46) / 4); px(b, nx - 1 - o, y, '#2A2142'); px(b, nx + 2 + o, y, '#2A2142'); }
  rect(b, nx - 2, 52, 6, 1, '#2A2142');
  rect(b, nx - 6, 28, 14, 1, '#2A2142'); rect(b, nx - 5, 27, 12, 1, '#2A2142'); rect(b, nx - 4, 29, 10, 1, '#2A2142');
  rect(b, nx - 3, 26, 8, 1, '#2A2142'); rect(b, nx, 19, 2, 7, '#2A2142'); rect(b, nx, 17, 1, 2, '#2A2142');
  rect(b, nx - 4, 28, 1, 1, '#F5C86A'); rect(b, nx - 1, 28, 1, 1, '#F5C86A'); rect(b, nx + 3, 28, 1, 1, '#F5C86A');

  // Douglas fir treeline
  const fir = function (cx, base, hgt, col) {
    for (let y = 0; y < hgt; y++) {
      const t = y / hgt;
      let half = Math.floor(t * hgt * 0.32) + 1;
      if (y % 3 === 2) half = Math.max(1, half - 1);
      rect(b, cx - half, base - hgt + y, half * 2 + 1, 1, col);
    }
    rect(b, cx, base, 1, 2, col);
  };
  [[4,78,20],[12,78,26],[21,78,18],[30,78,30],[40,78,22],[50,78,17],[205,78,16],[214,78,24],[224,78,19],[233,78,28]].forEach(function (f) { fir(f[0], f[1], f[2], '#1E1931'); });

  // Ground: sidewalk + road
  rect(b, 0, 78, W, 3, '#2E2649'); rect(b, 0, 78, W, 1, '#3A3159');
  rect(b, 0, 81, W, 15, '#1D1832');
  for (let x = 4; x < W; x += 14) rect(b, x, 88, 6, 1, '#3A3159');

  // Café
  const cx0 = 168, cw = 32, top = 58;
  rect(b, cx0, top, cw, 20, '#3A2D55');
  rect(b, cx0 - 1, top - 2, cw + 2, 2, '#2A2142');
  for (let i = 0; i < cw; i++) rect(b, cx0 + i, top + 3, 1, 3, Math.floor(i / 3) % 2 ? '#F4B9A0' : '#8A4B78');
  rect(b, cx0 + 3, top + 7, 16, 9, '#FFD27A');                  // window
  rect(b, cx0 + 3, top + 11, 16, 1, '#E8A94E');
  rect(b, cx0 + 8, top + 10, 3, 6, '#7A4A3C'); rect(b, cx0 + 8, top + 9, 3, 1, '#7A4A3C'); // person in window
  rect(b, cx0 + 23, top + 7, 6, 13, '#2A2142'); px(b, cx0 + 27, top + 13, '#F5C86A'); // door
  // tiny "CAFE" sign
  const sign = ['111 111 111 111', '1   1 1 1   1  ', '1   111 11  11 ', '1   1 1 1   1  ', '111 1 1 1   111'];
  sign.forEach(function (row, ry) { [...row].forEach(function (ch, rx) { if (ch === '1') px(b, cx0 + 8 + rx, top - 9 + ry, '#FFD9A0'); }); });
  rect(b, cx0 + 6, top - 11, 19, 1, '#2A2142'); rect(b, cx0 + 6, top - 3, 19, 1, '#2A2142');
  rect(b, cx0 + 26, top - 6, 2, 4, '#2A2142');                  // chimney

  // Streetlamp + glow
  const lx = 160;
  rect(b, lx, 54, 1, 24, '#2A2142'); rect(b, lx - 3, 54, 4, 1, '#2A2142'); rect(b, lx - 4, 55, 2, 1, '#F7D98E');
  for (let gy = 52; gy < 66; gy++) for (let gx = lx - 10; gx < lx + 5; gx++) {
    const d = Math.hypot(gx - (lx - 3), gy - 57);
    if (d < 6 && (gx + gy) % 2 === 0) b.fillStyle = 'rgba(247,217,142,0.28)', b.fillRect(gx, gy, 1, 1);
  }
  for (let gx = lx - 8; gx < lx + 3; gx++) if (gx % 2 === 0) b.fillStyle = 'rgba(247,217,142,0.25)', b.fillRect(gx, 79, 1, 1);

  // Sprites
  const raccoon = ['..##........', '.#####..#.#.', '########.#.#', '.#o###oo#...', '.#.#..#.#...'];
  const birdUp = ['#...#', '.#.#.', '..#..'];
  const birdDn = ['.....', '.###.', '#.#.#'];

  const carMap = ['....######....', '...#wwww#ww#..', '.############.', '#############h', 't############.', '..oo......oo..'];
  const carColors = ['#7B4A6E', '#3E6B6A', '#C46A4E', '#4B5A8A'];
  let car = null, nextCar = 60;

  let t = 0, visitor = null, next = 'raccoon', last = 0;
  const steam = [];

  function drawSprite(map, ox, oy, col, flip) {
    map.forEach(function (row, ry) {
      [...row].forEach(function (ch, rx) {
        if (ch === '.') return;
        const xx = flip ? ox + (row.length - 1 - rx) : ox + rx;
        ctx.fillStyle = ch === 'o' ? '#1A1426' : col;
        ctx.fillRect(Math.round(xx), Math.round(oy + ry), 1, 1);
      });
    });
  }

  function frame(now) {
    if (now - last < 90) { requestAnimationFrame(frame); return; }
    last = now; t++;
    ctx.drawImage(bg, 0, 0);
    stars.forEach(function (s) {
      const on = reduce ? 1 : (Math.sin(t * 0.25 + s[2] * 20) + 1) / 2;
      ctx.fillStyle = on > 0.75 ? '#FFF6E0' : (on > 0.35 ? '#B9AFD0' : '#5E5384');
      ctx.fillRect(s[0], s[1], 1, 1);
    });
    // Needle beacon
    if (Math.floor(t / 6) % 2 === 0) { ctx.fillStyle = '#FF6B5A'; ctx.fillRect(128, 16, 1, 1); }
    // chimney steam
    if (!reduce && t % 3 === 0) steam.push({ x: 195 + (Math.random() < 0.5 ? 0 : 1), y: 49, life: 0 });
    for (let i = steam.length - 1; i >= 0; i--) {
      const s = steam[i]; s.life++; s.y -= 0.5; s.x += Math.sin((s.life + i) * 0.5) * 0.35;
      if (s.life > 22) { steam.splice(i, 1); continue; }
      ctx.fillStyle = 'rgba(230,220,240,' + (0.5 - s.life / 50) + ')'; ctx.fillRect(Math.round(s.x), Math.round(s.y), 1, 1);
    }
    // car driving by
    if (!car && !reduce && --nextCar <= 0) {
      const ltr = Math.random() < 0.5;
      car = { x: ltr ? -16 : W + 2, v: ltr ? 2.4 : -2.4, col: carColors[Math.floor(Math.random() * carColors.length)] };
    }
    if (car) {
      car.x += car.v;
      const flip = car.v < 0, cy = 83;
      // headlight beam
      for (let k = 1; k < 16; k++) for (let j = -Math.floor(k / 4); j <= Math.floor(k / 4); j++) {
        if ((k + j) % 2) continue;
        const bx = flip ? car.x - k : car.x + 13 + k;
        ctx.fillStyle = 'rgba(255,226,150,' + (0.32 - k * 0.018) + ')'; ctx.fillRect(Math.round(bx), cy + 3 + j, 1, 1);
      }
      carMap.forEach(function (row, ry) {
        [...row].forEach(function (ch, rx) {
          if (ch === '.') return;
          const xx = flip ? car.x + (row.length - 1 - rx) : car.x + rx;
          ctx.fillStyle = ch === 'w' ? '#FFE3A1' : ch === 'h' ? '#FFF2C4' : ch === 't' ? '#FF5A4E' : ch === 'o' ? '#0F0C1C' : car.col;
          ctx.fillRect(Math.round(xx), cy + ry, 1, 1);
        });
      });
      if (car.x < -20 || car.x > W + 20) { car = null; nextCar = 70 + Math.floor(Math.random() * 60); }
    }
    // visitor
    if (visitor) {
      visitor.x += visitor.v;
      if (visitor.kind === 'raccoon') {
        const bob = (t % 2);
        drawSprite(raccoon, visitor.x, 74 + bob * 0 - 1, '#5B5670', visitor.v < 0);
        ctx.fillStyle = '#D9D3E6'; ctx.fillRect(Math.round(visitor.x + (visitor.v < 0 ? 1 : 10)), 75, 1, 1);
      } else {
        visitor.y += visitor.vy;
        drawSprite(t % 4 < 2 ? birdUp : birdDn, visitor.x, visitor.y, '#120F22', false);
      }
      if (visitor.x < -16 || visitor.x > W + 16 || visitor.y < -6) visitor = null;
    }
    requestAnimationFrame(frame);
  }

  function summon() {
    if (visitor) return;
    if (next === 'raccoon') {
      const ltr = Math.random() < 0.5;
      visitor = { kind: 'raccoon', x: ltr ? -12 : W + 2, v: ltr ? 1.6 : -1.6 };
      next = 'bird';
    } else {
      visitor = { kind: 'bird', x: 40 + Math.random() * 60, y: 46, v: 1.4, vy: -0.6 };
      next = 'raccoon';
    }
  }

  const wrap = canvas.parentElement;
  wrap.addEventListener('click', summon);
  wrap.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); summon(); } });
  if (!reduce) setTimeout(function idle() { summon(); setTimeout(idle, 14000); }, 4000);
  requestAnimationFrame(frame);
})();

// "View case study" label that follows the cursor over project covers
(function () {
  if (!window.matchMedia('(hover: hover)').matches) return;
  const label = document.createElement('div');
  label.className = 'hm-cursor-label';
  label.textContent = 'View case study';
  label.setAttribute('aria-hidden', 'true');
  document.body.appendChild(label);
  let x = 0, y = 0, raf = 0;
  const place = function () { raf = 0; label.style.left = x + 'px'; label.style.top = (y + 22) + 'px'; };
  document.querySelectorAll('.hm-collage, .hm-cover').forEach(function (el) {
    el.addEventListener('mouseenter', function () { label.classList.add('is-on'); });
    el.addEventListener('mouseleave', function () { label.classList.remove('is-on'); });
    el.addEventListener('mousemove', function (e) {
      x = e.clientX; y = e.clientY;
      if (!raf) raf = requestAnimationFrame(place);
    });
  });
  window.addEventListener('scroll', function () { label.classList.remove('is-on'); }, { passive: true });
})();

// Finish the instant jump to a #section when arriving from another page
(function () {
  const root = document.documentElement;
  if (!root.classList.contains('hm-jump')) return;
  const go = function () {
    const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
    setTimeout(function () { root.classList.remove('hm-jump'); }, 250);
  };
  if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
})();

// Whole project card opens its case study
document.querySelectorAll('.hm-card').forEach(function (card) {
  const link = card.querySelector('.hm-btn');
  if (!link) return;
  card.addEventListener('click', function (e) {
    if (e.target.closest('a')) return;
    const sel = window.getSelection && String(window.getSelection());
    if (sel) return;
    if (e.metaKey || e.ctrlKey) window.open(link.href, '_blank'); else location.href = link.href;
  });
});
