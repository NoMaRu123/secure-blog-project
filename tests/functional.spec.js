// Functional tests built from the use case descriptions (normal, alternate and exception flows).
const { test, expect } = require('@playwright/test');
const { login, logout, unique } = require('./helpers');

test.describe('UC-1 Register Account', () => {
  test('TC-1.1 normal: new user registers and is sent to log in', async ({ page }) => {
    await page.goto('/register');
    await page.fill('#username', unique('user'));
    await page.fill('#email', unique('mail') + '@example.com');
    await page.fill('#password', 'Passw0rd!');
    await page.click('main button:has-text("Create account")');
    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator('#notice')).toContainText('Account created');
  });

  test('TC-1.2 exception: username already taken', async ({ page }) => {
    await page.goto('/register');
    await page.fill('#username', 'alice');
    await page.fill('#email', unique('mail') + '@example.com');
    await page.fill('#password', 'Passw0rd!');
    await page.click('main button:has-text("Create account")');
    await expect(page.locator('.error')).toContainText('username is taken');
  });

  test('TC-1.3 exception: email already registered', async ({ page }) => {
    await page.goto('/register');
    await page.fill('#username', unique('user'));
    await page.fill('#email', 'alice@example.com');
    await page.fill('#password', 'Passw0rd!');
    await page.click('main button:has-text("Create account")');
    await expect(page.locator('.error')).toContainText('email is already registered');
  });
});

test.describe('UC-2 Log In', () => {
  test('TC-2.1 normal: correct details log the user in', async ({ page }) => {
    await login(page, 'alice', 'Alice123!');
    await expect(page.locator('header')).toContainText('alice');
    await expect(page.locator('#notice')).toContainText('Welcome back alice');
  });

  test('TC-2.2 exception: wrong password shows a generic error', async ({ page }) => {
    await login(page, 'alice', 'wrong-password');
    await expect(page.locator('.error')).toHaveText('Invalid username or password.');
    await expect(page.locator('header')).toContainText('Log in');
  });

  test('TC-2.3 alternate: user logs out', async ({ page }) => {
    await login(page, 'alice', 'Alice123!');
    await logout(page);
  });
});

test.describe('UC-3 Search Posts', () => {
  test('TC-3.1 normal: matching posts are listed', async ({ page }) => {
    await page.goto('/?q=study');
    await expect(page.locator('main')).toContainText("Bob's study tips");
  });

  test('TC-3.2 alternate: no match shows a message', async ({ page }) => {
    await page.goto('/?q=nothingmatchesthis');
    await expect(page.locator('main')).toContainText('No posts found.');
  });
});

test.describe('UC-4 Create Post', () => {
  test('TC-4.1 normal: logged-in user publishes a post', async ({ page }) => {
    await login(page, 'alice', 'Alice123!');
    await page.goto('/posts/new');
    const title = unique('Test post ');
    await page.fill('#title', title);
    await page.fill('#body', 'Body text written by Playwright.');
    await page.click('main button:has-text("Save")');
    await expect(page.locator('h1')).toHaveText(title);
  });

  test('TC-4.2 exception: visitor who is not logged in is sent to log in', async ({ page }) => {
    await page.goto('/posts/new');
    await expect(page).toHaveURL(/\/login/);
  });
});

test.describe('UC-5 Manage Post', () => {
  test('TC-5.1 normal: owner edits their own post', async ({ page }) => {
    await login(page, 'alice', 'Alice123!');
    await page.goto('/posts/1/edit');
    await page.fill('#body', 'Edited by the owner.');
    await page.click('main button:has-text("Save")');
    await expect(page.locator('.body')).toHaveText('Edited by the owner.');
    await expect(page.locator('.meta').first()).toContainText('(edited)');
  });

  test('TC-5.2 alternate: admin deletes another user\'s post', async ({ page }) => {
    await login(page, 'bob', 'Bob123!');
    await page.goto('/posts/new');
    const title = unique('Bob temp ');
    await page.fill('#title', title);
    await page.fill('#body', 'To be removed by admin.');
    await page.click('main button:has-text("Save")');
    const url = page.url();
    await logout(page);
    await login(page, 'admin', 'Admin123!');
    await page.goto(url);
    await page.click('article button:has-text("Delete")');
    await expect(page.locator('#notice')).toContainText('Post deleted');
    await expect(page.locator('main')).not.toContainText(title);
  });

  test('TC-5.3 exception: user cannot edit someone else\'s post', async ({ page }) => {
    await login(page, 'bob', 'Bob123!');
    const response = await page.goto('/posts/1/edit');
    expect(response.status()).toBe(403);
    await expect(page.locator('main')).toContainText('not allowed');
  });
});

test.describe('UC-6 Add Comment', () => {
  test('TC-6.1 normal: logged-in user adds a comment', async ({ page }) => {
    await login(page, 'bob', 'Bob123!');
    await page.goto('/posts/1');
    const text = unique('Nice post ');
    await page.fill('#comment', text);
    await page.click('main button:has-text("Post comment")');
    await expect(page.locator('.comment').last()).toContainText(text);
  });

  test('TC-6.2 exception: visitor is asked to log in to comment', async ({ page }) => {
    await page.goto('/posts/1');
    await expect(page.locator('main')).toContainText('Log in to comment');
    await expect(page.locator('#comment')).toHaveCount(0);
  });
});

test.describe('UC-7 Delete Account', () => {
  test('TC-7.1 normal: user deletes their account and can no longer log in', async ({ page }) => {
    const name = unique('temp');
    await page.goto('/register');
    await page.fill('#username', name);
    await page.fill('#email', name + '@example.com');
    await page.fill('#password', 'Passw0rd!');
    await page.click('main button:has-text("Create account")');
    await login(page, name, 'Passw0rd!');
    await page.goto('/account');
    await page.click('main button:has-text("Delete my account")');
    await expect(page.locator('#notice')).toContainText('account was deleted');
    await login(page, name, 'Passw0rd!');
    await expect(page.locator('.error')).toBeVisible();
  });
});

test.describe('UC-8 View Security Logs (secure branch)', () => {
  test.beforeEach(async ({ request }) => {
    const res = await request.get('/admin/logs');
    test.skip(res.status() === 404, 'Monitoring page only exists on the secure branch');
  });

  test('TC-8.1 normal: admin sees the monitoring page', async ({ page }) => {
    await login(page, 'admin', 'Admin123!');
    await page.goto('/admin/logs');
    await expect(page.locator('h1')).toHaveText('Security monitoring');
    await expect(page.locator('main')).toContainText('LOGIN_SUCCESS');
  });

  test('TC-8.2 exception: normal user is refused', async ({ page }) => {
    await login(page, 'alice', 'Alice123!');
    const response = await page.goto('/admin/logs');
    expect(response.status()).toBe(403);
  });

  test('TC-8.3 alternate: 5 failed logins raise a brute-force alert', async ({ page }) => {
    for (let i = 0; i < 5; i++) await login(page, 'bob', 'wrong' + i);
    await login(page, 'admin', 'Admin123!');
    await page.goto('/admin/logs');
    await expect(page.locator('main')).toContainText('BRUTE_FORCE_SUSPECTED');
  });
});
