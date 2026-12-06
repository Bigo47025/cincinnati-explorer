<div align="center">

![Cincinnati Explorer showing parks, bridges and landmarks on a dark map](docs/map.png)

[![Live](https://img.shields.io/badge/Live_map-GitHub_Pages-ff4fa8?style=flat-square&labelColor=0a0620)](https://bigo47025.github.io/cincinnati-explorer/)
[![Data](https://img.shields.io/badge/Data-OpenStreetMap_(ODbL)-4fe3ff?style=flat-square&labelColor=0a0620)](#data-and-credits)
[![License](https://img.shields.io/badge/License-MIT-lightgrey?style=flat-square&labelColor=0a0620)](LICENSE)

</div>

# Cincinnati Explorer

An interactive map of **488 parks, bridges and landmarks** around Cincinnati, Ohio, and across the river in Northern Kentucky. Filter by type, search by name, hit **Random spot** to be sent somewhere new, and watch a small stats panel update as you filter.

**[Open the live map](https://bigo47025.github.io/cincinnati-explorer/)**

## What you can do

- **Filter by category**: parks (372), bridges (38) and landmarks (78), plus type chips such as Museum, Viaduct, Viewpoint or Zoo
- **Search by name**: type `zoo`, `bridge` or `eden` and the map and stats narrow down
- **Random spot** (or press <kbd>R</kbd>): flies to a random place among whatever is currently shown, and shows a small card with a link to OpenStreetMap and, where one exists, Wikipedia
- **Stats panel**: total spots shown, how many have a Wikipedia/Wikidata entry, and a bar chart by type. It recalculates with every filter
- **Density grid**: switch it on to shade the map by how many spots fall in each square, so you can see where things cluster (spoiler: downtown and the riverfront)
- **In view list**: the places closest to the map centre, click one to jump to it
- **Share a spot**: the address bar keeps the selected spot (for example `#w567780747`), so a link opens right on it
- Works with touch on a phone; no sign-up, no tracking, no server

## Screenshots

| Pick a spot | Density grid | On a phone |
| :---: | :---: | :---: |
| <img src="docs/spot.png" width="300" alt="Selecting a bridge shows a card with links"> | <img src="docs/density.png" width="300" alt="Density grid shading the map"> | <img src="docs/mobile.png" width="150" alt="The map on a phone"> |

## Data and credits

All places come from **[OpenStreetMap](https://www.openstreetmap.org/copyright)**, © OpenStreetMap contributors, available under the [Open Database Licence (ODbL)](https://opendatacommons.org/licenses/odbl/). It was pulled once through the [Overpass API](https://overpass-api.de/) and saved as `data.js`, so the site makes no data requests of its own. Map tiles are the standard OpenStreetMap tiles, and the map library is [Leaflet](https://leafletjs.com) (BSD-2, bundled in `vendor/leaflet`). No other data source is used.

The exact query is in [`tools/query.overpassql`](tools/query.overpassql) and the cleaning step is [`tools/build_data.py`](tools/build_data.py). To refresh the data:

```sh
cd tools
curl -A "cincinnati-explorer" --data-urlencode data@query.overpassql \
  https://overpass.openstreetmap.fr/api/interpreter -o raw.json
python3 build_data.py        # rewrites ../data.js
```

OpenStreetMap is edited by volunteers, so some places are missing or slightly off, and names are shown exactly as mapped. This is a fun explorer, not an official guide. Check a place's own page for hours and access.

## How it works

`data.js` holds a short list of spots; `logic.js` has the filtering and counting (plain functions, no page code, so they are unit-tested in Node); `app.js` wires that to a Leaflet map. Dots are drawn on one canvas layer, so hundreds of points stay smooth.

```js
// logic.js: which spots match the ticked categories, the chosen types and the search text?
function filterSpots(spots, opts) {
  var cats = opts.cats, subs = opts.subs, q = (opts.q || "").trim().toLowerCase();
  return spots.filter(function (s) {
    if (cats && !cats[s.cat]) return false;
    if (subs && subs.length && subs.indexOf(s.sub) < 0) return false;
    if (q && (s.name + " " + s.sub + " " + s.cat).toLowerCase().indexOf(q) < 0) return false;
    return true;
  });
}
```

Files:

| File | What it does |
| --- | --- |
| `index.html`, `styles.css` | The page and its space-cowboy look |
| `app.js` | The Leaflet map, filters, stats, list, card and random button |
| `logic.js` | Filtering, stats, density grid, random pick, links (unit-tested) |
| `data.js` | The curated spots (name, category, type, coordinates, Wikipedia/Wikidata id) |
| `tools/` | The Overpass query and the Python script that cleans it |
| `tests/` | Node unit tests, a headless-Chrome browser test, and the screenshot script |

## Privacy

Neutral by design: the data is places only. It holds names, categories, coordinates and public Wikipedia/Wikidata ids, with **no street addresses, phone numbers, websites, photos or people**. Residential buildings are not included. The site sets no cookies and sends nothing anywhere except the map-tile requests your browser makes to OpenStreetMap.

## Run it yourself

It is plain HTML, CSS and JavaScript, so any static server works:

```sh
python3 -m http.server 8811      # then open http://localhost:8811
node tests/logic.test.js         # unit tests, no install needed
npm i puppeteer-core && node tests/browser.test.js   # needs Chrome; set CHROME=/path/to/chrome
```

## License

Code: [MIT](LICENSE). Map data: © OpenStreetMap contributors, ODbL. Leaflet: BSD-2-Clause.
