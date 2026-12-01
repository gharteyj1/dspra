# DSPRA / Scatteredseed — website

Plain HTML, CSS and JavaScript. There is no build step, so Netlify can publish this folder as it is.

## Put it live on Netlify (about 2 minutes)

1. Unzip `dspra-site.zip`. You get a folder called `dspra-site`.
2. Go to <https://app.netlify.com/drop> and sign in.
3. Drag the **`dspra-site` folder** onto the page.
4. Netlify gives you a link like `https://something.netlify.app`. That's the live site.
5. To use your own domain: **Site configuration → Domain management → Add a domain**.

To update the site later: open the site in Netlify, then **Deploys**, and drag the updated folder onto the deploy area.

## What's in the folder

| Path | What it is |
|---|---|
| `index.html` | Home page: DSPRA intro, collection, lookbook, finish, mascot, sign-up |
| `tees/<name>/index.html` | One page per portrait tee (7) |
| `checkout/index.html` | Bag → delivery details → payment → thank you |
| `help/index.html` | Shipping, returns, size guide, contact |
| `404.html` | "This seed didn't grow" page |
| `js/data.js` | **Products, prices, lookbook and delivery prices.** Edit here. |
| `js/site.js` | Bag, cursor, scroll reveals, sign-up form |
| `js/home.js` | Hero animation, Netflix-style scroll, lookbook tabs |
| `js/product.js` | Colour and size picker, add to bag |
| `js/checkout.js` | Checkout steps and the mock Stripe payment |
| `css/` | Styles |
| `images/` | Artwork, tee photos, lookbook, brand assets |
| `netlify.toml` | Netlify settings (security headers, caching) |

## Before you launch: things to fill in

- **Contact email:** in `help/index.html`, replace `[YOUR EMAIL ADDRESS]` and `hello@example.com`.
- **Returns policy:** in `help/index.html`, replace `[YOUR RETURNS POLICY]`.
- **Instagram and TikTok links:** in the footer. Search the files for `instagram.com/` and `tiktok.com/`.
- **Prices:** `PRICE` (tee price) and `SHIPPING` (delivery prices) in `js/data.js`. The pages show £45 and the delivery prices in a few places too. Search for `£45` and `£3.95`.

## The "drop 02" email sign-up

This already works on Netlify (Netlify Forms). Sign-ups appear in Netlify under **Forms → drop-02**. You can turn on email notifications there.

## Payments: mock now, real Stripe later

The checkout currently uses a **mock Stripe in test mode**, so no money is taken. Test cards:

- `4242 4242 4242 4242` succeeds
- `4000 0000 0000 0002` is declined
- `4000 0000 0000 9995` fails with insufficient funds

To take real payments, the simplest route is **Stripe Checkout**:

1. Create a Stripe account and get your secret key.
2. Add a small Netlify Function (`netlify/functions/create-checkout.js`). It turns the bag into a Stripe Checkout Session and returns its URL. Put the secret key in Netlify **environment variables**, never in the site files.
3. In `js/checkout.js`, change `doPay()` so it calls that function and sends the customer to the Stripe page it returns.
4. Point Stripe's success URL back to a thank-you page.

## Fulfilment with Inkthreadable

Inkthreadable takes orders from Shopify, WooCommerce and other platforms, by CSV, or through its API. With Stripe Checkout you can either:

- **Start manually:** paste each paid order into Inkthreadable, or upload a CSV of orders.
- **Automate later:** a Stripe webhook triggers a Netlify Function that creates the order through Inkthreadable's API.

The print files are the `DSPRA_<Name>_Inkthreadable.png` files from your artwork pack, not the web images in this folder.

## Notes

- **Bag storage:** the bag is saved in the visitor's own browser.
- **Fonts:** Bodoni Moda, IBM Plex Mono and Inter, loaded from Google Fonts.
- **Reduced motion:** visitors who have turned on "reduce motion" on their device get the site without animations.
- **Lookbook photos:** these are AI-generated styling mockups. Replace them with real photos of the actual prints before launch.
