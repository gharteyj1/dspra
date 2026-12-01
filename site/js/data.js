/* DSPRA / Scatteredseed — shop data.
   Edit prices, products and looks here; every page reads from this file. */
window.DSPRA = (function () {
  const PRICE = 45; // GBP per tee

  const PRODUCTS = [
    { no: '01', slug: 'theodosia-okoh', name: 'Theodosia Okoh', role: 'Designer of the Ghana flag', years: '1922–2015',
      story: 'Artist and teacher who designed the red, gold and green flag of Ghana for independence in 1957, with a black star at its centre.' },
    { no: '02', slug: 'mae-jemison', name: 'Mae Jemison', role: 'First African American woman in space', years: 'b. 1956',
      story: 'Physician and engineer. In September 1992 she flew aboard Space Shuttle Endeavour and became the first African American woman in space.' },
    { no: '03', slug: 'bernard-harris-jr', name: 'Bernard Harris Jr.', role: 'First African American to walk in space', years: 'b. 1956',
      story: 'Physician and NASA astronaut. On mission STS-63 in February 1995 he became the first African American to walk in space.' },
    { no: '04', slug: 'thomas-sankara', name: 'Thomas Sankara', role: 'President of Burkina Faso, 1983–87', years: '1949–1987',
      story: 'Led Upper Volta from 1983 and renamed it Burkina Faso, “land of upright people”, in 1984.' },
    { no: '05', slug: 'amilcar-cabral', name: 'Amílcar Cabral', role: 'Led Guinea-Bissau and Cape Verde to independence', years: '1924–1973',
      story: 'Agronomist, writer and leader of the liberation movement of Guinea-Bissau and Cape Verde. He was killed in January 1973, months before Guinea-Bissau declared independence.' },
    { no: '06', slug: 'tegla-loroupe', name: 'Tegla Loroupe', role: 'Marathon world-record holder', years: 'b. 1973',
      story: 'Kenyan distance runner and the first African woman to win the New York City Marathon, in 1994. She later set marathon world records and founded a peace foundation.' },
    { no: '07', slug: 'michael-taiwo-akinkunmi', name: 'Michael Taiwo Akinkunmi', role: 'Designer of the Nigerian flag', years: '1936–2023',
      story: 'Designed Nigeria’s green-white-green flag in 1958 while studying in London. It was adopted at independence in 1960.' }
  ];
  PRODUCTS.forEach((p) => { p.art = 'images/art/' + p.slug + '.jpg'; });

  // Studio shots of the tee itself, where we have them
  const TEE_SHOTS = {
    'mae-jemison': { white: 'images/tee/mae-jemison-white.jpg', black: 'images/tee/mae-jemison-black.jpg' },
    'theodosia-okoh': { white: 'images/tee/theodosia-okoh-white.jpg' }
  };

  // Lookbook: [file, portrait no., tee colour, outfit name, outfit detail]
  const W = [
    ['w1-1', '01', 'black'], ['w1-3', '06', 'black'], ['w01', '01', 'black', 'Pink pleats', 'Black tee / mini / pink bag'],
    ['w1-4', '05', 'white'], ['w1-5', '01', 'white'], ['w02', '02', 'white', 'Leather mini', 'White tee / cat-eyes / tall boots'],
    ['w1-6', '03', 'black'], ['w1-8', '06', 'black'], ['w03', '06', 'black', 'Pink accents', 'Black tee / wide-leg jeans / pink bag'],
    ['w2-2', '01', 'black'], ['w2-3', '06', 'black'], ['w04', '05', 'white', 'Cream tailoring', 'White tee / tan bag / gold hoops'],
    ['w2-4', '05', 'white'], ['w2-5', '01', 'white'], ['w05', '07', 'white', 'Pink tennis mini', 'White tee / pink micro bag'],
    ['w2-6', '03', 'black'], ['w2-7', '04', 'white'], ['w06', '03', 'black', 'Burgundy mini', 'Black tee / tall boots / top-handle bag'],
    ['w2-8', '01', 'black'], ['w07', '04', 'white', 'Denim and heels', 'White tee / jorts / red handbag'],
    ['w08', '01', 'black', 'Satin midi', 'Black tee / hoops / cream bag']
  ];
  const M = [
    ['m1-2', '04', 'black'], ['m1-5', '05', 'black'], ['m01', '03', 'white', 'Cap and denim', 'White tee / baggy denim / watch'],
    ['m1-6', '01', 'white'], ['m1-7', '06', 'black'], ['m02', '04', 'black', 'Black cargos', 'Black tee / beanie / silver jewellery'],
    ['m1-8', '03', 'white'], ['m2-1', '03', 'white'], ['m03', '02', 'white', 'Bucket hat & jorts', 'White tee / tinted shades / tote'],
    ['m2-2', '04', 'black'], ['m2-4', '01', 'black'], ['m04', '07', 'black', 'Pleats and loafers', 'Black tee / cream trousers / shades'],
    ['m2-6', '01', 'white'], ['m2-7', '01', 'black'], ['m05', '05', 'black', 'Olive utility', 'Black tee / tan cap / utility pouch'],
    ['m06', '01', 'white', 'Track trousers', 'White tee / dark sunglasses'],
    ['m07', '06', 'black', 'Stone denim', 'Black tee / beanie / leather pouch'],
    ['m08', '03', 'white', 'Chino shorts', 'White tee / burgundy cap / watch']
  ];
  const byNo = {}; PRODUCTS.forEach((p) => { byNo[p.no] = p; });
  const toLook = (r) => ({ img: 'images/looks/' + r[0] + '.jpg', product: byNo[r[1]], colour: r[2], title: r[3] || '', detail: r[4] || '' });
  const LOOKS = { women: W.map(toLook), men: M.map(toLook) };

  const SIZES = [['XS', 32], ['S', 36], ['M', 40], ['L', 44], ['XL', 48], ['2XL', 52]];
  const COLOURS = { white: { label: 'Tee white', hex: '#FFFFFF' }, black: { label: 'Ink black', hex: '#171517' } };

  // Delivery: Inkthreadable prints in the UK and ships from there. Prices are what the customer pays.
  const SHIPPING = {
    GB: [
      { id: 'rm48', name: 'Royal Mail Tracked 48', carrier: 'Royal Mail', note: '2–3 working days after dispatch', price: 3.95, transit: 2 },
      { id: 'rm24', name: 'Royal Mail Tracked 24', carrier: 'Royal Mail', note: 'Next working day after dispatch', price: 5.95, transit: 1 }
    ],
    EU: [{ id: 'eu', name: 'International Tracked', carrier: 'Royal Mail International', note: 'About 4–6 working days after dispatch', price: 9.95, transit: 5 }],
    US: [{ id: 'us', name: 'USPS Tracked', carrier: 'USPS', note: 'About 5–8 working days after dispatch', price: 10.95, transit: 7 }]
  };
  const COUNTRIES = { GB: 'United Kingdom', IE: 'Ireland', FR: 'France', DE: 'Germany', NL: 'Netherlands', US: 'United States' };
  const DISPATCH_DAYS = 5; // printed to order: 3–5 working days

  function find(slug) { return PRODUCTS.find((p) => p.slug === slug); }
  function looksFor(slug) { return LOOKS.women.concat(LOOKS.men).filter((l) => l.product.slug === slug); }

  return { PRICE, PRODUCTS, TEE_SHOTS, LOOKS, SIZES, COLOURS, SHIPPING, COUNTRIES, DISPATCH_DAYS, find, looksFor };
})();
