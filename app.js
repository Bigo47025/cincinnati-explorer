/* Cincinnati Explorer: the page. Leaflet draws the map; logic.js decides what is shown. */
(function () {
  "use strict";
  var L_ = window.L, X = window.ExplorerLogic, ALL = window.SPOTS;
  var BOX = { south: 38.95, north: 39.35, west: -84.85, east: -84.25 };
  var state = { cats: { park: true, bridge: true, landmark: true }, subs: [], q: "", grid: false, selected: null };
  var markers = {}, shown = [];

  var map = L_.map("map", { zoomControl: true, preferCanvas: true, minZoom: 9 }).setView([39.1, -84.52], 11);
  L_.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(map);
  map.setMaxBounds([[BOX.south - 0.2, BOX.west - 0.3], [BOX.north + 0.2, BOX.east + 0.3]]);
  var layer = L_.layerGroup().addTo(map), gridLayer = L_.layerGroup().addTo(map);
  var canvas = L_.canvas({ padding: 0.5 });

  function el(id) { return document.getElementById(id); }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // ---- filters ----
  var counts = X.stats(ALL);
  var catsBox = el("cats");
  X.ORDER.forEach(function (c) {
    var m = X.CATS[c], lab = document.createElement("label");
    lab.innerHTML = '<input type="checkbox" data-cat="' + c + '" checked><span class="dot" style="background:' + m.color + '"></span>' + m.label + '<span class="n">' + counts.byCat[c] + "</span>";
    catsBox.appendChild(lab);
  });
  catsBox.addEventListener("change", function (e) { state.cats[e.target.dataset.cat] = e.target.checked; renderSubs(); refresh(true); });
  el("q").addEventListener("input", function (e) { state.q = e.target.value; refresh(true); });
  el("grid").addEventListener("change", function (e) { state.grid = e.target.checked; drawGrid(); });

  function renderSubs() {
    var box = el("subs"); box.innerHTML = "";
    counts.subs.filter(function (s) { return state.cats[s.cat]; }).forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "chip" + (state.subs.indexOf(s.sub) >= 0 ? " on" : ""); b.textContent = s.sub + " " + s.n;
      b.addEventListener("click", function () {
        var i = state.subs.indexOf(s.sub); if (i >= 0) state.subs.splice(i, 1); else state.subs.push(s.sub);
        renderSubs(); refresh(true);
      });
      box.appendChild(b);
    });
  }

  // ---- map ----
  function style(s, on) {
    var big = s.cat === "landmark" ? 7 : s.cat === "bridge" ? 6 : 5;
    return { renderer: canvas, radius: on ? big + 4 : big, color: on ? "#fff" : "#0a0620", weight: on ? 3 : 1.4, fillColor: X.CATS[s.cat].color, fillOpacity: 0.95 };
  }
  function draw() {
    layer.clearLayers(); markers = {};
    shown.forEach(function (s) {
      var m = L_.circleMarker([s.lat, s.lon], style(s, false));
      m.on("click", function () { select(s, false); });
      m.bindTooltip(esc(s.name), { direction: "top", offset: [0, -6] });
      m.addTo(layer); markers[s.id] = m;
    });
    if (state.selected && markers[state.selected.id]) markers[state.selected.id].setStyle(style(state.selected, true)).bringToFront();
  }
  function drawGrid() {
    gridLayer.clearLayers();
    if (!state.grid) return;
    var g = X.densityGrid(shown, BOX, 24, 20);
    g.cells.forEach(function (c) {
      if (!c.n) return;
      L_.rectangle([[c.south, c.west], [c.north, c.east]], { interactive: false, stroke: false, fillColor: "#ffb347", fillOpacity: 0.12 + 0.55 * c.n / g.max }).addTo(gridLayer);
    });
    layer.eachLayer(function (m) { m.bringToFront(); });
  }

  // ---- stats, list, card ----
  function renderStats() {
    var st = X.stats(shown), max = st.subs.length ? st.subs[0].n : 1;
    var html = '<div class="big-num"><b>' + st.total + '</b><span>spots shown · ' + st.documented + ' with a Wikipedia/Wikidata entry</span></div><div class="bars">';
    st.subs.forEach(function (s) {
      html += '<div class="bar"><span>' + esc(s.sub) + '</span><i style="width:' + Math.max(2, Math.round(100 * s.n / max)) + '%;background:' + X.CATS[s.cat].color + '"></i><em>' + s.n + "</em></div>";
    });
    el("stats").innerHTML = html + "</div>";
  }
  function renderList() {
    var b = map.getBounds(), view = { south: b.getSouth(), north: b.getNorth(), west: b.getWest(), east: b.getEast() };
    var vis = shown.filter(function (s) { return X.inBounds(s, view); });
    el("viewCount").textContent = "(" + vis.length + ")";
    var ul = el("list"); ul.innerHTML = "";
    if (!vis.length) { ul.innerHTML = '<li class="empty">Nothing here. Zoom out or change the filters.</li>'; return; }
    var c = map.getCenter();
    vis.sort(function (a, z) { return d2(a, c) - d2(z, c); }).slice(0, 40).forEach(function (s) {
      var li = document.createElement("li"); li.tabIndex = 0;
      li.innerHTML = '<span class="dot" style="background:' + X.CATS[s.cat].color + '"></span>' + esc(s.name) + "<small>" + esc(s.sub) + "</small>";
      li.addEventListener("click", function () { select(s, true); });
      li.addEventListener("keydown", function (e) { if (e.key === "Enter") select(s, true); });
      ul.appendChild(li);
    });
  }
  function d2(s, c) { var a = s.lat - c.lat, b = (s.lon - c.lng) * 0.78; return a * a + b * b; }

  function renderCard(s) {
    var box = el("card");
    if (!s) { box.innerHTML = "Click a dot, pick something from the list, or press <b>Random spot</b>."; return; }
    var l = X.links(s), m = X.CATS[s.cat];
    box.innerHTML = '<h3>' + esc(s.name) + '</h3><span class="tag" style="background:' + m.color + '">' + esc(s.sub) + "</span>" +
      s.lat.toFixed(4) + ", " + s.lon.toFixed(4) + "<br>" +
      '<a href="' + l.osm + '" target="_blank" rel="noopener">View on OpenStreetMap</a>' + (l.wiki ? '<a href="' + l.wiki + '" target="_blank" rel="noopener">Read more</a>' : "");
  }

  function select(s, fly) {
    if (state.selected && markers[state.selected.id]) markers[state.selected.id].setStyle(style(state.selected, false));
    state.selected = s; renderCard(s);
    if (s && markers[s.id]) markers[s.id].setStyle(style(s, true)).bringToFront();
    if (s && fly) map.flyTo([s.lat, s.lon], Math.max(map.getZoom(), s.cat === "park" ? 14 : 15), { duration: 0.8 });
    if (s) history.replaceState(null, "", "#" + s.id);
  }

  function refresh(fit) {
    var subs = state.subs.filter(function (x) { return counts.subs.some(function (c) { return c.sub === x && state.cats[c.cat]; }); });
    shown = X.filterSpots(ALL, { cats: state.cats, subs: subs, q: state.q });
    draw(); drawGrid(); renderStats(); renderList();
    if (state.selected && !shown.some(function (s) { return s.id === state.selected.id; })) { state.selected = null; renderCard(null); }
    if (fit && shown.length && shown.length < ALL.length) map.fitBounds(L_.latLngBounds(shown.map(function (s) { return [s.lat, s.lon]; })).pad(0.15), { maxZoom: 14 });
  }

  function randomSpot() { var s = X.pick(shown); if (s) select(s, true); }
  el("random").addEventListener("click", randomSpot);
  document.addEventListener("keydown", function (e) {
    if (e.target && (e.target.tagName === "TEXTAREA" || (e.target.tagName === "INPUT" && /^(text|search)$/.test(e.target.type)))) return;
    if (e.key === "r" || e.key === "R") randomSpot();
  });
  map.on("moveend", renderList);

  renderSubs(); refresh(false); renderCard(null);
  function fromHash() {
    var want = location.hash.slice(1);
    var s0 = want && ALL.filter(function (s) { return s.id === want; })[0];
    if (s0 && (!state.selected || state.selected.id !== s0.id)) select(s0, true);
  }
  window.addEventListener("hashchange", fromHash); fromHash();
  window.__explorer = { map: map, state: state, shown: function () { return shown; }, gridCells: function () { return gridLayer.getLayers().length; } };
})();
