/* DSPRA home page: hero intro, mouse effects, Netflix-style scroll, statement words, lookbook tabs, parallax */
(function () {
  const D = window.DSPRA;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const seg = (v, a, b) => clamp((v - a) / (b - a), 0, 1);

  document.addEventListener('DOMContentLoaded', () => {
    const hero = document.getElementById('hero');
    const tilt = document.getElementById('tilt');
    const fly = hero.querySelector('.fly');
    const dark = hero.querySelector('.fly-dark');
    const streakBox = hero.querySelector('.streaks');
    const ui = hero.querySelectorAll('.hero-ui');

    /* ---- DSPRA letters: outline run (like the Adinkra loader), then fill ---- */
    const defs = '<defs><radialGradient id="spot" gradientUnits="userSpaceOnUse" cx="500" cy="200" r="320"><stop offset="0" stop-color="#8A6450"/><stop offset="1" stop-color="#37251F"/></radialGradient></defs>';
    tilt.innerHTML = D.markSVG({ fill: 'url(#spot)', fillDelay: 2.0, defs });
    const svg = tilt.querySelector('svg');
    const spot = svg.querySelector('#spot');
    svg.querySelectorAll('.L').forEach((g) => g.addEventListener('click', () => { g.classList.add('tap'); setTimeout(() => g.classList.remove('tap'), 900); }));

    /* ---- lines of light the letters break into on scroll ---- */
    const COLS = ['#D6B48F', '#A5683F', '#6B4A3A', '#3E3442', '#8A6450', '#F8F4EE', '#C9A27A', '#5E4A62', '#B88A6A', '#7A6680'];
    let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const n = window.innerWidth < 700 ? 28 : 56;
    const streaks = [];
    for (let i = 0; i < n; i++) {
      const s = document.createElement('span');
      const c = COLS[Math.floor(rnd() * COLS.length)];
      s.className = 'streak';
      s.style.left = ((i + (rnd() - 0.5) * 0.6) / n * 100).toFixed(2) + '%';
      s.style.width = (0.35 + rnd() * 1.35).toFixed(2) + '%';
      s.style.top = (rnd() * 14).toFixed(1) + '%';
      s.style.bottom = (rnd() * 14).toFixed(1) + '%';
      s.style.background = 'linear-gradient(to bottom,rgba(0,0,0,0),' + c + ' 28%,' + c + ' 72%,rgba(0,0,0,0))';
      streakBox.appendChild(s);
      streaks.push({ el: s, a: 140 + rnd() * 190, b: 700 + rnd() * 280 });
    }

    /* ---- scroll: DSPRA rushes at you, splits into lines, disappears (reverses on the way back) ---- */
    const k = () => Math.min(1, (window.innerHeight || 900) / 900); // shorter scroll on small screens
    function onScroll() {
      const y = window.scrollY / k();
      if (y > 1200 && hero.dataset.done) return;
      hero.dataset.done = y > 1200 ? '1' : '';
      const p = seg(y, 0, 800);
      let sx, sy;
      if (p < 0.45) { const t = p / 0.45; sx = lerp(1, 1.9, t); sy = lerp(1, 2.6, t); }
      else { const t = (p - 0.45) / 0.55; sx = lerp(1.9, 3.2, t); sy = lerp(2.6, 8, t); }
      fly.style.transform = y > 0 ? 'scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')' : '';
      fly.style.opacity = (1 - seg(p, 0.45, 0.72)).toFixed(3);
      fly.style.setProperty('--bar', lerp(16, 1, seg(y, 90, 600)).toFixed(2) + 'px');
      dark.style.opacity = seg(y, 150, 680).toFixed(3);
      streakBox.style.transform = 'scaleX(' + lerp(0.5, 2.9, seg(y, 120, 880)).toFixed(3) + ')';
      streaks.forEach((s) => {
        const t = seg(y, s.a, s.b);
        let op, sc;
        if (t <= 0) { op = 0; sc = 0.05; }
        else if (t < 0.3) { op = lerp(0, 0.95, t / 0.3); sc = lerp(0.05, 1, t / 0.3); }
        else if (t < 0.7) { op = lerp(0.95, 0.7, (t - 0.3) / 0.4); sc = 1; }
        else { op = lerp(0.7, 0, (t - 0.7) / 0.3); sc = lerp(1, 1.35, (t - 0.7) / 0.3); }
        s.el.style.opacity = op.toFixed(3);
        s.el.style.transform = 'scaleY(' + sc.toFixed(3) + ')';
      });
      const u = 1 - seg(y, 0, 280);
      ui.forEach((el) => { el.style.opacity = u.toFixed(3); el.style.transform = 'translateY(' + (-(1 - u) * 24).toFixed(1) + 'px)'; el.style.pointerEvents = u < 0.2 ? 'none' : ''; });
    }

    /* ---- statement words light up as you scroll ---- */
    const words = Array.from(document.querySelectorAll('.statement-text .w'));
    function lightWords() {
      const vh = window.innerHeight;
      words.forEach((w) => {
        const r = w.getBoundingClientRect();
        const t = clamp((vh * 0.92 - r.top) / (vh * 0.42), 0, 1);
        w.style.opacity = (0.15 + 0.85 * t).toFixed(3);
      });
    }

    /* ---- label + hang tag drift at different speeds ---- */
    const par = Array.from(document.querySelectorAll('[data-parallax]'));
    function parallax() {
      if (window.innerWidth < 760) { par.forEach((el) => { el.style.transform = ''; }); return; }
      const vh = window.innerHeight;
      par.forEach((el) => {
        const r = el.getBoundingClientRect();
        const mid = r.top + r.height / 2 - vh / 2;
        el.style.transform = 'translateY(' + (mid * parseFloat(el.dataset.parallax)).toFixed(1) + 'px)';
      });
    }

    let ticking = false;
    function frame() { ticking = false; if (!D.reduced) { onScroll(); lightWords(); parallax(); } }
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }, { passive: true });
    window.addEventListener('resize', frame);
    if (D.reduced) words.forEach((w) => { w.style.opacity = 1; });
    frame();

    /* ---- mouse: background gradient, word tilts, light inside the letters ---- */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !D.reduced) {
      const WARM = [239, 214, 192], PLUM = [222, 210, 228];
      const mix = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',') + ')';
      let mx = innerWidth / 2, my = innerHeight / 2, sx = 0.5, sy = 0.45;
      window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
      const about = document.getElementById('seed');
      let ax = 0.5, ay = 0.4;
      (function tick() {
        requestAnimationFrame(tick);
        // about section: the same mouse-following colour wash as the hero
        const a = about.getBoundingClientRect();
        if (a.bottom > 0 && a.top < innerHeight) {
          ax += (clamp((mx - a.left) / a.width, 0, 1) - ax) * 0.08;
          ay += (clamp((my - a.top) / a.height, 0, 1) - ay) * 0.08;
          about.style.setProperty('--mx', (ax * 100).toFixed(2) + '%');
          about.style.setProperty('--my', (ay * 100).toFixed(2) + '%');
          about.style.setProperty('--glow', mix(WARM, PLUM, ax));
          about.style.setProperty('--glow2', mix(PLUM, WARM, ax));
        }
        const r = hero.getBoundingClientRect();
        if (r.bottom < 0 || window.scrollY > 900) return;
        sx += (clamp((mx - r.left) / r.width, 0, 1) - sx) * 0.08;
        sy += (clamp((my - r.top) / r.height, 0, 1) - sy) * 0.08;
        hero.style.setProperty('--mx', (sx * 100).toFixed(2) + '%');
        hero.style.setProperty('--my', (sy * 100).toFixed(2) + '%');
        hero.style.setProperty('--glow', mix(WARM, PLUM, sx));
        hero.style.setProperty('--glow2', mix(PLUM, WARM, sx));
        tilt.style.transform = 'perspective(1600px) rotateY(' + ((sx - 0.5) * 16).toFixed(2) + 'deg) rotateX(' + (-(sy - 0.5) * 12).toFixed(2) + 'deg)';
        const b = svg.getBoundingClientRect();
        if (b.width) { spot.setAttribute('cx', ((mx - b.left) / b.width * 1000).toFixed(1)); spot.setAttribute('cy', ((my - b.top) / b.height * 420 - 20).toFixed(1)); }
      })();
    }

    /* ---- lookbook tabs ---- */
    const tabs = document.querySelectorAll('[data-tab]');
    tabs.forEach((t) => t.addEventListener('click', () => {
      tabs.forEach((x) => x.setAttribute('aria-pressed', x === t ? 'true' : 'false'));
      document.querySelectorAll('[data-group]').forEach((g) => {
        const on = g.dataset.group === t.dataset.tab;
        g.hidden = !on;
        if (on) g.querySelectorAll('.reveal').forEach((el) => el.classList.add('in'));
      });
    }));
  });
})();
