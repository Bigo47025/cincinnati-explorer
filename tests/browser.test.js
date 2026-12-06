// Run: node tests/browser.test.js [baseUrl]   (needs puppeteer-core and Chrome; set CHROME to its path)
const puppeteer = require('puppeteer-core');
const base = process.argv[2] || 'http://localhost:8811/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fail = 0; const ok = (c, m) => { if (!c) { fail++; console.error('FAIL ' + m); } else console.log('ok   ' + m); };
(async () => {
  const b = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-gpu'] });
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 900 });
  const errors = [], failed = [];
  p.on('pageerror', e => errors.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  p.on('requestfailed', r => failed.push(r.url()));
  const res = await p.goto(base, { waitUntil: 'networkidle0' }); await sleep(1000);
  ok(res.status() === 200, 'page returns 200');
  ok(await p.$eval('#map', e => e.querySelectorAll('.leaflet-tile-loaded').length) > 3, 'map tiles loaded');
  const stat = () => p.evaluate(() => +document.querySelector('#stats .big-num b').textContent);
  const total = await stat(); ok(total > 300, 'stats panel shows ' + total + ' spots');
  ok(await p.$eval('canvas.leaflet-zoom-animated', c => c.width > 0 && c.height > 0), 'canvas layer with markers exists');
  // filter: untick parks
  await p.click('input[data-cat="park"]'); await sleep(300);
  const noParks = await stat(); ok(noParks < total && noParks > 50, 'unticking Parks cuts the count to ' + noParks);
  await p.click('input[data-cat="park"]'); await sleep(300);
  // search
  await p.type('#q', 'zoo'); await sleep(400);
  ok((await stat()) >= 1 && (await stat()) < 10, 'search "zoo" narrows the list');
  await p.$eval('#q', e => { e.value = ''; e.dispatchEvent(new Event('input')); }); await sleep(400);
  // random
  const seen = new Set();
  for (let i = 0; i < 4; i++) { await p.click('#random'); await sleep(1100); seen.add(await p.$eval('#card h3', e => e.textContent)); }
  ok(seen.size >= 2, 'Random spot picks different places: ' + [...seen].join(' | '));
  ok(/^#[nwr]\d+$/.test(await p.evaluate(() => location.hash)), 'selected spot is stored in the URL hash');
  // density
  await p.click('#grid'); await sleep(500);
  ok(await p.evaluate(() => window.__explorer.gridCells()) > 20, 'density grid draws cells');
  // keyboard random
  const before = await p.$eval('#card h3', e => e.textContent); let changed = false;
  for (let i = 0; i < 4 && !changed; i++) { await p.keyboard.press('r'); await sleep(900); changed = (await p.$eval('#card h3', e => e.textContent)) !== before; }
  ok(changed, 'R key picks a random spot');
  // mobile
  await p.setViewport({ width: 390, height: 800, isMobile: true, hasTouch: true }); await sleep(500);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= 392), 'no sideways scroll on a phone');
  ok(errors.length === 0, 'no console or page errors ' + JSON.stringify(errors));
  const own = failed.filter(u => !u.includes('tile.openstreetmap.org'));
  ok(own.length === 0, 'no failed requests for the site\'s own files ' + JSON.stringify(own));
  if (failed.length) console.log('note: ' + failed.length + ' map tile request(s) were cancelled while zooming (normal)');
  await b.close(); process.exit(fail ? 1 : 0);
})();
