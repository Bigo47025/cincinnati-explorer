// Takes the README screenshots with headless Chrome: node tests/shots.js [baseUrl]
const puppeteer = require('puppeteer-core'); const fs = require('fs');
const base = process.argv[2] || 'http://localhost:8811/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-gpu', '--hide-scrollbars'] });
  const p = await b.newPage(); await p.setViewport({ width: 1360, height: 1020, deviceScaleFactor: 1 });
  await p.goto(base, { waitUntil: 'networkidle0' }); await sleep(1500);
  await p.screenshot({ path: 'docs/screenshots/map.png' });
  await p.click('#grid'); await sleep(600);
  await p.screenshot({ path: 'docs/screenshots/density.png' });
  await p.click('#grid');
  await p.goto(base + '#w567780747', { waitUntil: 'networkidle0' }); await sleep(2500);
  await p.screenshot({ path: 'docs/screenshots/spot.png' });
  await p.setViewport({ width: 390, height: 800, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await p.goto(base, { waitUntil: 'networkidle0' }); await sleep(1500);
  await p.screenshot({ path: 'docs/screenshots/mobile.png' });
  await b.close();
})();
