/* DSPRA / Scatteredseed — shared behaviour for every page */
(function () {
  const D = window.DSPRA;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  D.reduced = reduced;

  /* ---------- bag (kept in this browser) ---------- */
  const KEY = 'dspra-bag-v1';
  D.bag = {
    read() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } },
    write(items) { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} D.bag.paint(); },
    add(slug, colour, size) {
      const items = D.bag.read();
      const hit = items.find((i) => i.slug === slug && i.colour === colour && i.size === size);
      if (hit) hit.qty = Math.min(9, hit.qty + 1); else items.push({ slug, colour, size, qty: 1 });
      D.bag.write(items);
    },
    count() { return D.bag.read().reduce((n, i) => n + i.qty, 0); },
    paint() { document.querySelectorAll('[data-bag-count]').forEach((el) => { el.textContent = D.bag.count(); }); }
  };
  D.money = (n) => '£' + n.toFixed(2);

  /* ---------- the DSPRA letters as SVG (used by the hero and the payment loader) ---------- */
  const LETTERS = [['D', 6, 211], ['S', 224, 160], ['P', 391, 183], ['R', 581, 200], ['A', 788, 206]];
  D.markSVG = function (opts) {
    opts = opts || {};
    const fill = opts.fill || '#37251F';
    const groups = LETTERS.map(([ch, x, w], i) => {
      const a = 'x="' + x + '" y="372" textLength="' + w + '" lengthAdjust="spacingAndGlyphs"';
      const delay = opts.fillDelay != null ? ' style="animation-delay:' + (opts.fillDelay + i * 0.09).toFixed(2) + 's"' : '';
      return '<g class="L"><text class="trk" ' + a + '>' + ch + '</text>' +
        '<text class="r r1" ' + a + '>' + ch + '</text><text class="r r2" ' + a + '>' + ch + '</text>' +
        '<text class="r r3" ' + a + '>' + ch + '</text><text class="r r4" ' + a + '>' + ch + '</text>' +
        '<text class="f" fill="' + fill + '"' + delay + ' ' + a + '>' + ch + '</text></g>';
    }).join('');
    const defs = opts.defs || '';
    return '<svg class="mark ' + (opts.cls || '') + '" viewBox="0 -20 1000 420" aria-hidden="true" focusable="false">' + defs + groups + '</svg>';
  };

  /* ---------- toast ---------- */
  let toastTimer;
  D.toast = function (html) {
    let t = document.querySelector('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.innerHTML = html;
    requestAnimationFrame(() => t.classList.add('show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 4200);
  };

  document.addEventListener('DOMContentLoaded', () => {
    D.bag.paint();

    /* reveal elements as they scroll into view */
    const els = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !reduced) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      els.forEach((el) => io.observe(el));
    } else {
      els.forEach((el) => el.classList.add('in'));
    }

    /* beans react to a tap on touch screens */
    document.querySelectorAll('.bean-wrap').forEach((b) => {
      b.addEventListener('click', () => { b.classList.remove('tap'); void b.offsetWidth; b.classList.add('tap'); setTimeout(() => b.classList.remove('tap'), 1200); });
    });

    /* ring cursor that follows the mouse */
    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced) {
      const c = document.createElement('div');
      c.className = 'cursor'; c.setAttribute('aria-hidden', 'true');
      c.innerHTML = '<div class="cursor-ring"></div><div class="cursor-dot"></div>';
      document.body.appendChild(c);
      const ring = c.firstChild, dot = c.lastChild;
      let mx = -100, my = -100, cx = -100, cy = -100, hot = false;
      window.addEventListener('mousemove', (e) => {
        mx = e.clientX; my = e.clientY;
        hot = !!(e.target.closest && e.target.closest('a, button, .bean-wrap, .L, select, input, label'));
      }, { passive: true });
      (function tick() {
        cx += (mx - cx) * 0.16; cy += (my - cy) * 0.16;
        ring.style.transform = 'translate(' + cx + 'px,' + cy + 'px) scale(' + (hot ? 1.9 : 1) + ')';
        dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
        requestAnimationFrame(tick);
      })();
    }

    /* "drop 02" sign-up: Netlify Forms, sent without leaving the page */
    document.querySelectorAll('form[data-netlify]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const msg = form.querySelector('.join-msg');
        const email = form.querySelector('input[type=email]');
        if (!email.value || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim())) { msg.textContent = 'Enter an email address like name@example.com'; email.focus(); return; }
        const body = new URLSearchParams(new FormData(form)).toString();
        fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body })
          .then((r) => { if (!r.ok) throw new Error(); msg.textContent = 'You’re planted. We’ll email you when drop 02 lands.'; form.reset(); })
          .catch(() => { msg.textContent = 'That didn’t send. Please try again in a moment.'; });
      });
    });
  });
})();
