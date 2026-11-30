// Playwright settings: seeds a fresh database, starts the app on port 3100, then runs every test.
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  workers: 1,                       // one at a time, all tests share one database
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:3100',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node db/seed.js && node app.js',
    url: 'http://localhost:3100',
    reuseExistingServer: false,
    env: { PORT: '3100' },
  },
});
