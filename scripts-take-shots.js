import http from 'node:http';
import handler from 'serve-handler';
import { chromium } from 'playwright-core';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const PORT = 3456;
const server = http.createServer((req, res) => {
  return handler(req, res, { public: 'game' });
});

server.listen(PORT, async () => {
  console.log(`Server listening on http://localhost:${PORT}`);
  
  const browser = await chromium.launch({
    executablePath: '/root/.cache/ms-playwright/chromium-1208/chrome-linux64/chrome',
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--headless=new', '--no-sandbox']
  });

  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();

  mkdirSync('screenshots', { recursive: true });

  try {
    console.log('Navigating to game...');
    await page.goto(`http://localhost:${PORT}/index.html`);
    await page.waitForTimeout(500);

    // 1. Title screenshot
    console.log('Taking 1-title.jpg...');
    const buf1 = await page.screenshot({ type: 'jpeg', quality: 90 });
    writeFileSync('screenshots/1-title.jpg', buf1);

    // Click PLAY GAME
    console.log('Starting game...');
    await page.click('canvas', { position: { x: 575, y: 525 } });
    await page.waitForTimeout(600);

    // 2. Play screenshot (with some differences found)
    console.log('Taking 2-play.jpg...');
    await page.click('canvas', { position: { x: 580 + 100, y: 60 + 60 } });
    await page.click('canvas', { position: { x: 580 + 160, y: 60 + 220 } });
    await page.waitForTimeout(300);
    const buf2 = await page.screenshot({ type: 'jpeg', quality: 90 });
    writeFileSync('screenshots/2-play.jpg', buf2);

    // 3. Found screenshot (more differences found)
    console.log('Taking 3-found.jpg...');
    await page.click('canvas', { position: { x: 580 + 250, y: 60 + 220 } });
    await page.click('canvas', { position: { x: 580 + 340, y: 60 + 220 } });
    await page.click('canvas', { position: { x: 580 + 90, y: 60 + 440 } });
    await page.waitForTimeout(300);
    const buf3 = await page.screenshot({ type: 'jpeg', quality: 90 });
    writeFileSync('screenshots/3-found.jpg', buf3);

    // 4. Late / Win screenshot
    console.log('Taking 4-late.jpg...');
    await page.click('canvas', { position: { x: 580 + 200, y: 60 + 440 } });
    await page.click('canvas', { position: { x: 580 + 310, y: 60 + 440 } });
    await page.waitForTimeout(600);
    const buf4 = await page.screenshot({ type: 'jpeg', quality: 90 });
    writeFileSync('screenshots/4-late.jpg', buf4);

    console.log('All screenshots captured successfully!');
  } catch (err) {
    console.error('Error capturing screenshots:', err);
  } finally {
    await browser.close();
    server.close();
    process.exit(0);
  }
});
