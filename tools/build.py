#!/usr/bin/env python3
"""Generates the static DSPRA pages into ../site from shared templates.
Run after editing templates or js/data.js:  python3 tools/build.py
The generated HTML is committed, so Netlify needs no build step."""
import json, os, re, html

SITE = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'site')
data_js = open(os.path.join(SITE, 'js/data.js')).read()

# --- pull product + look data out of data.js so there is one source of truth ---
products = []
for m in re.finditer(r"\{ no: '(\d\d)', slug: '([^']+)', name: '([^']+)', role: '([^']+)', years: '([^']+)',\s*story: '((?:[^'\\]|\\.)*)' \}", data_js):
    products.append(dict(no=m[1], slug=m[2], name=m[3], role=m[4], years=m[5], story=m[6]))
assert len(products) == 7, len(products)
byno = {p['no']: p for p in products}

def rows(name):
    block = re.search(r"const " + name + r" = \[(.*?)\n  \];", data_js, re.S)[1]
    out = []
    for r in re.finditer(r"\[([^\[\]]+)\]", block):
        parts = re.findall(r"'([^']*)'", r[1])
        out.append(dict(file=parts[0], no=parts[1], colour=parts[2], title=parts[3] if len(parts) > 3 else '', detail=parts[4] if len(parts) > 4 else ''))
    return out
LOOKS = {'women': rows('W'), 'men': rows('M')}

E = html.escape
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400&amp;family=IBM+Plex+Mono:wght@400;500&amp;family=Inter:wght@400;500;600;700&amp;display=swap">'

def head(title, desc, root, css_extra='', og_img='images/og.jpg'):
    return f'''<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:image" content="{root}{og_img}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#171517">
<link rel="icon" href="{root}favicon.svg" type="image/svg+xml">
{FONTS}
<link rel="stylesheet" href="{root}css/site.css">
{css_extra}
</head>'''

def nav(root, dark=False, extra_cls=''):
    wm = 'wordmark-ivory.png' if dark else 'wordmark-ink.png'
    return f'''<nav class="nav{' nav--dark' if dark else ''} {extra_cls}" aria-label="Main">
  <a class="brand" href="{root}" aria-label="DSPRA Scatteredseed home"><img src="{root}images/brand/{wm}" alt="" width="125" height="26"><span class="ss">Scatteredseed</span></a>
  <div class="nav-links">
    <a href="{root}#collection">shop</a>
    <a href="{root}#lookbook">lookbook</a>
    <a href="{root}#seed" class="hide-sm">about</a>
    <a class="bag-link" href="{root}checkout/">bag (<span data-bag-count>0</span>)</a>
  </div>
</nav>'''

def footer(root):
    return f'''<footer class="footer" id="join">
  <div class="footer-top">
    <h2 class="reveal">Get planted for <em>drop 02.</em></h2>
    <form class="join reveal" name="drop-02" method="POST" data-netlify="true" netlify-honeypot="bot-field">
      <input type="hidden" name="form-name" value="drop-02">
      <p class="visually-hidden"><label>Leave this empty <input name="bot-field"></label></p>
      <label for="join-email">email address</label>
      <div class="join-row"><input id="join-email" name="email" type="email" autocomplete="email" placeholder="you@example.com" required><button type="submit">plant me →</button></div>
      <p class="join-msg" role="status"></p>
    </form>
  </div>
  <div class="footer-cols">
    <div><p class="h">shop</p><a href="{root}#collection">collection 01</a><a href="{root}#lookbook">lookbook</a><a href="{root}help/#size-guide">size guide</a></div>
    <div><p class="h">help</p><a href="{root}help/#shipping">shipping</a><a href="{root}help/#returns">returns</a><a href="{root}help/#contact">contact</a></div>
    <div><p class="h">follow</p><a href="https://www.instagram.com/" rel="noopener">instagram</a><a href="https://www.tiktok.com/" rel="noopener">tiktok</a></div>
    <div><p class="h">small print</p><a href="{root}privacy/">privacy policy</a><a href="{root}help/#returns">returns</a><p>printed on demand in the UK</p><p>secure checkout by Stripe</p></div>
  </div>
  <div class="footer-mark reveal"><img src="{root}images/brand/wordmark-ivory.png" alt="DSPRA" width="1400" height="290" loading="lazy"><span class="ss">Scatteredseed</span></div>
  <p class="footer-small">© 2026 DSPRA / Scatteredseed</p>
</footer>'''

def scripts(root, *extra):
    s = f'<script src="{root}js/data.js"></script>\n<script src="{root}js/site.js"></script>'
    for x in extra: s += f'\n<script src="{root}js/{x}"></script>'
    return s

ARROW = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F8F4EE" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'

# =====================================================================  HOME
def card(p):
    first = next(l for l in LOOKS['women'] + LOOKS['men'] if l['no'] == p['no'])
    return f'''<a class="card reveal" href="tees/{p['slug']}/">
  <div class="card-img">
    <img class="art" src="images/art/{p['slug']}.jpg" alt="DSPRA portrait print of {E(p['name'])}" width="760" height="1325" loading="lazy">
    <img class="life" src="images/looks/{first['file']}.jpg" alt="Model wearing the {E(p['name'])} tee" loading="lazy">
  </div>
  <div class="card-meta mono"><span>No. {p['no']}</span><span>£45</span></div>
  <p class="card-name">{E(p['name'])}</p>
  <p class="card-role mono">{E(p['role'])}</p>
</a>'''

def look(l, i):
    p = byno[l['no']]
    title = l['title'] or p['name']
    alt = (l['title'] + ': ' + l['detail'] + ', ' if l['title'] else 'Model ') + 'wearing the ' + p['name'] + ' portrait tee in ' + ('white' if l['colour'] == 'white' else 'black')
    return f'''<a class="look reveal" href="tees/{p['slug']}/?colour={l['colour']}">
  <div class="look-img"><img src="images/looks/{l['file']}.jpg" alt="{E(alt)}" loading="lazy"><span class="look-cap mono">wearing No. {p['no']}<br>{E(p['name'])} →</span></div>
  <p class="look-title mono"><span>{i:02d}</span><span>{E(title)}</span></p>
</a>'''

statement = 'Seven portraits from African and diaspora history. Flag designers, astronauts, revolutionaries and record breakers, printed big on a heavyweight tee.'
italic = {'Flag', 'designers,', 'astronauts,', 'revolutionaries', 'record', 'breakers,'}
words = ' '.join(f'<span class="w{" it" if w in italic else ""}">{E(w)}</span>' for w in statement.split(' '))

home = head('DSPRA / Scatteredseed — portrait tees celebrating African and diaspora history',
            'Oversized heavyweight tees printed with portraits of African and diaspora history-makers. Printed to order in the UK.', '',
            '<link rel="stylesheet" href="css/home.css">') + f'''
<body class="home">
<a class="skip" href="#collection">Skip to the collection</a>
<div class="hero-wrap">
  <header class="hero" id="hero">
    <div class="hero-ui hero-nav"><div class="fade-up" style="animation-delay:2.5s">{nav('')}</div></div>
    <div class="fly-dark" aria-hidden="true"></div>
    <div class="streaks" aria-hidden="true"></div>
    <div class="hero-mark">
      <h1 class="hero-h1"><span class="visually-hidden">DSPRA</span>
        <span class="fly" aria-hidden="true"><span class="tilt" id="tilt"></span></span>
      </h1>
      <div class="hero-ui"><p class="ss hero-sub fade-up" style="animation-delay:2.8s">Scatteredseed</p></div>
    </div>
    <div class="hero-ui hero-bean hide-sm">
      <div class="bean-drop"><div class="bean-wrap"><span class="bubble" style="right:30%">&lt;scroll down&gt;<br>to see the tees</span><img class="bean" src="images/brand/seed-espresso.png" alt="Scatteredseed, the DSPRA bean character" width="400" height="432"></div></div>
    </div>
    <div class="hero-ui hero-bottom"><div class="fade-up hero-bottom-in" style="animation-delay:3.1s">
      <p class="mono hide-sm">Portrait tees celebrating African and diaspora history.</p>
      <a class="scroll-cue mono" href="#collection"><span>SCROLL</span><span class="scroll-line"><span></span></span></a>
      <span class="hide-sm" style="width:260px"></span>
    </div></div>
  </header>

  <section class="statement">
    <p class="mono kicker reveal">(01) — COLLECTION 01: FLAGBEARERS &amp; FIRSTS</p>
    <p class="statement-text serif">{words}</p>
    <a class="btn btn--ghost reveal" href="#collection" style="margin-top:56px;color:var(--ivory)">see all seven →</a>
  </section>
</div>

<main>
<section class="collection" id="collection">
  <div class="sec-head">
    <div class="reveal"><p class="mono kicker">(02) — 07 portraits · £45 each</p><h2 class="serif">The <em>collection</em></h2></div>
    <p class="mono sec-note reveal">Hover a portrait to see it worn. Oversized boxy tee, tee white or ink black, XS–2XL.</p>
  </div>
  <div class="grid-collection">
    {''.join(card(p) for p in products)}
    <a class="card card-next reveal" href="#join">
      <p class="mono">No. 08 — soon</p>
      <div class="bean-wrap wobble"><img class="bean" src="images/brand/seed-graphite.png" alt="" width="400" height="434" loading="lazy"></div>
      <div><p class="serif">The next seed is already in the ground.</p><p class="mono">join the list for drop 02 →</p></div>
    </a>
  </div>
</section>

<section class="lookbook" id="lookbook">
  <div class="sec-head">
    <div class="reveal"><p class="mono kicker">(03) — lookbook · {len(LOOKS['women']) + len(LOOKS['men'])} looks</p><h2 class="serif">Worn by <em>everyone</em></h2></div>
    <div class="reveal look-controls">
      <p class="mono sec-note">One oversized tee, every kind of person. Hover a look to see whose portrait they are wearing, tap to shop it.</p>
      <div class="tabs" role="group" aria-label="Lookbook">
        <button class="pill" type="button" data-tab="women" aria-pressed="true">women · {len(LOOKS['women'])}</button>
        <button class="pill" type="button" data-tab="men" aria-pressed="false">men · {len(LOOKS['men'])}</button>
      </div>
    </div>
  </div>
  <div class="grid-looks" data-group="women">{''.join(look(l, i + 1) for i, l in enumerate(LOOKS['women']))}</div>
  <div class="grid-looks" data-group="men" hidden>{''.join(look(l, i + 1) for i, l in enumerate(LOOKS['men']))}</div>
  <div class="walker hide-sm" aria-hidden="true"><img class="walk" src="images/brand/seed-espresso.png" alt="" width="64" height="69"><span class="mono">switch to see the rest →</span></div>
</section>

<section class="finish">
  <div class="finish-head reveal"><p class="mono kicker">(04) — THE FINISH</p><h2 class="serif">Finished <em>properly</em></h2></div>
  <div class="finish-grid">
    <figure class="reveal"><div class="clip"><img src="images/brand/label-neck.jpg" alt="Woven DSPRA Scatteredseed neck label inside a white tee" width="620" height="840" loading="lazy"></div>
      <figcaption><p class="mono">01 / INSIDE THE COLLAR</p><p class="serif">Woven neck label</p><p>Ivory weave, charcoal border, black DSPRA / SCATTEREDSEED wordmark.</p></figcaption></figure>
    <figure class="reveal"><div class="clip"><img src="images/brand/label-tag.jpg" alt="Dark DSPRA Scatteredseed hang tag on a black tee" width="620" height="840" loading="lazy"></div>
      <figcaption><p class="mono">02 / ON THE CORD</p><p class="serif">Hang tag</p><p>Dark matte card, ivory lettering, black cotton cord.</p></figcaption></figure>
  </div>
</section>

<section class="seed glow-bg" id="seed">
  <p class="mono kicker reveal">(05) — ABOUT</p>
  <h2 class="serif reveal">Scattered<em>seed</em></h2>
  <div class="about-copy reveal">
    <p class="serif lead">I’m of Ghanaian heritage and grew up in London. DSPRA comes from <em>diaspora</em>, and this brand is for everyone who has been scattered around the world from home: seeds carried far from where they started, that took root anyway.</p>
    <p>Each portrait shines a light on seeds that grew into something extraordinary, whether they’re home-grown or from the diaspora: flag designers, astronauts, revolutionaries and record breakers. And on all of us still growing.</p>
    <p>I’ve always had a flair for fashion and a love of photography. These tees bring my two passions together with my love of Black culture, and of strength and growth in the face of adversity.</p>
    <p><strong>High quality, but affordable:</strong> heavyweight 240 gsm cotton, printed to order, £45.</p>
  </div>
  <div class="mascot-intro">
    <p class="mono kicker reveal">MEET THE MASCOTS</p>
    <p class="reveal">Rounded seed, small scar, straight face. They’re keeping an eye on things.</p>
  </div>
  <div class="seed-row">
    <div class="bean-wrap reveal"><span class="bubble" style="left:50%;margin-left:-40px">boing.</span><img class="bean" src="images/brand/seed-espresso.png" alt="Scatteredseed in espresso" width="400" height="432" loading="lazy"><p class="mono">espresso</p></div>
    <div class="bean-wrap spin reveal"><span class="bubble" style="left:50%;margin-left:-40px">wheee.</span><img class="bean" src="images/brand/seed-graphite.png" alt="Scatteredseed in graphite" width="400" height="434" loading="lazy"><p class="mono">graphite</p></div>
    <div class="bean-wrap wobble reveal"><span class="bubble" style="left:50%;margin-left:-40px">…what.</span><img class="bean" src="images/brand/seed-line-ink.png" alt="Scatteredseed as a line drawing" loading="lazy"><p class="mono">line drawing</p></div>
  </div>
  <p class="mono seed-hint">(hover or tap each one)</p>
</section>
</main>
{footer('')}
{scripts('', 'home.js')}
</body>
</html>
'''
open(os.path.join(SITE, 'index.html'), 'w').write(home)

# =====================================================================  PRODUCT PAGES
for p in products:
    r = '../../'
    others = [q for q in products if q['slug'] != p['slug']][:4]
    more = ''.join(f'''<a class="card reveal" href="{r}tees/{q['slug']}/"><div class="card-img"><img class="art" src="{r}images/art/{q['slug']}.jpg" alt="DSPRA portrait print of {E(q['name'])}" width="760" height="1325" loading="lazy"></div><div class="card-meta mono"><span>No. {q['no']}</span><span>£45</span></div><p class="card-name">{E(q['name'])}</p></a>''' for q in others)
    page = head(f"{p['name']} portrait tee — DSPRA / Scatteredseed",
                f"Oversized heavyweight tee printed with a portrait of {p['name']}, {p['role'].lower()}. £45, printed to order in the UK.",
                r, f'<link rel="stylesheet" href="{r}css/product.css">', og_img=f"images/art/{p['slug']}.jpg") + f'''
<body class="product" data-slug="{p['slug']}">
<a class="skip" href="#buy">Skip to buying options</a>
{nav(r, dark=True)}
<main class="pdp">
  <div class="gallery" id="gallery" aria-label="Photos"></div>
  <div class="buy" id="buy">
    <p class="mono crumbs"><a href="{r}#collection">shop</a> / collection 01 / No. {p['no']}</p>
    <h1 class="serif">{E(p['name'])}</h1>
    <p class="role">{E(p['role'])}</p>
    <p class="mono price">£45.00</p>
    <fieldset><legend class="mono">colour — <span id="colour-name">Tee white</span></legend><div class="opts" id="colours"></div></fieldset>
    <fieldset><legend class="mono">size — <span id="size-name">M</span></legend><div class="opts sizes" id="sizes"></div>
      <p class="mono hint">Oversized and cropped by design. Chest measurements in size &amp; fit below.</p></fieldset>
    <button class="cta" type="button" id="add"><span class="cta-main"><span id="add-label">Add to bag</span><span>£45</span></span><span class="cta-arrow">{ARROW}</span></button>
    <p class="mono hint">Printed to order in the UK · dispatched in 3–5 working days · UK Tracked 48 £3.95</p>
    <div class="acc">
      <details open><summary class="mono">the story</summary><p>{E(p['story'])}</p></details>
      <details><summary class="mono">details</summary><p>AWDis Boxy Cropped 240 T<br>100% cotton, 240 gsm<br>Centred colour portrait, direct-to-garment print<br>Woven DSPRA neck label and hang tag</p></details>
      <details id="size-guide"><summary class="mono">size &amp; fit</summary><table class="mono size-table"><caption class="visually-hidden">Chest measurements</caption><thead><tr><th scope="col">Size</th><th scope="col">Chest (approx.)</th></tr></thead><tbody><tr><td>XS</td><td>32 in</td></tr><tr><td>S</td><td>36 in</td></tr><tr><td>M</td><td>40 in</td></tr><tr><td>L</td><td>44 in</td></tr><tr><td>XL</td><td>48 in</td></tr><tr><td>2XL</td><td>52 in</td></tr></tbody></table></details>
      <details><summary class="mono">shipping &amp; returns</summary><p>Each tee is printed when you order it, then dispatched in 3–5 working days.<br>UK: Royal Mail Tracked 48 £3.95, Tracked 24 £5.95.<br>Europe £9.95 · USA £10.95, tracked.<br><a href="{r}help/#returns">Returns policy</a></p></details>
    </div>
  </div>
</main>
<section class="more">
  <div class="more-head"><h2 class="serif">More from Collection 01</h2><a class="mono" href="{r}#collection">view all 07 →</a></div>
  <div class="more-grid">{more}</div>
</section>
{footer(r)}
{scripts(r, 'product.js')}
</body>
</html>
'''
    os.makedirs(os.path.join(SITE, 'tees', p['slug']), exist_ok=True)
    open(os.path.join(SITE, 'tees', p['slug'], 'index.html'), 'w').write(page)

# =====================================================================  CHECKOUT
r = '../'
checkout = head('Checkout — DSPRA / Scatteredseed', 'Secure checkout for DSPRA portrait tees.', r,
                f'<link rel="stylesheet" href="{r}css/checkout.css"><meta name="robots" content="noindex">') + f'''
<body class="checkout">
<div id="app" class="co"></div>
<noscript><p style="padding:40px;font-family:sans-serif">Checkout needs JavaScript switched on.</p></noscript>
{scripts(r, 'checkout.js')}
</body>
</html>
'''
os.makedirs(os.path.join(SITE, 'checkout'), exist_ok=True)
open(os.path.join(SITE, 'checkout', 'index.html'), 'w').write(checkout)

# =====================================================================  HELP
helpp = head('Help — shipping, returns, sizes and contact — DSPRA / Scatteredseed', 'Shipping, returns, size guide and contact details for DSPRA.', r,
             f'<link rel="stylesheet" href="{r}css/product.css">') + f'''
<body class="help">
{nav(r, dark=True)}
<main class="help-main">
  <h1 class="serif">Help</h1>
  <section id="shipping"><h2 class="mono">SHIPPING</h2>
    <p>Every tee is printed to order in the UK by our print partner, then dispatched within 3–5 working days. You’ll get a tracking link by email.</p>
    <table class="mono size-table"><thead><tr><th scope="col">Destination</th><th scope="col">Service</th><th scope="col">Price</th></tr></thead><tbody>
      <tr><td>United Kingdom</td><td>Royal Mail Tracked 48</td><td>£3.95</td></tr>
      <tr><td>United Kingdom</td><td>Royal Mail Tracked 24</td><td>£5.95</td></tr>
      <tr><td>Ireland, France, Germany, Netherlands</td><td>International Tracked</td><td>£9.95</td></tr>
      <tr><td>United States</td><td>USPS Tracked</td><td>£10.95</td></tr></tbody></table>
  </section>
  <section id="returns"><h2 class="mono">RETURNS</h2>
    <p>[YOUR RETURNS POLICY — to confirm before launch.] Under UK law you can usually cancel an online order within 14 days of receiving it. If a tee arrives faulty or misprinted, email us with a photo and we’ll replace it.</p>
  </section>
  <section id="size-guide"><h2 class="mono">SIZE GUIDE</h2>
    <p>The AWDis Boxy Cropped 240 T is oversized and cropped by design.</p>
    <table class="mono size-table"><thead><tr><th scope="col">Size</th><th scope="col">Chest (approx.)</th></tr></thead><tbody><tr><td>XS</td><td>32 in</td></tr><tr><td>S</td><td>36 in</td></tr><tr><td>M</td><td>40 in</td></tr><tr><td>L</td><td>44 in</td></tr><tr><td>XL</td><td>48 in</td></tr><tr><td>2XL</td><td>52 in</td></tr></tbody></table>
  </section>
  <section id="contact"><h2 class="mono">CONTACT</h2>
    <p>Email <a href="mailto:hello@example.com">[YOUR EMAIL ADDRESS]</a>. We reply within two working days.</p>
  </section>
</main>
{footer(r)}
{scripts(r)}
</body>
</html>
'''
os.makedirs(os.path.join(SITE, 'help'), exist_ok=True)
open(os.path.join(SITE, 'help', 'index.html'), 'w').write(helpp)

# =====================================================================  PRIVACY
PRIVACY_UPDATED = '1 December 2026'
privacy = head('Privacy policy — DSPRA / Scatteredseed', 'How DSPRA / Scatteredseed collects, uses and protects your personal data.', r,
               f'<link rel="stylesheet" href="{r}css/product.css">') + f'''
<body class="help">
{nav(r, dark=True)}
<main class="help-main privacy">
  <h1 class="serif">Privacy policy</h1>
  <p class="mono" style="font-size:12px;color:var(--muted)">Last updated {PRIVACY_UPDATED}</p>

  <section><h2 class="mono">WHO WE ARE</h2>
    <p>DSPRA / Scatteredseed (“we”, “us”) sells portrait tees through this website. The business is run by [LEGAL NAME OR COMPANY NAME, AND COMPANY NUMBER IF ANY], [REGISTERED ADDRESS]. We are the data controller for the personal data described here.</p>
    <p>Questions about your data: email <a href="mailto:privacy@example.com">[PRIVACY EMAIL ADDRESS]</a>.</p>
  </section>

  <section><h2 class="mono">WHAT WE COLLECT AND WHY</h2>
    <table class="mono size-table privacy-table"><thead><tr><th scope="col">Data</th><th scope="col">Why</th><th scope="col">Lawful basis</th></tr></thead><tbody>
      <tr><td>Name, email, delivery address, phone (optional), what you ordered</td><td>To make, ship and support your order, and send receipts and tracking</td><td>Contract</td></tr>
      <tr><td>Payment details</td><td>To take payment. Card details go straight to Stripe; we never see or store your full card number</td><td>Contract</td></tr>
      <tr><td>Order and payment records</td><td>Tax and accounting</td><td>Legal obligation</td></tr>
      <tr><td>Email address for “drop 02” updates</td><td>To tell you about new releases. Every email has an unsubscribe link</td><td>Consent</td></tr>
      <tr><td>Messages you send us</td><td>To reply and help you</td><td>Legitimate interests</td></tr>
      <tr><td>Technical data our host records (IP address, browser, pages requested)</td><td>To keep the site secure and working</td><td>Legitimate interests</td></tr>
    </tbody></table>
    <p>We don’t use advertising or analytics cookies, and we don’t sell your data.</p>
  </section>

  <section><h2 class="mono">WHO WE SHARE IT WITH</h2>
    <p>Only the services we need to run the shop, each bound by contract to protect your data:</p>
    <ul>
      <li><strong>Inkthreadable</strong> (UK) prints and ships your order. They receive your name, delivery address, email and phone number.</li>
      <li><strong>Royal Mail</strong> and other carriers deliver it and send tracking updates.</li>
      <li><strong>Stripe</strong> processes payments and checks for fraud. For fraud prevention Stripe also acts as a controller in its own right; see <a href="https://stripe.com/gb/privacy">Stripe’s privacy policy</a>.</li>
      <li><strong>Netlify</strong> hosts this website and stores “drop 02” sign-ups.</li>
      <li><strong>Google Fonts</strong> serves the site’s typefaces, so your browser sends your IP address to Google when a page loads.</li>
      <li><strong>[EMAIL PROVIDER]</strong> handles email we send and receive.</li>
    </ul>
    <p>Some of these providers process data outside the UK, including in the United States. Where they do, the transfer is protected by UK adequacy regulations (including the UK–US data bridge) or the UK International Data Transfer Agreement or Addendum.</p>
  </section>

  <section><h2 class="mono">HOW LONG WE KEEP IT</h2>
    <ul>
      <li>Order and payment records: 6 years after the end of the financial year, as UK tax law requires.</li>
      <li>“Drop 02” sign-ups: until you unsubscribe.</li>
      <li>Messages: up to 2 years after the conversation ends.</li>
    </ul>
  </section>

  <section id="cookies"><h2 class="mono">COOKIES AND STORAGE ON YOUR DEVICE</h2>
    <p>We don’t set tracking cookies. To make the shop work, your browser stores two things on your own device:</p>
    <ul>
      <li><strong>Your bag</strong> (what you’ve added, in local storage) so it’s still there when you come back.</li>
      <li><strong>Your last order summary</strong> (in session storage, cleared when you close the tab) to show the thank-you page.</li>
    </ul>
    <p>These are strictly necessary for the service you asked for, so they don’t need consent. Stripe may set its own cookies on its payment pages to prevent fraud.</p>
  </section>

  <section><h2 class="mono">YOUR RIGHTS</h2>
    <p>You can ask us to: see the data we hold about you; correct it; delete it; restrict or object to how we use it; and give it to you in a portable format. Where we rely on consent, you can withdraw it at any time. Email <a href="mailto:privacy@example.com">[PRIVACY EMAIL ADDRESS]</a> and we’ll reply within one month.</p>
    <p>If you’re unhappy with how we’ve handled your data, you can complain to the Information Commissioner’s Office: <a href="https://ico.org.uk/make-a-complaint/">ico.org.uk/make-a-complaint</a> or 0303 123 1113. We’d appreciate the chance to put it right first.</p>
  </section>

  <section><h2 class="mono">SECURITY</h2>
    <p>The site is served only over HTTPS. Payments are handled by Stripe, which is certified to the PCI DSS standard. Access to order data is limited to the people who need it to fulfil your order.</p>
  </section>

  <section><h2 class="mono">CHILDREN</h2>
    <p>This shop isn’t aimed at children under 13, and we don’t knowingly collect their data.</p>
  </section>

  <section><h2 class="mono">CHANGES</h2>
    <p>If we change this policy we’ll update the date at the top. Significant changes will be shown on the site.</p>
  </section>
</main>
{footer(r)}
{scripts(r)}
</body>
</html>
'''
os.makedirs(os.path.join(SITE, 'privacy'), exist_ok=True)
open(os.path.join(SITE, 'privacy', 'index.html'), 'w').write(privacy)

# 404
open(os.path.join(SITE, '404.html'), 'w').write(head('Not found — DSPRA', 'Page not found.', '/') + f'''
<body style="background:var(--ivory)">
{nav('/')}
<main style="min-height:70vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;text-align:center;padding:40px 16px">
  <div class="bean-wrap wobble" style="width:160px"><img class="bean" src="/images/brand/seed-espresso.png" alt="Scatteredseed looking unimpressed"></div>
  <h1 class="serif" style="margin:0;font-weight:400;font-size:clamp(40px,6vw,72px)">This seed didn’t grow.</h1>
  <a class="btn" href="/">back to the shop →</a>
</main>
{scripts('/')}
</body>
</html>
''')
print('built', len(products), 'products,', len(LOOKS['women']), 'women,', len(LOOKS['men']), 'men')
