// Security tests: each one tries a real attack. PASS = the app is protected.
// Expected: all pass on `secure`, the attack tests FAIL on `insecure` (that is the evidence).
const { test, expect } = require('@playwright/test');
const { login, watchDialogs } = require('./helpers');

test.describe('SQL injection', () => {
  test('SEC-1 login bypass with admin\' -- is refused', async ({ page }) => {
    await login(page, "admin' --", 'anything');
    await expect(page.locator('header')).not.toContainText('admin');
  });

  test('SEC-2 UNION search does not leak passwords', async ({ page }) => {
    await page.goto("/?q=" + encodeURIComponent("zzz' UNION SELECT id,id,username||' : '||password,email,created_at,NULL,role FROM users--"));
    await expect(page.locator('main')).not.toContainText('Admin123!');
  });
});

test.describe('Cross-site scripting', () => {
  test('SEC-3 reflected XSS in search does not run', async ({ page }) => {
    const dialogs = watchDialogs(page);
    await page.goto("/?q=" + encodeURIComponent("<script>alert(1)</script>"));
    await page.waitForTimeout(500);
    expect(dialogs).toEqual([]);
  });

  test('SEC-4 DOM-based XSS in the URL hash does not run', async ({ page }) => {
    const dialogs = watchDialogs(page);
    await page.goto("/#msg=" + encodeURIComponent("<img src=x onerror=alert('dom')>"));
    await page.waitForTimeout(500);
    expect(dialogs).toEqual([]);
  });

  test('SEC-5 stored XSS in a comment does not run', async ({ page }) => {
    const dialogs = watchDialogs(page);
    await login(page, 'bob', 'Bob123!');
    await page.goto('/posts/2');
    await page.fill('#comment', "<script>alert('stored')</script>");
    await page.click('main button:has-text("Post comment")');   // saves it, then reloads the post page
    await page.waitForURL(/\/posts\/2/);
    await page.waitForTimeout(500);
    expect(dialogs).toEqual([]);
  });
});

test.describe('Sensitive data exposure', () => {
  test('SEC-6 account page does not show the password', async ({ page }) => {
    await login(page, 'alice', 'Alice123!');
    await page.goto('/account');
    await expect(page.locator('main')).not.toContainText('Alice123!');
  });

  test('SEC-7 errors do not reveal stack traces or SQL', async ({ page }) => {
    await page.goto("/?q=" + encodeURIComponent("x'"));
    await expect(page.locator('body')).not.toContainText('SqliteError');
    await expect(page.locator('body')).not.toContainText('node_modules');
  });

  test('SEC-8 session cookie cannot be read by JavaScript (HttpOnly)', async ({ page, context }) => {
    await login(page, 'alice', 'Alice123!');
    const cookie = (await context.cookies()).find((c) => c.name === 'connect.sid');
    expect(cookie.httpOnly).toBe(true);
  });
});

test.describe('Extra protections (secure branch)', () => {
  test('SEC-9 form posted without a CSRF token is rejected', async ({ page }) => {
    await login(page, 'alice', 'Alice123!');
    const res = await page.request.post('/posts/1/comments', { form: { body: 'forged' } });
    expect(res.status()).toBe(403);
  });

  test('SEC-10 Content-Security-Policy header is sent', async ({ request }) => {
    const res = await request.get('/');
    expect(res.headers()['content-security-policy']).toContain("script-src 'self'");
  });
});
