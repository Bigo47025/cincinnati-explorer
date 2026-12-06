<div align="center">

<a href="https://bigo47025.github.io/cincinnati-explorer/"><img src="docs/demo.gif" alt="Cincinnati Explorer demo" width="100%"></a>

# Cincinnati Explorer

**Filter, search and shuffle through 488 parks, bridges and landmarks around Cincinnati.**

<a href="https://bigo47025.github.io/cincinnati-explorer/"><img alt="Live demo" src="https://img.shields.io/badge/Live_demo-open-38bdf8?style=for-the-badge&logo=githubpages&logoColor=white"></a>
<img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black">
<img alt="Leaflet" src="https://img.shields.io/badge/Leaflet-199900?style=for-the-badge&logo=leaflet&logoColor=white">
<img alt="OpenStreetMap" src="https://img.shields.io/badge/OpenStreetMap-7EBC6F?style=for-the-badge&logo=openstreetmap&logoColor=white">
<a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-3fb950?style=for-the-badge"></a>

### [Open the live app →](https://bigo47025.github.io/cincinnati-explorer/)

</div>

An interactive map of **488 parks, bridges and landmarks** around Cincinnati, Ohio, and across the river in Northern Kentucky. Filter by type, search by name, hit **Random spot** to be sent somewhere new, and watch a small stats panel update as you filter.

**[Open the live map](https://bigo47025.github.io/cincinnati-explorer/)**

## Features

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
| <img src="docs/screenshots/spot.png" width="300" alt="Selecting a bridge shows a card with links"> | <img src="docs/screenshots/density.png" width="300" alt="Density grid shading the map"> | <img src="docs/screenshots/mobile.png" width="150" alt="The map on a phone"> |

## How it works

`assets/js/data.js` holds a short list of spots; `assets/js/logic.js` has the filtering and counting (plain functions, no page code, so they are unit-tested in Node); `assets/js/app.js` wires that to a Leaflet map. Dots are drawn on one canvas layer, so hundreds of points stay smooth.

```js
// assets/js/logic.js: which spots match the ticked categories, the chosen types and the search text?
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
| `index.html`, `assets/css/styles.css` | The page and its space-cowboy look |
| `assets/js/app.js` | The Leaflet map, filters, stats, list, card and random button |
| `assets/js/logic.js` | Filtering, stats, density grid, random pick, links (unit-tested) |
| `assets/js/data.js` | The curated spots (name, category, type, coordinates, Wikipedia/Wikidata id) |
| `tools/` | The Overpass query and the Python script that cleans it |
| `tests/` | Node unit tests, a headless-Chrome browser test, and the screenshot script |

## Privacy

Neutral by design: the data is places only. It holds names, categories, coordinates and public Wikipedia/Wikidata ids, with **no street addresses, phone numbers, websites, photos or people**. Residential buildings are not included. The site sets no cookies and sends nothing anywhere except the map-tile requests your browser makes to OpenStreetMap.

## Tech

- JavaScript
- Leaflet
- OpenStreetMap
- No build step, no framework, no server: static files on GitHub Pages

## Run locally

```sh
git clone https://github.com/Bigo47025/cincinnati-explorer.git
cd cincinnati-explorer
```

It is plain HTML, CSS and JavaScript, so any static server works:

```sh
python3 -m http.server 8811      # then open http://localhost:8811
node tests/logic.test.js         # unit tests, no install needed
npm i puppeteer-core && node tests/browser.test.js   # needs Chrome; set CHROME=/path/to/chrome
```

## Project structure

```text
cincinnati-explorer/
├── assets/
│   ├── css/  # styles
│   │   └── styles.css
│   ├── img/  # icons and images
│   │   └── icon.svg
│   ├── js/  # app code
│   │   ├── app.js
│   │   ├── data.js
│   │   └── logic.js
│   └── vendor/  (8 files)
├── docs/
│   ├── screenshots/  # screenshots used in this README
│   │   ├── density.png
│   │   ├── map.png
│   │   ├── mobile.png
│   │   └── spot.png
│   ├── demo.gif  # short demo recording
│   ├── hero.png  # README hero image
│   └── social-preview.png  # 1280×640 link preview image
├── tests/  # automated tests
│   ├── browser.test.js
│   ├── logic.test.js
│   └── shots.js
├── tools/
│   ├── build_data.py
│   └── query.overpassql
├── index.html  # the page (GitHub Pages serves it from the repo root)
├── LICENSE  # MIT
└── README.md
```

## Credits and sources

### Data and credits

All places come from **[OpenStreetMap](https://www.openstreetmap.org/copyright)**, © OpenStreetMap contributors, available under the [Open Database Licence (ODbL)](https://opendatacommons.org/licenses/odbl/). It was pulled once through the [Overpass API](https://overpass-api.de/) and saved as `assets/js/data.js`, so the site makes no data requests of its own. Map tiles are the standard OpenStreetMap tiles, and the map library is [Leaflet](https://leafletjs.com) (BSD-2, bundled in `vendor/leaflet`). No other data source is used.

The exact query is in [`tools/query.overpassql`](tools/query.overpassql) and the cleaning step is [`tools/build_data.py`](tools/build_data.py). To refresh the data:

```sh
cd tools
curl -A "cincinnati-explorer" --data-urlencode data@query.overpassql \
  https://overpass.openstreetmap.fr/api/interpreter -o raw.json
python3 build_data.py        # rewrites ../data.js
```

OpenStreetMap is edited by volunteers, so some places are missing or slightly off, and names are shown exactly as mapped. This is a fun explorer, not an official guide. Check a place's own page for hours and access.

## License

Released under the [MIT License](LICENSE).

Code: [MIT](LICENSE). Map data: © OpenStreetMap contributors, ODbL. Leaflet: BSD-2-Clause.
