// Smoke tests: the journeys that must never break. Run with `npm test`.
// Names follow Given / When / Then so they read as acceptance criteria.
// Tests tagged @live also run against the deployed site (npm run test:live).
const { test, expect } = require('@playwright/test');

const PAGES = ['/', '/tees/mae-jemison/', '/checkout/', '/help/', '/privacy/'];

async function noSideScroll(page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, 'page should not scroll sideways').toBeLessThanOrEqual(1);
}

function trackErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    // Google Fonts can be blocked on locked-down networks; that's not a site error.
    if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)|ERR_TUNNEL|ERR_NAME/.test(m.text() + (m.location().url || ''))) errors.push(m.text());
  });
  return errors;
}

test.describe('Every page', () => {
  for (const path of PAGES) {
    test(`Given ${path} When it loads Then it has a title, no script errors and no sideways scroll @live`, async ({ page }) => {
      const errors = trackErrors(page);
      const res = await page.goto(path);
      expect(res.status()).toBeLessThan(400);
      await expect(page).toHaveTitle(/DSPRA/);
      await noSideScroll(page);
      expect(errors).toEqual([]);
    });
  }

  test('Given a page that does not exist When visited Then the 404 page is shown @live', async ({ page }) => {
    test.skip(!process.env.BASE_URL, 'The 404 page is served by Netlify, not the local test server');
    const res = await page.goto('/no-such-page/');
    expect(res.status()).toBe(404);
    await expect(page.getByText('This seed didn’t grow.')).toBeVisible();
  });
});

test.describe('Home page', () => {
  test('Given the home page When it loads Then the DSPRA wordmark draws in and the collection shows 7 portraits @live', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#tilt svg.mark')).toBeVisible();
    await expect(page.locator('.grid-collection a.card[href^="tees/"]')).toHaveCount(7);
  });

  test('Given the lookbook When I choose "men" Then the men’s looks show and the women’s hide', async ({ page }) => {
    await page.goto('/');
    await page.locator('#lookbook').scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: /^men/ }).click();
    await expect(page.locator('[data-group="men"]')).toBeVisible();
    await expect(page.locator('[data-group="women"]')).toBeHidden();
  });

  test('Given the footer When I look for the privacy policy Then there is a working link to it @live', async ({ page }) => {
    await page.goto('/');
    await page.locator('footer').getByRole('link', { name: 'privacy policy' }).click();
    await expect(page.getByRole('heading', { name: 'Privacy policy' })).toBeVisible();
    await expect(page.getByRole('link', { name: /ico\.org\.uk/ })).toBeVisible();
  });
});

test.describe('Buying a tee', () => {
  test('Given a product page When I pick black, size L and add to bag Then the bag count goes up', async ({ page }) => {
    await page.goto('/tees/mae-jemison/');
    await page.getByRole('button', { name: 'Ink black' }).click();
    await page.getByRole('button', { name: /^L, chest/ }).click();
    await page.locator('#add').click();
    await expect(page.locator('[data-bag-count]').first()).toHaveText('1');
    await expect(page.locator('#colour-name')).toHaveText('Ink black');
  });

  test('Given an empty bag When I open checkout Then I am told the bag is empty', async ({ page }) => {
    await page.goto('/checkout/');
    await expect(page.getByRole('heading', { name: /Your bag is/ })).toBeVisible();
  });

  test('Given a tee in my bag When I submit delivery details with mistakes Then each problem is explained', async ({ page }) => {
    await page.goto('/tees/thomas-sankara/');
    await page.locator('#add').click();
    await page.goto('/checkout/');
    await page.locator('#to-pay').click();
    await expect(page.locator('#alert')).toContainText('There are 5 problems');
    await page.fill('#ck-postcode', 'NOT A POSTCODE');
    await page.locator('#ck-postcode').blur();
    await expect(page.locator('#err-postcode')).toContainText('full UK postcode');
  });

  test('Given valid details When the card is declined and then a good card is used Then the order is confirmed and the bag is emptied', async ({ page }) => {
    test.setTimeout(60_000);
    await page.goto('/tees/tegla-loroupe/');
    await page.locator('#add').click();
    await page.goto('/checkout/');
    await page.fill('#ck-email', 'test.buyer@example.com');
    await page.fill('#ck-name', 'Kwame Mensah');
    await page.fill('#ck-line1', '12 Windmill Street');
    await page.fill('#ck-city', 'Gravesend');
    await page.fill('#ck-postcode', 'DA11 0AA');
    await page.locator('[data-m="rm24"]').click();
    await expect(page.locator('#sum')).toContainText('£50.95');
    await page.locator('#to-pay').click();

    await page.fill('#ck-cnum', '4000000000000002');
    await page.fill('#ck-exp', '1230');
    await page.fill('#ck-cvc', '123');
    await page.fill('#ck-cname', 'Kwame Mensah');
    await page.locator('#pay').click();
    await expect(page.getByText('Your card was declined.')).toBeVisible({ timeout: 10_000 });

    await page.fill('#ck-cnum', '4242424242424242');
    await page.fill('#ck-exp', '1230');
    await page.fill('#ck-cvc', '123');
    await page.fill('#ck-cname', 'Kwame Mensah');
    await page.locator('#pay').click();
    await expect(page.getByRole('heading', { name: /Thank/ })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText('Royal Mail Tracked 24')).toBeVisible();
    const bag = await page.evaluate(() => localStorage.getItem('dspra-bag-v1'));
    expect(bag).toBe('[]');
  });
});

test.describe('Security headers (live only)', () => {
  test('Given the deployed site When the home page is fetched Then the security headers are set @live', async ({ request }) => {
    test.skip(!process.env.BASE_URL, 'Headers come from Netlify, not the local test server');
    const res = await request.get('/');
    const h = res.headers();
    expect(h['content-security-policy']).toContain("default-src 'self'");
    expect(h['x-frame-options']).toBe('DENY');
    expect(h['x-content-type-options']).toBe('nosniff');
    expect(h['strict-transport-security']).toContain('max-age=');
  });
});
