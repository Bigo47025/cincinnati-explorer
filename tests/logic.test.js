// Run: node tests/logic.test.js   (no dependencies)
const assert = require('assert'); const fs = require('fs'); const path = require('path');
const X = require('../assets/js/logic.js');
const src = fs.readFileSync(path.join(__dirname, '../assets/js/data.js'), 'utf8');
const SPOTS = JSON.parse(src.split('window.SPOTS = ')[1].replace(/;\s*$/, ''));
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; console.log('ok   ' + m); };

ok(SPOTS.length > 300, 'data has hundreds of spots (' + SPOTS.length + ')');
ok(SPOTS.every(s => s.name && X.CATS[s.cat] && s.lat > 38.9 && s.lat < 39.4 && s.lon > -84.9 && s.lon < -84.2), 'every spot has a name, a known category and Cincinnati-area coordinates');
ok(SPOTS.every(s => Object.keys(s).every(k => ['id', 'name', 'cat', 'sub', 'lat', 'lon', 'size', 'wp', 'wd'].includes(k))), 'only whitelisted fields are shipped (no addresses, phones or websites)');
ok(new Set(SPOTS.map(s => s.id)).size === SPOTS.length, 'ids are unique');
ok(SPOTS.some(s => s.name === 'John A. Roebling Suspension Bridge'), 'a famous bridge is present');

const all = { park: true, bridge: true, landmark: true };
ok(X.filterSpots(SPOTS, { cats: all }).length === SPOTS.length, 'no filter keeps everything');
const br = X.filterSpots(SPOTS, { cats: { bridge: true } });
ok(br.length > 20 && br.every(s => s.cat === 'bridge'), 'category filter keeps only bridges');
ok(X.filterSpots(SPOTS, { cats: all, subs: ['Zoo'] }).length === 1, 'type filter finds the zoo');
ok(X.filterSpots(SPOTS, { cats: all, q: 'ROEBLING' }).length >= 1, 'search is case-insensitive');
ok(X.filterSpots(SPOTS, { cats: all, q: 'zzzzzz' }).length === 0, 'search with no match returns nothing');

const st = X.stats(SPOTS);
ok(st.total === SPOTS.length && st.byCat.park + st.byCat.bridge + st.byCat.landmark === st.total, 'stats add up');
ok(st.subs[0].n >= st.subs[st.subs.length - 1].n, 'types are sorted largest first');

const g = X.densityGrid(SPOTS, { south: 38.95, north: 39.35, west: -84.85, east: -84.25 }, 24, 20);
ok(g.cells.reduce((a, c) => a + c.n, 0) === SPOTS.filter(s => s.lat >= 38.95 && s.lat < 39.35 && s.lon >= -84.85 && s.lon < -84.25).length, 'density grid counts every spot inside the box exactly once');

ok(X.pick([], Math.random) === null, 'random pick on an empty list is null');
ok(X.pick([1, 2, 3], () => 0.99) === 3 && X.pick([1, 2, 3], () => 0) === 1, 'random pick covers both ends of the list');
const l = X.links({ id: 'w567780747', wd: 'Q153672' });
ok(l.osm === 'https://www.openstreetmap.org/way/567780747' && l.wiki.endsWith('Q153672'), 'links point at OpenStreetMap and Wikidata');
console.log('\n' + n + ' checks passed');
