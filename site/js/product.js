/* DSPRA product page: colour + size, gallery, add to bag */
(function () {
  const D = window.DSPRA;
  document.addEventListener('DOMContentLoaded', () => {
    const slug = document.body.dataset.slug;
    const p = D.find(slug);
    const root = '../../';
    const q = new URLSearchParams(location.search);
    let colour = q.get('colour') === 'black' ? 'black' : 'white';
    let size = 'M';

    const gal = document.getElementById('gallery');
    const looks = D.looksFor(slug);
    function paintGallery() {
      const shots = D.TEE_SHOTS[slug] || {};
      const items = [];
      if (shots[colour]) items.push({ src: shots[colour], cls: 'wide', alt: D.COLOURS[colour].label + ' oversized tee with the ' + p.name + ' portrait print' });
      looks.filter((l) => l.colour === colour).forEach((l) => items.push({ src: l.img, cls: 'look', alt: 'Model wearing the ' + p.name + ' tee in ' + D.COLOURS[colour].label.toLowerCase(), cap: 'worn in ' + D.COLOURS[colour].label.toLowerCase() }));
      items.push({ src: p.art, cls: 'art', alt: 'The ' + p.name + ' portrait artwork as printed', cap: 'the print, up to 32 × 50 cm' });
      looks.filter((l) => l.colour !== colour).forEach((l) => items.push({ src: l.img, cls: 'look', alt: 'Model wearing the ' + p.name + ' tee in ' + l.colour, cap: 'worn in ' + D.COLOURS[l.colour].label.toLowerCase() }));
      gal.innerHTML = items.map((it, i) => '<figure class="' + it.cls + ' gallery-in" style="animation-delay:' + (i * 0.05).toFixed(2) + 's"><img src="' + root + it.src + '" alt="' + it.alt + '"' + (i > 1 ? ' loading="lazy"' : '') + '>' + (it.cap ? '<figcaption>' + it.cap + '</figcaption>' : '') + '</figure>').join('');
    }

    const colEl = document.getElementById('colours');
    const sizeEl = document.getElementById('sizes');
    function paintOpts() {
      colEl.innerHTML = Object.keys(D.COLOURS).map((c) => '<button type="button" class="opt" data-c="' + c + '" aria-pressed="' + (c === colour) + '"><span class="swatch" style="background:' + D.COLOURS[c].hex + '"></span>' + D.COLOURS[c].label + '</button>').join('');
      sizeEl.innerHTML = D.SIZES.map(([s, chest]) => '<button type="button" class="opt" data-s="' + s + '" aria-pressed="' + (s === size) + '" aria-label="' + s + ', chest about ' + chest + ' inches">' + s + '</button>').join('');
      document.getElementById('colour-name').textContent = D.COLOURS[colour].label;
      document.getElementById('size-name').textContent = size;
    }
    colEl.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (!b || b.dataset.c === colour) return; colour = b.dataset.c; paintOpts(); paintGallery(); });
    sizeEl.addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (!b) return; size = b.dataset.s; paintOpts(); });

    document.getElementById('add').addEventListener('click', () => {
      D.bag.add(slug, colour, size);
      document.getElementById('add-label').textContent = 'Added ✓ — add another?';
      D.toast('Added: ' + p.name + ' · ' + D.COLOURS[colour].label + ' · ' + size + ' <a href="' + root + 'checkout/">checkout →</a>');
    });

    paintOpts(); paintGallery();
  });
})();
