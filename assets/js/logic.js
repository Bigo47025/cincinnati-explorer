/* Cincinnati Explorer: the data logic. No DOM here, so the same code runs in the browser and in Node tests. */
(function (root) {
  "use strict";

  var CATS = {
    park:     { label: "Parks",     one: "Park",     color: "#5dffa8" },
    bridge:   { label: "Bridges",   one: "Bridge",   color: "#4fe3ff" },
    landmark: { label: "Landmarks", one: "Landmark", color: "#ff4fa8" }
  };
  var ORDER = ["park", "bridge", "landmark"];

  // Which spots match the checked categories, the chosen types (null = all types) and the search text?
  function filterSpots(spots, opts) {
    var cats = opts.cats, subs = opts.subs, q = (opts.q || "").trim().toLowerCase();
    return spots.filter(function (s) {
      if (cats && !cats[s.cat]) return false;
      if (subs && subs.length && subs.indexOf(s.sub) < 0) return false;
      if (q && (s.name + " " + s.sub + " " + s.cat).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
  }

  // Counts for the stats panel: total, per category, per type (largest first).
  function stats(spots) {
    var byCat = { park: 0, bridge: 0, landmark: 0 }, bySub = {}, documented = 0;
    spots.forEach(function (s) {
      byCat[s.cat]++; bySub[s.sub] = (bySub[s.sub] || 0) + 1;
      if (s.wp || s.wd) documented++;
    });
    var subs = Object.keys(bySub).map(function (k) { return { sub: k, n: bySub[k], cat: catOfSub(spots, k) }; })
      .sort(function (a, b) { return b.n - a.n || a.sub.localeCompare(b.sub); });
    return { total: spots.length, byCat: byCat, subs: subs, documented: documented };
  }

  function catOfSub(spots, sub) {
    for (var i = 0; i < spots.length; i++) if (spots[i].sub === sub) return spots[i].cat;
    return "park";
  }

  // Splits a box into cols x rows cells and counts the spots in each one (for the density grid).
  function densityGrid(spots, box, cols, rows) {
    var cells = [], max = 0, i, j;
    for (j = 0; j < rows; j++) for (i = 0; i < cols; i++) cells.push({ i: i, j: j, n: 0 });
    var dLat = (box.north - box.south) / rows, dLon = (box.east - box.west) / cols;
    spots.forEach(function (s) {
      var ci = Math.floor((s.lon - box.west) / dLon), cj = Math.floor((s.lat - box.south) / dLat);
      if (ci < 0 || cj < 0 || ci >= cols || cj >= rows) return;
      var c = cells[cj * cols + ci]; c.n++; if (c.n > max) max = c.n;
    });
    cells.forEach(function (c) {
      c.south = box.south + c.j * dLat; c.north = c.south + dLat;
      c.west = box.west + c.i * dLon; c.east = c.west + dLon;
    });
    return { cells: cells, max: max };
  }

  function pick(list, rnd) { return list.length ? list[Math.floor((rnd || Math.random)() * list.length)] : null; }

  function links(s) {
    var l = { osm: "https://www.openstreetmap.org/" + ({ n: "node", w: "way", r: "relation" })[s.id[0]] + "/" + s.id.slice(1) };
    if (s.wp) { var p = s.wp.split(":"); l.wiki = "https://" + p[0] + ".wikipedia.org/wiki/" + encodeURIComponent(p.slice(1).join(":").replace(/ /g, "_")); }
    else if (s.wd) l.wiki = "https://www.wikidata.org/wiki/" + s.wd;
    return l;
  }

  function inBounds(s, b) { return s.lat >= b.south && s.lat <= b.north && s.lon >= b.west && s.lon <= b.east; }

  var api = { CATS: CATS, ORDER: ORDER, filterSpots: filterSpots, stats: stats, densityGrid: densityGrid, pick: pick, links: links, inBounds: inBounds };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.ExplorerLogic = api;
})(typeof self !== "undefined" ? self : this);
