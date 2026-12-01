/* DSPRA checkout: delivery details → payment (mock Stripe, test mode) → processing (DSPRA loader) → thank you.
   To take real payments, swap mockStripe for Stripe Checkout — see README.md. */
(function () {
  const D = window.DSPRA;
  const R = '../';
  const $ = (s, el) => (el || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const ARROW = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F8F4EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const LOCK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

  /* ---------------- mock Stripe (test mode) ---------------- */
  const mockStripe = (function () {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const rand = (n) => Array.from({ length: n }, () => 'abcdefghijklmnopqrstuvwxyz0123456789'[Math.floor(Math.random() * 36)]).join('');
    const DECLINES = {
      '4000000000000002': 'Your card was declined.',
      '4000000000009995': 'Your card has insufficient funds.',
      '4000000000000069': 'Your card has expired.',
      '4000000000000127': 'Your card’s security code is incorrect.'
    };
    const brand = (n) => /^4/.test(n) ? 'visa' : /^(5[1-5]|2[2-7])/.test(n) ? 'mastercard' : /^3[47]/.test(n) ? 'amex' : '';
    function luhn(num) { let s = 0, d2 = false; for (let i = num.length - 1; i >= 0; i--) { let d = +num[i]; if (d2) { d *= 2; if (d > 9) d -= 9; } s += d; d2 = !d2; } return num.length >= 13 && s % 10 === 0; }
    async function pay({ amount, number }) {
      await wait(2600);
      const num = String(number).replace(/\D/g, '');
      if (!luhn(num)) return { error: 'Your card number is incorrect.' };
      if (DECLINES[num]) return { error: DECLINES[num] };
      return { paymentIntent: { id: 'pi_mock_' + rand(20), amount, status: 'succeeded', card: { brand: brand(num), last4: num.slice(-4) } } };
    }
    return { pay, luhn, brand };
  })();

  /* ---------------- state ---------------- */
  const S = {
    step: 'order', country: 'GB', method: 'rm48', submitted: false, payErr: '',
    f: { email: '', phone: '', name: '', line1: '', line2: '', city: '', postcode: '' },
    c: { cnum: '', exp: '', cvc: '', cname: '' }, touched: {}
  };
  const zone = (cc) => (cc === 'GB' ? 'GB' : cc === 'US' ? 'US' : 'EU');
  const methods = () => D.SHIPPING[zone(S.country)];
  const method = () => methods().find((m) => m.id === S.method) || methods()[0];
  function addWorkingDays(d, n) { const x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); const w = x.getDay(); if (w !== 0 && w !== 6) n--; } return x; }
  const eta = () => addWorkingDays(new Date(), D.DISPATCH_DAYS + method().transit).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const items = () => D.bag.read().filter((i) => D.find(i.slug));
  const subtotal = () => items().reduce((n, i) => n + i.qty * D.PRICE, 0);
  const total = () => subtotal() + method().price;

  const V = {
    email: (v) => !v.trim() ? 'Enter your email address' : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email address like name@example.com'),
    name: (v) => v.trim().length < 2 ? 'Enter the full name of the person receiving it' : (/[A-Za-z]/.test(v) ? '' : 'Name must contain letters'),
    line1: (v) => v.trim().length < 3 ? 'Enter the first line of the address' : '',
    city: (v) => v.trim().length < 2 ? 'Enter a town or city' : '',
    postcode: (v) => {
      if (!v.trim()) return S.country === 'US' ? 'Enter a ZIP code' : 'Enter a postcode';
      if (S.country === 'GB') return /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i.test(v.trim()) ? '' : 'Enter a full UK postcode, like DA11 0AA';
      if (S.country === 'US') return /^\d{5}(-\d{4})?$/.test(v.trim()) ? '' : 'Enter a 5-digit ZIP code';
      return v.trim().length >= 3 ? '' : 'Enter a full postcode';
    },
    cnum: (v) => { const d = v.replace(/\D/g, ''); if (!d) return 'Enter your card number'; if (d.length < 13) return 'Your card number is incomplete'; return mockStripe.luhn(d) ? '' : 'Your card number is incorrect'; },
    exp: (v) => {
      if (!v.trim()) return 'Enter the expiry date';
      const m = v.replace(/\s/g, '').match(/^(\d{2})\/(\d{2})$/); if (!m) return 'Use the format MM / YY';
      const mm = +m[1], yy = 2000 + +m[2]; if (mm < 1 || mm > 12) return 'Month must be 01 to 12';
      const now = new Date(); if (yy < now.getFullYear() || (yy === now.getFullYear() && mm < now.getMonth() + 1)) return 'This card has expired';
      return '';
    },
    cvc: (v) => !v.trim() ? 'Enter the security code' : (/^\d{3,4}$/.test(v.trim()) ? '' : 'The security code is 3 or 4 digits'),
    cname: (v) => v.trim().length < 2 ? 'Enter the name shown on the card' : ''
  };
  const ADDR = ['email', 'name', 'line1', 'city', 'postcode'], CARD = ['cnum', 'exp', 'cvc', 'cname'];
  const val = (k) => (k in S.f ? S.f[k] : S.c[k]) || '';
  const bad = (keys) => keys.filter((k) => V[k](val(k)));
  const FMT = {
    postcode: (v) => v.toUpperCase(),
    cnum: (v) => v.replace(/\D/g, '').slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 '),
    exp: (v) => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length > 2 ? d.slice(0, 2) + ' / ' + d.slice(2) : d; },
    cvc: (v) => v.replace(/\D/g, '').slice(0, 4)
  };

  /* ---------------- pieces ---------------- */
  const app = document.getElementById('app');
  function field(k, label, attrs, opt) {
    const v = val(k);
    return '<div class="' + (opt && opt.cls || 'mt') + '"><label class="lbl" for="ck-' + k + '">' + label + '</label>' +
      '<input id="ck-' + k + '" class="fld" data-k="' + k + '" value="' + esc(v) + '" ' + attrs + ' aria-describedby="err-' + k + '">' +
      '<p class="err" id="err-' + k + '"></p></div>';
  }
  function stepsBar() {
    const pay = S.step === 'payment';
    return '<ol class="steps" aria-label="Checkout progress"><li class="' + (pay ? 'done' : 'on') + '"><span class="dot">' + (pay ? '✓' : '1') + '</span>Delivery</li>' +
      '<li class="' + (pay ? 'on' : '') + '"><span class="dot">2</span>Payment</li><li><span class="dot">3</span>Done</li></ol>';
  }
  function top() {
    return '<div class="co-top"><a class="brand" href="' + R + '" aria-label="Back to the shop"><img src="' + R + 'images/brand/wordmark-ink.png" alt="" width="116" height="24"><span class="ss">Scatteredseed</span></a><span class="secure">' + LOCK + 'SECURE CHECKOUT</span></div>';
  }
  function summary() {
    const list = items().map((i, n) => {
      const p = D.find(i.slug);
      const shot = (D.TEE_SHOTS[i.slug] || {})[i.colour] || p.art;
      return '<li class="item"><img src="' + R + shot + '" alt="" width="76" height="96"><div><p class="item-name">' + esc(p.name) + ' — Portrait Tee</p>' +
        '<p class="item-meta">' + D.COLOURS[i.colour].label + ' · ' + i.size + '</p>' +
        '<div class="qty"><button type="button" data-q="' + n + '" data-d="-1" aria-label="One fewer">−</button><span aria-label="Quantity">' + i.qty + '</span><button type="button" data-q="' + n + '" data-d="1" aria-label="One more">+</button><button type="button" class="rm" data-rm="' + n + '">remove</button></div></div>' +
        '<p class="item-price">' + D.money(i.qty * D.PRICE) + '</p></li>';
    }).join('');
    return '<div class="sum-in"><div><p class="mono" style="margin:0;font-size:12px;letter-spacing:.14em;color:var(--muted-dark)">YOUR ORDER</p><p class="sum-total">' + D.money(total()) + '</p></div>' +
      '<ul class="items">' + list + '</ul>' +
      '<dl class="sum-lines"><div><dt>Subtotal</dt><dd>' + D.money(subtotal()) + '</dd></div><div><dt>' + method().name + '</dt><dd>' + D.money(method().price) + '</dd></div><div class="tot"><dt>Total</dt><dd>' + D.money(total()) + '</dd></div></dl>' +
      '<div class="sum-note"><img src="' + R + 'images/brand/seed-espresso.png" alt="" width="54" height="58"><p>Printed to order in the UK.<br>Estimated arrival: <strong>' + eta() + '</strong></p></div></div>';
  }
  function methodsHtml() {
    return methods().map((m) => '<button type="button" class="method" role="radio" data-m="' + m.id + '" aria-checked="' + (m.id === method().id) + '"><span style="display:flex;gap:12px;align-items:center"><span class="radio"></span><span><span class="m-name">' + m.name + '</span><span class="m-note">' + m.note + '</span></span></span><strong>' + D.money(m.price) + '</strong></button>').join('');
  }

  /* ---------------- screens ---------------- */
  function orderScreen() {
    const countries = Object.keys(D.COUNTRIES).map((c) => '<option value="' + c + '"' + (c === S.country ? ' selected' : '') + '>' + D.COUNTRIES[c] + '</option>').join('');
    return '<h1>Where’s it <em>going?</em></h1><div id="alert"></div>' +
      '<h2 class="h2">CONTACT</h2>' + field('email', 'Email', 'type="email" inputmode="email" autocomplete="email" placeholder="you@example.com"', { cls: '' }) +
      '<p class="help-note">For your receipt and delivery tracking.</p>' +
      field('phone', 'Phone <span class="opt-note">(optional, for delivery texts)</span>', 'type="tel" inputmode="tel" autocomplete="tel" placeholder="07700 900123"') +
      '<h2 class="h2">DELIVERY ADDRESS</h2><label class="lbl" for="ck-country">Country</label><select id="ck-country" class="fld" autocomplete="country">' + countries + '</select>' +
      field('name', 'Full name', 'autocomplete="name" placeholder="Kwame Mensah"') +
      field('line1', 'Address line 1', 'autocomplete="address-line1" placeholder="12 Windmill Street"') +
      field('line2', 'Address line 2 <span class="opt-note">(optional)</span>', 'autocomplete="address-line2"') +
      '<div class="row2">' + field('city', 'Town or city', 'autocomplete="address-level2"') +
      field('postcode', S.country === 'US' ? 'ZIP code' : 'Postcode', 'autocomplete="postal-code" style="text-transform:uppercase" placeholder="' + (S.country === 'GB' ? 'DA11 0AA' : S.country === 'US' ? '10001' : '') + '"') + '</div>' +
      '<h2 class="h2">DELIVERY METHOD</h2><div class="methods" role="radiogroup" aria-label="Delivery method" id="methods">' + methodsHtml() + '</div>' +
      '<p class="help-note" style="line-height:1.6;margin-top:10px">Every tee is printed to order in the UK, then dispatched within 3–5 working days.</p>' +
      '<div style="margin-top:28px"><button type="button" class="cta" id="to-pay"><span class="cta-main"><span>Continue to payment</span><span style="font-weight:400;color:#D9D0C6" id="cta-total">' + D.money(total()) + '</span></span><span class="cta-arrow">' + ARROW + '</span></button></div>' +
      '<a class="small-link" href="' + R + 'help/#shipping">Shipping &amp; returns</a>';
  }
  function paymentScreen() {
    const addr = [S.f.line1, S.f.city, S.f.postcode.toUpperCase()].filter(Boolean).join(', ');
    return '<h1><em>Payment</em></h1><p style="margin:16px 0 0;font-size:13px;color:#4E4650;line-height:1.6">Delivering to ' + esc(addr) + ' by ' + method().name + ' · <button type="button" class="linkbtn" id="edit">Edit</button></p>' +
      (S.payErr ? '<div class="alert" role="alert"><strong>' + esc(S.payErr) + '</strong> No money has been taken. Try another card.</div>' : '') + '<div id="alert"></div>' +
      '<button type="button" class="express">Express checkout · Apple Pay / Google Pay</button><div class="or">or pay by card</div>' +
      '<section class="card-box" aria-label="Card details"><div class="card-head"><p><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#171517" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18"/></svg>Card</p><span class="testmode">TEST MODE · MOCK STRIPE</span></div>' +
      '<div class="cnum-wrap">' + field('cnum', 'Card number', 'inputmode="numeric" autocomplete="cc-number" placeholder="1234 1234 1234 1234"') + '<span class="brand-tag" id="brand"></span></div>' +
      '<div class="row2" style="grid-template-columns:repeat(2,minmax(0,1fr))">' + field('exp', 'Expiry', 'inputmode="numeric" autocomplete="cc-exp" placeholder="MM / YY"') + field('cvc', 'Security code', 'inputmode="numeric" autocomplete="cc-csc" placeholder="CVC"') + '</div>' +
      field('cname', 'Name on card', 'autocomplete="cc-name"') + '</section>' +
      '<div class="testcards"><strong style="color:var(--ink)">Demo test cards</strong> (any future expiry, any CVC)<br>4242 4242 4242 4242 → succeeds<br>4000 0000 0000 0002 → declined<br>4000 0000 0000 9995 → insufficient funds</div>' +
      '<div style="margin-top:26px"><button type="button" class="cta" id="pay"><span class="cta-main"><span>Pay ' + D.money(total()) + '</span></span><span class="cta-arrow">' + ARROW + '</span></button></div>' +
      '<p class="powered">Powered by <strong style="color:#3A3540">stripe</strong> · <a href="https://stripe.com/gb/legal/consumer">Terms</a> · <a href="https://stripe.com/gb/privacy">Privacy</a></p>';
  }

  function render() {
    if (S.step === 'done') return renderDone();
    if (!items().length) {
      app.innerHTML = '<div class="empty"><div class="bean-wrap wobble"><img class="bean" src="' + R + 'images/brand/seed-espresso.png" alt="Scatteredseed looking at an empty bag"></div><h1>Your bag is <em>empty.</em></h1><a class="btn" href="' + R + '#collection">see the collection →</a></div>';
      return;
    }
    app.innerHTML = '<div class="co-grid"><main class="co-main"><div class="co-inner">' + top() + stepsBar() + (S.step === 'order' ? orderScreen() : paymentScreen()) + '</div></main>' +
      '<aside class="co-sum" aria-label="Order summary" id="sum">' + summary() + '</aside></div>';
    bind();
    window.scrollTo(0, 0);
  }
  function refreshSummary() {
    $('#sum').innerHTML = summary();
    const ct = $('#cta-total'); if (ct) ct.textContent = D.money(total());
  }
  function showErr(k) {
    const e = V[k] ? V[k](val(k)) : '';
    const show = !!e && (S.touched[k] || S.submitted);
    const inp = $('#ck-' + k), p = $('#err-' + k);
    if (!inp) return;
    inp.setAttribute('aria-invalid', show ? 'true' : 'false');
    p.textContent = show ? e : '';
  }
  function showAlert(keys) {
    const n = bad(keys).length, a = $('#alert');
    a.innerHTML = n ? '<div class="alert" role="alert"><strong>' + (n === 1 ? 'There is 1 problem.' : 'There are ' + n + ' problems.') + '</strong> Check the fields marked below.</div>' : '';
    keys.forEach(showErr);
    const first = bad(keys)[0]; if (first) $('#ck-' + first).focus();
  }

  function bind() {
    app.querySelectorAll('input[data-k]').forEach((inp) => {
      const k = inp.dataset.k;
      inp.addEventListener('input', () => {
        let v = inp.value; if (FMT[k]) { v = FMT[k](v); if (v !== inp.value) inp.value = v; }
        if (k in S.f) S.f[k] = v; else S.c[k] = v;
        if (S.touched[k] || S.submitted) showErr(k);
        if (k === 'cnum') { const b = mockStripe.brand(v.replace(/\D/g, '')); $('#brand').textContent = b ? b.toUpperCase() : ''; }
      });
      inp.addEventListener('blur', () => { S.touched[k] = true; showErr(k); });
    });
    const sel = $('#ck-country');
    if (sel) sel.addEventListener('change', () => {
      S.country = sel.value; S.method = methods()[0].id;
      $('#methods').innerHTML = methodsHtml();
      $('label[for=ck-postcode]').textContent = S.country === 'US' ? 'ZIP code' : 'Postcode';
      $('#ck-postcode').placeholder = S.country === 'GB' ? 'DA11 0AA' : S.country === 'US' ? '10001' : '';
      if (S.touched.postcode || S.submitted) showErr('postcode');
      refreshSummary();
    });
    const ms = $('#methods');
    if (ms) ms.addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (!b) return; S.method = b.dataset.m; ms.innerHTML = methodsHtml(); refreshSummary(); });
    const toPay = $('#to-pay');
    if (toPay) toPay.addEventListener('click', () => {
      if (bad(ADDR).length) { S.submitted = true; showAlert(ADDR); return; }
      S.submitted = false; S.step = 'payment'; S.payErr = ''; render();
    });
    const edit = $('#edit'); if (edit) edit.addEventListener('click', () => { S.step = 'order'; S.submitted = false; render(); });
    const pay = $('#pay'); if (pay) pay.addEventListener('click', doPay);
    $('#sum').addEventListener('click', (e) => {
      const q = e.target.closest('[data-q]'), rm = e.target.closest('[data-rm]');
      if (!q && !rm) return;
      const list = D.bag.read();
      if (q) { const it = list[+q.dataset.q]; it.qty = Math.max(1, Math.min(9, it.qty + +q.dataset.d)); }
      if (rm) list.splice(+rm.dataset.rm, 1);
      D.bag.write(list);
      if (!list.length) render(); else refreshSummary();
    });
  }

  /* ---------------- pay: loader, then the letters fly at you ---------------- */
  function doPay() {
    if (bad(CARD).length) { S.submitted = true; showAlert(CARD); return; }
    const overlay = document.createElement('div');
    overlay.className = 'proc'; overlay.setAttribute('role', 'status'); overlay.setAttribute('aria-live', 'polite');
    overlay.innerHTML = '<div class="proc-bg"></div><div class="proc-mark"><div class="proc-fly"><div class="proc-sway">' + D.markSVG({ fill: '#37251F' }) + '</div></div></div>' +
      '<div class="proc-text"><p class="mono">SCATTEREDSEED</p><p class="serif">Confirming your payment</p><p>Stripe is checking your card. Please keep this page open.</p></div>';
    document.body.appendChild(overlay);
    const amount = Math.round(total() * 100);
    mockStripe.pay({ amount, number: S.c.cnum }).then((res) => {
      if (res.error) { overlay.remove(); S.payErr = res.error; render(); return; }
      const order = {
        no: 'DS-' + res.paymentIntent.id.slice(-6).toUpperCase(), pi: res.paymentIntent.id,
        paidWith: (res.paymentIntent.card.brand || 'card').toUpperCase() + ' •••• ' + res.paymentIntent.card.last4,
        email: S.f.email, items: items(), total: total(), method: method().name, carrier: method().carrier, eta: eta(),
        addr: [S.f.name, S.f.line1, S.f.line2, S.f.city, S.f.postcode.toUpperCase(), D.COUNTRIES[S.country]].filter(Boolean).join(', ')
      };
      try { sessionStorage.setItem('dspra-last-order', JSON.stringify(order)); } catch (e) {}
      D.bag.write([]);
      S.order = order;
      overlay.classList.add('is-revealing');
      setTimeout(() => { S.step = 'done'; render(); window.scrollTo(0, 0); }, 820);
      setTimeout(() => overlay.remove(), 1000);
    });
  }

  function renderDone() {
    const o = S.order;
    const list = o.items.map((i) => { const p = D.find(i.slug); const shot = (D.TEE_SHOTS[i.slug] || {})[i.colour] || p.art; return '<div style="display:flex;gap:16px;align-items:center;margin-bottom:14px"><img src="' + R + shot + '" alt="" style="width:76px;height:92px;object-fit:cover;background:#E3DDD8"><div><p style="margin:0;font-size:16px;font-weight:600">' + esc(p.name) + ' — Portrait Tee</p><p style="margin:4px 0 0;font-size:13px;color:#4E4650">' + D.COLOURS[i.colour].label + ' · ' + i.size + ' · Qty ' + i.qty + '</p></div></div>'; }).join('');
    app.innerHTML = '<header class="done-head"><div class="co-top"><a class="brand" href="' + R + '" aria-label="DSPRA home" style="color:var(--ivory)"><img src="' + R + 'images/brand/wordmark-ivory.png" alt="" width="116" height="24"><span class="ss">Scatteredseed</span></a><span class="secure">PAYMENT CONFIRMED</span></div>' +
      '<div class="done-hero fade-in"><div><h1 class="serif" style="font-weight:400">Thank <em>you.</em></h1><p>Order <strong>' + o.no + '</strong> is confirmed. A receipt is on its way to <strong>' + esc(o.email) + '</strong>.</p></div>' +
      '<div class="bean-wrap"><img class="bean" src="' + R + 'images/brand/seed-espresso.png" alt="Scatteredseed doing a happy hop"></div></div></header>' +
      '<main class="done-grid fade-in" style="animation-delay:.15s"><section aria-label="Order details">' + list +
      '<dl class="done-dl"><div><dt>Total paid</dt><dd><strong>' + D.money(o.total) + '</strong></dd></div><div><dt>Paid with</dt><dd>' + o.paidWith + '</dd></div><div><dt>Delivering to</dt><dd>' + esc(o.addr) + '</dd></div><div><dt>Delivery</dt><dd>' + o.method + ' · arrives by ' + o.eta + '</dd></div><div><dt>Payment ref</dt><dd class="mono" style="font-size:12px">' + o.pi + '</dd></div></dl></section>' +
      '<section aria-label="What happens next"><h2 class="h2" style="margin-top:0">WHAT HAPPENS NEXT</h2><ol class="next">' +
      '<li><span>1</span><p><strong>We print your tee to order</strong> in the UK within 3–5 working days.</p></li>' +
      '<li><span>2</span><p><strong>It’s posted with ' + o.carrier + '</strong> and we email your tracking link.</p></li>' +
      '<li><span>3</span><p><strong>It arrives by ' + o.eta + '</strong>, woven label in the collar, hang tag on the cord.</p></li></ol>' +
      '<a class="cta" href="' + R + '" style="margin-top:32px;text-decoration:none"><span class="cta-main">Back to home</span><span class="cta-arrow">' + ARROW + '</span></a>' +
      '<a class="btn btn--ghost" href="' + R + '#collection" style="width:100%;margin-top:10px">See the other portraits</a>' +
      '<p class="mono" style="margin:16px 0 0;font-size:11px;text-align:center;color:var(--muted)">Demo order · no payment was taken (mock Stripe)</p></section></main>';
  }

  document.addEventListener('DOMContentLoaded', render);
})();
