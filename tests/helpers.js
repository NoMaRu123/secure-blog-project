// Small helpers shared by the tests (DRY).
const { expect } = require('@playwright/test');

async function login(page, username, password) {
  await page.goto('/login');
  await page.fill('#username', username);
  await page.fill('#password', password);
  await page.click('main button:has-text("Log in")');
}

async function logout(page) {
  await page.click('header button:has-text("Log out")');
  await expect(page.locator('header')).toContainText('Log in');
}

// Collects any alert() boxes. An XSS payload that runs will show up here.
function watchDialogs(page) {
  const dialogs = [];
  page.on('dialog', async (d) => { dialogs.push(d.message()); await d.dismiss().catch(() => {}); });
  return dialogs;
}

const unique = (prefix) => prefix + Date.now().toString().slice(-6);

module.exports = { login, logout, watchDialogs, unique };
