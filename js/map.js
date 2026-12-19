/*!
 * LumenSpot — MapLibre 3D map, sun geometry and shadow projection.
 * Style: OpenFreeMap "liberty" (no API key) + fill-extrusion buildings.
 */
(function (global) {
  'use strict';
  var S = global.LSSun;
  var RAD = Math.PI / 180;
  var STYLE_URL = 'https://tiles.openfreemap.org/styles/liberty';
  var SRC = 'ls-overlay';

  var map = null;
  var ready = false;
  var marketEl = null;
  var markers = [];
  var clickCb = null;
  var overlay = {
    lat: 37.579617, lng: 126.977041,
    height: 22, footprint: [44, 20],
    alt: 0, az: 180,
    dateStr: '2026-12-15', tz: 'Asia/Seoul',
    showProxy: true, showShadow: true, showArc: true, showBuildings: true
  };
  var arcCache = { key: '', geo: null };

  function clamp(v, a, b) { return S.clamp(v, a, b); }

  function offset(lat, lng, eastM, northM) {
    var dLat = northM / 111320;
    var dLng = eastM / (111320 * Math.cos(lat * RAD));
    return [lng + dLng, lat + dLat];
  }

  function circlePoint(lat, lng, radiusM, bearing) {
    var b = bearing * RAD;
    return offset(lat, lng, Math.sin(b) * radiusM, Math.cos(b) * radiusM);
  }

  function distMeters(a, b) {
    var dLat = (b.lat - a.lat) * 110540;
    var dLng = (b.lng - a.lng) * 111320 * Math.cos(a.lat * RAD);
    return Math.sqrt(dLat * dLat + dLng * dLng);
  }

  /** The part of the map canvas that is not covered by the docked panels. */
  function freeBox() {
    var cv = map.getCanvas();
    var w = cv.clientWidth || cv.width, h = cv.clientHeight || cv.height;
    var box = { l: 0, t: 0, r: w, b: h };
    try {
      var host = map.getContainer().getBoundingClientRect();
      ['panelSpots', 'panelLight'].forEach(function (id) {
        var p = document.getElementById(id);
        if (!p) return;
        var cs = getComputedStyle(p);
        if (cs.display === 'none' || cs.position !== 'absolute') return;
        var r = p.getBoundingClientRect();
        if (!r.width || !r.height || r.bottom < host.top || r.top > host.bottom) return;
        var relL = r.left - host.left, relR = r.right - host.left;
        if ((relL + relR) / 2 < w / 2) box.l = Math.max(box.l, relR + 8);
        else box.r = Math.min(box.r, relL - 8);
      });
      var hud = document.querySelector('.hud');
      if (hud && getComputedStyle(hud).display !== 'none') {
        var hr = hud.getBoundingClientRect();
        if (hr.height) box.b = Math.min(box.b, hr.top - host.top - 6);
      }
    } catch (e) { /* keep the full canvas */ }
    if (box.r - box.l < 60) { box.l = 0; box.r = w; }
    if (box.b - box.t < 60) { box.t = 0; box.b = h; }
    return box;
  }

  /**
   * Radius (m) of the sun-path ring: the largest circle around the centre of
   * the free map area that stays inside it, so the whole arc, the sun disc and
   * the ray are actually on screen (also inside the space between the panels).
   */
  function beamRadius() {
    if (!map) return 400;
    var c = map.getCenter();
    try {
      var cv = map.getCanvas();
      var w = cv.clientWidth, h = cv.clientHeight;
      if (w && h) {
        var box = freeBox();
        var cx = (box.l + box.r) / 2, cy = (box.t + box.b) / 2;
        var center = map.unproject([cx, cy]);
        var dL = distMeters(center, map.unproject([box.l, cy]));
        var dR = distMeters(center, map.unproject([box.r, cy]));
        var dB = distMeters(center, map.unproject([cx, box.b]));
        var r = Math.min(dL, dR) * 0.86;
        r = Math.min(r, dB * 0.9);
        if (isFinite(r) && r > 0) return clamp(r, 90, 6000);
      }
    } catch (e) { /* fall back to the zoom-based radius */ }
    var mpp = 156543.03392 * Math.cos(c.lat * RAD) / Math.pow(2, map.getZoom());
    return clamp(mpp * 250, 90, 5000);
  }

  /* ---------- convex hull (monotone chain) for shadow silhouettes ---------- */
  function cross(o, a, b) {
    return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  }
  function convexHull(pts) {
    pts = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    var lower = [];
    for (var i = 0; i < pts.length; i++) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], pts[i]) <= 0) lower.pop();
      lower.push(pts[i]);
    }
    var upper = [];
    for (var j = pts.length - 1; j >= 0; j--) {
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], pts[j]) <= 0) upper.pop();
      upper.push(pts[j]);
    }
    lower.pop(); upper.pop();
    return lower.concat(upper);
  }

  /**
   * Shadow of a rectangular subject: hull of its footprint and the footprint
   * translated along the anti-sun direction by height / tan(altitude).
   */
  function shadowGeo() {
    var alt = overlay.alt;
    if (alt <= 0.6) return null;
    var h = overlay.height || 20;
    var fw = (overlay.footprint && overlay.footprint[0]) || 30;
    var fd = (overlay.footprint && overlay.footprint[1]) || 30;
    var len = Math.min(350, h * 5.5, h / Math.tan(alt * RAD));
    var dir = (overlay.az + 180) % 360;
    var dx = Math.sin(dir * RAD) * len;
    var dy = Math.cos(dir * RAD) * len;
    var base = [[-fw / 2, -fd / 2], [fw / 2, -fd / 2], [fw / 2, fd / 2], [-fw / 2, fd / 2]];
    var pts = base.concat(base.map(function (p) { return [p[0] + dx, p[1] + dy]; }));
    var hull = convexHull(pts).map(function (p) { return offset(overlay.lat, overlay.lng, p[0], p[1]); });
    if (hull.length < 3) return null;
    hull.push(hull[0]);
    return {
      type: 'Feature',
      properties: { len: Math.round(len) },
      geometry: { type: 'Polygon', coordinates: [hull] }
    };
  }

  function proxyGeo() {
    var fw = (overlay.footprint && overlay.footprint[0]) || 30;
    var fd = (overlay.footprint && overlay.footprint[1]) || 30;
    var ring = [
      offset(overlay.lat, overlay.lng, -fw / 2, -fd / 2),
      offset(overlay.lat, overlay.lng, fw / 2, -fd / 2),
      offset(overlay.lat, overlay.lng, fw / 2, fd / 2),
      offset(overlay.lat, overlay.lng, -fw / 2, fd / 2)
    ];
    ring.push(ring[0]);
    return {
      type: 'Feature',
      properties: { h: overlay.height || 20, base: 0 },
      geometry: { type: 'Polygon', coordinates: [ring] }
    };
  }

  /** Sun path sampled from sunrise to sunset, projected on the ground ring. */
  function sunArcGeo(r) {
    var key = [overlay.lat.toFixed(5), overlay.lng.toFixed(5), overlay.dateStr, overlay.tz, Math.round(r)].join('|');
    if (arcCache.key === key && arcCache.geo) return arcCache.geo;
    var w = S.windows(overlay.lat, overlay.lng, overlay.dateStr, overlay.tz);
    var feats = [];
    if (!w.polar) {
      var step = Math.max(2, (w.sunset - w.sunrise) / 96);
      var coords = [];
      for (var m = w.sunrise; m <= w.sunset; m += step) {
        var p = S.positionAt(overlay.lat, overlay.lng, overlay.dateStr, m, overlay.tz);
        if (p.altitude < -0.5) continue;
        coords.push(circlePoint(overlay.lat, overlay.lng, r, p.azimuth));
      }
      if (coords.length > 1) {
        feats.push({ type: 'Feature', properties: { kind: 'arc' }, geometry: { type: 'LineString', coordinates: coords } });
      }
      // sunrise / sunset ticks
      [
        { b: w.times.sunrise !== undefined ? S.positionAt(overlay.lat, overlay.lng, overlay.dateStr, w.sunrise, overlay.tz).azimuth : null, kind: 'rise' },
        { b: w.times.sunset !== undefined ? S.positionAt(overlay.lat, overlay.lng, overlay.dateStr, w.sunset, overlay.tz).azimuth : null, kind: 'set' }
      ].forEach(function (t) {
        if (t.b == null) return;
        var a = circlePoint(overlay.lat, overlay.lng, r * 0.92, t.b - 1.6);
        var c = circlePoint(overlay.lat, overlay.lng, r * 1.08, t.b + 1.6);
        feats.push({ type: 'Feature', properties: { kind: t.kind }, geometry: { type: 'LineString', coordinates: [a, c] } });
      });
    }
    arcCache = { key: key, geo: { type: 'FeatureCollection', features: feats } };
    return arcCache.geo;
  }

  function rebuildOverlay() {
    if (!ready) return;
    var src = map.getSource(SRC);
    if (!src) return;
    var feats = [];
    var r = beamRadius();

    // ground compass ring
    var ring = [];
    for (var i = 0; i <= 72; i++) {
      ring.push(circlePoint(overlay.lat, overlay.lng, r, (i * 360) / 72));
    }
    feats.push({ type: 'Feature', properties: { kind: 'ring' }, geometry: { type: 'LineString', coordinates: ring } });

    if (overlay.showArc) {
      var arc = sunArcGeo(r);
      arc.features.forEach(function (f) { feats.push(f); });
    }

    if (overlay.alt > -0.5) {
      // light fan: a wedge from the subject toward the sun
      var fan = [offset(overlay.lat, overlay.lng, 0, 0)];
      for (var a = -11; a <= 11; a += 1.5) {
        fan.push(circlePoint(overlay.lat, overlay.lng, r * 0.86, overlay.az + a));
      }
      fan.push(fan[0]);
      feats.push({ type: 'Feature', properties: { kind: 'fan' }, geometry: { type: 'Polygon', coordinates: [fan] } });

      // ray vector
      feats.push({
        type: 'Feature', properties: { kind: 'ray' },
        geometry: { type: 'LineString', coordinates: [offset(overlay.lat, overlay.lng, 0, 0), circlePoint(overlay.lat, overlay.lng, r * 0.9, overlay.az)] }
      });
      // sun disc on the ring
      feats.push({
        type: 'Feature', properties: { kind: 'sundot' },
        geometry: { type: 'Point', coordinates: circlePoint(overlay.lat, overlay.lng, r * 0.9, overlay.az) }
      });
    }
    // Below the horizon the sun is not drawn at all: a sun disc parked on the
    // subject used to read as a glowing dot sitting on the ground at night.

    src.setData({ type: 'FeatureCollection', features: feats });

    var sg = overlay.showShadow ? shadowGeo() : null;
    shadowSrc.setData(sg
      ? { type: 'FeatureCollection', features: [sg] }
      : { type: 'FeatureCollection', features: [] });

    scheduleBuildingShadows();

    proxySrc.setData(overlay.showProxy
      ? { type: 'FeatureCollection', features: [proxyGeo()] }
      : { type: 'FeatureCollection', features: [] });
  }

  var proxySrc = { setData: function () {} };
  var shadowSrc = { setData: function () {} };
  var bldSrc = { setData: function () {} };

  function applyLight(alt, az) {
    var spec = S.mapLight(alt, az);
    try {
      map.setLight({
        anchor: 'map',
        color: spec.color,
        intensity: spec.intensity,
        position: spec.position
      });
    } catch (e) { /* older build without light expressions */ }
    try {
      if (typeof map.setSky === 'function') map.setSky(S.skySpec(alt));
    } catch (e) { /* sky unsupported */ }

    // keep the sun overlay legible through the night tint
    var dark = alt < 6;
    try {
      if (map.getLayer('ls-arc')) {
        map.setPaintProperty('ls-arc', 'line-color', dark ? '#ffdcab' : '#ffb257');
        map.setPaintProperty('ls-arc', 'line-width', dark ? 3.2 : 2.8);
        map.setPaintProperty('ls-ray', 'line-color', dark ? '#fff4dd' : '#ffe4b5');
        map.setPaintProperty('ls-fan', 'fill-opacity', dark ? 0.22 : 0.17);
        map.setPaintProperty('ls-sun', 'circle-stroke-color', dark ? '#ffd79a' : '#f2a33c');
      }
    } catch (e) { /* layers not ready yet */ }

    var veil = document.getElementById('ls-veil');
    if (veil) veil.style.background = S.ambientTint(alt);
    return spec;
  }

  function addLayers() {
    if (!map.getSource(SRC)) {
      map.addSource(SRC, { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    }
    if (!map.getSource('ls-proxy')) {
      map.addSource('ls-proxy', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    }
    if (!map.getSource('ls-shadow')) {
      map.addSource('ls-shadow', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    }
    if (!map.getSource('ls-bshadow')) {
      map.addSource('ls-bshadow', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
    }
    // Insert just under the first symbol layer so place labels stay on top.
    var layers = map.getStyle().layers || [];
    var firstSymbol = null, idx3d = -1;
    for (var i = 0; i < layers.length; i++) {
      if (layers[i].type === 'symbol' && !firstSymbol) firstSymbol = layers[i].id;
      if (layers[i].id === 'building-3d') idx3d = i;
    }
    // The sun overlay (arc, ray, fan, sun disc) must stay readable over the
    // extruded city, so it goes above building-3d and under the labels after it.
    var above3d = firstSymbol;
    if (idx3d >= 0) {
      for (var j = idx3d + 1; j < layers.length; j++) {
        if (layers[j].type === 'symbol') { above3d = layers[j].id; break; }
      }
    }
    function add(id, spec) {
      spec.id = id;
      if (map.getLayer(id)) return;
      if (above3d) map.addLayer(spec, above3d); else map.addLayer(spec);
    }

    // Ground shadows stay under the extruded buildings: a wall occludes the
    // shade it would really block.
    var under3d = idx3d >= 0 ? 'building-3d' : firstSymbol;
    function addUnder(id, spec) {
      spec.id = id;
      if (map.getLayer(id)) return;
      if (under3d) map.addLayer(spec, under3d); else map.addLayer(spec);
    }
    addUnder('ls-bshadow', {
      type: 'fill', source: 'ls-bshadow',
      paint: { 'fill-color': '#0b1433', 'fill-opacity': 0.45, 'fill-antialias': true }
    });
    addUnder('ls-bshadow-edge', {
      type: 'line', source: 'ls-bshadow',
      paint: { 'line-color': '#8fa7ff', 'line-width': 0.8, 'line-opacity': 0.22 }
    });

    add('ls-ring', {
      type: 'line', source: SRC, filter: ['==', ['get', 'kind'], 'ring'],
      paint: { 'line-color': '#dfe6ff', 'line-width': 1, 'line-opacity': 0.18, 'line-dasharray': [2, 6] }
    });
    add('ls-arc-case', {
      type: 'line', source: SRC, filter: ['==', ['get', 'kind'], 'arc'],
      paint: { 'line-color': '#080b12', 'line-width': 6, 'line-opacity': 0.32 }
    });
    add('ls-arc', {
      type: 'line', source: SRC, filter: ['==', ['get', 'kind'], 'arc'],
      paint: { 'line-color': '#ffb257', 'line-width': 2.8, 'line-opacity': 0.95 }
    });
    add('ls-tick', {
      type: 'line', source: SRC, filter: ['in', ['get', 'kind'], ['literal', ['rise', 'set']]],
      paint: { 'line-color': '#ffd79a', 'line-width': 2, 'line-opacity': 0.75, 'line-dasharray': [1, 2] }
    });
    add('ls-fan', {
      type: 'fill', source: SRC, filter: ['==', ['get', 'kind'], 'fan'],
      paint: { 'fill-color': '#ffcf87', 'fill-opacity': 0.17, 'fill-outline-color': 'rgba(255,207,135,0.45)' }
    });
    addUnder('ls-shadow', {
      type: 'fill', source: 'ls-shadow',
      paint: { 'fill-color': '#0b1130', 'fill-opacity': 0.42 }
    });
    addUnder('ls-shadow-line', {
      type: 'line', source: 'ls-shadow',
      paint: { 'line-color': '#9fb4ff', 'line-width': 1, 'line-opacity': 0.35, 'line-dasharray': [3, 3] }
    });

    addUnder('ls-proxy', {
      type: 'fill-extrusion', source: 'ls-proxy',
      paint: {
        'fill-extrusion-color': '#f2a33c',
        'fill-extrusion-height': ['get', 'h'],
        'fill-extrusion-base': ['get', 'base'],
        'fill-extrusion-opacity': 0.55
      }
    });
    add('ls-ray-case', {
      type: 'line', source: SRC, filter: ['==', ['get', 'kind'], 'ray'],
      paint: { 'line-color': '#080b12', 'line-width': 5.5, 'line-opacity': 0.35 }
    });
    add('ls-ray', {
      type: 'line', source: SRC, filter: ['==', ['get', 'kind'], 'ray'],
      paint: { 'line-color': '#ffe4b5', 'line-width': 2.6, 'line-opacity': 0.95 }
    });
    add('ls-halo', {
      type: 'circle', source: SRC, filter: ['==', ['get', 'kind'], 'sundot'],
      paint: { 'circle-color': '#ffcf87', 'circle-radius': 26, 'circle-opacity': 0.18, 'circle-blur': 1 }
    });
    add('ls-sun', {
      type: 'circle', source: SRC, filter: ['==', ['get', 'kind'], 'sundot'],
      paint: {
        'circle-color': '#fff6e3', 'circle-radius': 7,
        'circle-stroke-color': '#f2a33c', 'circle-stroke-width': 2.5,
        'circle-opacity': 1
      }
    });

    // Warm up the buildings for the light rig
    if (map.getLayer('building-3d')) {
      try {
        map.setPaintProperty('building-3d', 'fill-extrusion-opacity', 0.92);
        map.setPaintProperty('building-3d', 'fill-extrusion-vertical-gradient', true);
      } catch (e) {}
      try { map.setLayerZoomRange('building-3d', 13.2, 24); } catch (e) {}
    }
  }

  /* ------------------------------------------------------------------
   * Real building footprints: every building polygon visible in the
   * vector tiles is extruded along the anti-sun direction by its own
   * height / tan(altitude), then unioned into one silhouette so that
   * overlapping shadows do not double-darken.
   * ------------------------------------------------------------------ */
  var DEFAULT_H = {
    apartments: 21, residential: 9, house: 7, detached: 7, terrace: 8, dormitory: 12,
    commercial: 15, retail: 9, office: 26, hotel: 30, industrial: 11, warehouse: 10,
    garage: 9, garage_boxes: 4, parking: 8, school: 12, university: 15, hospital: 22,
    government: 16, public: 12, church: 18, chapel: 9, cathedral: 34, mosque: 20,
    temple: 12, shrine: 7, train_station: 14, stadium: 20, museum: 14, tower: 70,
    skyscraper: 90, bridge: 18, roof: 4, ruins: 5, yes: 11
  };
  var MAX_BUILDINGS = 340;
  var COLLECT_RADIUS = 2600;       // metres from the view centre that we even look at
  var SHADOW_CLIP = 2600;          // metres: everything further is clipped
  var SHADOW_LEN_CAP = 350;        // metres: never project a shadow longer than this
  var SHADOW_MAX_RATIO = 5.5;      // max shadow length = building height * 5.5 (keeps small buildings proportional at low sun)
  var bld = { key: '', items: [] };
  var bldStats = { count: 0, max: 0, ms: 0, source: 'none' };
  var bldCb = null;
  var bldTimer = null;

  function buildingH(p) {
    var h = NaN;
    if (p) {
      if (typeof p.render_height === 'number') h = p.render_height;
      else if (p.render_height != null && p.render_height !== '') h = parseFloat(p.render_height);
      if (!isFinite(h) && p.height != null && p.height !== '') h = parseFloat(p.height);
      if (!isFinite(h) && p.levels != null) h = parseFloat(p.levels) * 3.1;
      if (!isFinite(h)) h = DEFAULT_H[p.building || p['building:use'] || 'yes'] || 11;
    }
    return clamp(isFinite(h) ? h : 11, 3, 460);
  }

  function ringAreaM2(ring, cosLat) {
    var x0 = ring[0][0], y0 = ring[0][1];
    var s = 0;
    for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      var xi = (ring[i][0] - x0) * 111320 * cosLat, yi = (ring[i][1] - y0) * 110540;
      var xj = (ring[j][0] - x0) * 111320 * cosLat, yj = (ring[j][1] - y0) * 110540;
      s += xj * yi - xi * yj;
    }
    return Math.abs(s / 2);
  }

  /** Footprints + heights of the buildings currently loaded around the view. */
  function collectBuildings() {
    if (!map) return bld.items;
    var c = map.getCenter();
    var key = map.getZoom().toFixed(1) + '|' + c.lat.toFixed(3) + '|' + c.lng.toFixed(3) + '|' + Math.round(map.getBearing() / 20);
    if (bld.key === key) return bld.items;
    var feats = [];
    try {
      feats = map.querySourceFeatures('openmaptiles', { sourceLayer: 'building' }) || [];
    } catch (e) { feats = []; }
    var cosLat = Math.cos(c.lat * RAD);
    var items = [];
    var seen = {};
    for (var i = 0; i < feats.length; i++) {
      var f = feats[i];
      var g = f && f.geometry;
      var p = (f && f.properties) || {};
      if (!g || p.hide_3d) continue;
      var polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : null;
      if (!polys) continue;
      var h = buildingH(p);
      for (var j = 0; j < polys.length; j++) {
        var ring = polys[j] && polys[j][0];
        if (!ring || ring.length < 4) continue;
        var sig = ring.length + '|' + ring[0][0].toFixed(5) + '|' + ring[0][1].toFixed(5) + '|' + Math.round(h);
        if (seen[sig]) continue;
        if (ringAreaM2(ring, cosLat) < 40) continue;   // skip sheds, bus stops and tile noise
        var dx = (ring[0][0] - c.lng) * 111320 * cosLat;
        var dy = (ring[0][1] - c.lat) * 110540;
        if (Math.sqrt(dx * dx + dy * dy) > COLLECT_RADIUS) continue;
        seen[sig] = 1;
        items.push({ ring: ring, h: h });
      }
    }
    items.sort(function (a, b) { return b.h - a.h; });
    if (items.length > MAX_BUILDINGS) items = items.slice(0, MAX_BUILDINGS);
    bld = { key: key, items: items };
    return items;
  }

  function decimate(ring, max) {
    if (ring.length <= max) return ring;
    var step = Math.ceil(ring.length / max);
    var out = [];
    for (var i = 0; i < ring.length; i += step) out.push(ring[i]);
    return out;
  }

  function emptyFC() { return { type: 'FeatureCollection', features: [] }; }

  /** Union in chunks: keeps each sweep small and the recursion shallow. */
  function unionAll(pc, polys) {
    var CHUNK = 80;
    if (polys.length <= 160) return pc.union(polys);
    var acc = null;
    for (var i = 0; i < polys.length; i += CHUNK) {
      var part = polys.slice(i, i + CHUNK);
      acc = acc ? pc.union(acc, part) : pc.union(part);
    }
    return acc;
  }

  function buildingShadowGeo() {
    var t0 = (global.performance && performance.now) ? performance.now() : 0;
    var alt = overlay.alt;
    bldStats = { count: 0, max: 0, ms: 0, source: 'none' };
    if (!overlay.showBuildings || !(alt > 0.6)) {
      if (bldCb) bldCb(bldStats);
      return emptyFC();
    }
    var lat0 = overlay.lat, lng0 = overlay.lng;
    var cosLat = Math.cos(lat0 * RAD);
    var kx = 111320 * cosLat, ky = 110540;
    var items = collectBuildings();
    if (!items.length) {
      if (bldCb) bldCb(bldStats);
      return emptyFC();
    }
    var tanAlt = Math.tan(alt * RAD);
    var dir = (overlay.az + 180) % 360;
    var vx = Math.sin(dir * RAD), vy = Math.cos(dir * RAD);
    var polys = [];
    var maxLen = 0;
    var used = 0;
    var cull2 = SHADOW_CLIP * SHADOW_CLIP;

    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var ring = decimate(it.ring, 12);
      if (ring.length > 1 && ring[0][0] === ring[ring.length - 1][0] && ring[0][1] === ring[ring.length - 1][1]) {
        ring = ring.slice(0, ring.length - 1);
      }
      var L = Math.min(SHADOW_LEN_CAP, it.h * SHADOW_MAX_RATIO, it.h / tanAlt);
      var pts = [];
      var cx = 0, cy = 0;
      for (var k = 0; k < ring.length; k++) {
        var px = (ring[k][0] - lng0) * kx;
        var py = (ring[k][1] - lat0) * ky;
        pts.push([px, py]);
        cx += px; cy += py;
      }
      if (pts.length < 3) continue;
      cx /= pts.length; cy /= pts.length;
      var d2 = cx * cx + cy * cy;
      // a building may sit outside the clip box but still cast into it
      if (d2 > cull2) {
        var dist = Math.sqrt(d2);
        if (dist - L > SHADOW_CLIP * 0.5) continue;
      }
      var shifted = [];
      for (var m = 0; m < pts.length; m++) shifted.push([pts[m][0] + vx * L, pts[m][1] + vy * L]);
      var hull = convexHull(pts.concat(shifted));
      if (hull.length < 3) continue;
      hull.push(hull[0]);
      polys.push([hull]);
      used++;
      if (L > maxLen) maxLen = L;
    }

    var merged = polys;
    var pc = global.polygonClipping;
    if (pc && polys.length > 1) {
      try {
        merged = unionAll(pc, polys);
        bldStats.source = 'union';
      } catch (e) {
        merged = polys;
        bldStats.source = 'fallback';
      }
      if (bldStats.source === 'union') {
        try {
          var box = [[-SHADOW_CLIP, -SHADOW_CLIP], [SHADOW_CLIP, -SHADOW_CLIP],
            [SHADOW_CLIP, SHADOW_CLIP], [-SHADOW_CLIP, SHADOW_CLIP], [-SHADOW_CLIP, -SHADOW_CLIP]];
          merged = pc.intersection(merged, [box]);
        } catch (e2) { /* keep the unclipped union rather than dropping to raw polygons */ }
      }
    } else if (polys.length === 1) {
      bldStats.source = 'single';
    }

    var features = [];
    for (var a = 0; a < merged.length; a++) {
      var poly = merged[a];
      var rings = [];
      for (var b = 0; b < poly.length; b++) {
        var r = poly[b];
        if (!r || r.length < 3) continue;
        var out = [];
        for (var q = 0; q < r.length; q++) out.push([lng0 + r[q][0] / kx, lat0 + r[q][1] / ky]);
        if (out.length && (out[0][0] !== out[out.length - 1][0] || out[0][1] !== out[out.length - 1][1])) out.push(out[0]);
        rings.push(out);
      }
      if (!rings.length) continue;
      features.push({ type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: rings } });
    }

    bldStats.count = used;
    bldStats.max = Math.round(maxLen);
    bldStats.ms = Math.round(((global.performance && performance.now) ? performance.now() : 0) - t0);
    if (bldCb) bldCb(bldStats);
    return { type: 'FeatureCollection', features: features };
  }

  /** Coalesce slider-driven rebuilds so a fast drag does not queue unions. */
  var bldRetry = 0;
  function scheduleBuildingShadows(retry) {
    if (bldTimer) return;
    bldTimer = setTimeout(function () {
      bldTimer = null;
      if (!ready) return;
      var geo = null;
      try { geo = buildingShadowGeo(); } catch (e) { return; /* keep the previous silhouette */ }
      try { bldSrc.setData(geo); } catch (e2) { return; }
      // Building tiles can still be streaming in on first load — ask again shortly.
      if (!geo.features.length && overlay.showBuildings && overlay.alt > 0.6 && bldRetry < 4) {
        bld.key = '';
        bldRetry++;
        scheduleBuildingShadows(true);
      } else if (geo.features.length) {
        bldRetry = 0;
      }
    }, retry ? 900 : 70);
  }

  /* ---------- markers ---------- */
  function buildMarkerElement(spot, lang) {
    var el = document.createElement('button');
    el.type = 'button';
    el.className = 'ls-marker';
    el.setAttribute('aria-label', lang === 'en' ? spot.en : spot.ko);
    el.style.setProperty('--mk', spot.color || '#f2a33c');
    el.innerHTML = '<span class="mk-dot"></span><span class="mk-label">' + (lang === 'en' ? spot.en : spot.ko) + '</span>';
    return el;
  }

  function setSpots(spots, opts) {
    opts = opts || {};
    markers.forEach(function (m) { m.remove(); });
    markers = [];
    if (!ready) return;
    spots.forEach(function (spot) {
      var el = buildMarkerElement(spot, opts.lang || 'ko');
      el.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (opts.onSelect) opts.onSelect(spot.id);
      });
      var mk = new maplibregl.Marker({ element: el, anchor: 'center' })
        .setLngLat([spot.lng, spot.lat])
        .addTo(map);
      mk._spotId = spot.id;
      mk._el = el;
      markers.push(mk);
    });
    highlight(opts.selected);
  }

  function highlight(id) {
    markers.forEach(function (m) {
      if (m._el) m._el.classList.toggle('active', m._spotId === id);
    });
  }

  function setOverlay(next) {
    var touched = false;
    Object.keys(next || {}).forEach(function (k) {
      if (overlay[k] !== next[k]) { overlay[k] = next[k]; touched = true; }
    });
    if (touched) rebuildOverlay();
  }

  function init(opts) {
    return new Promise(function (resolve, reject) {
      try {
        map = new maplibregl.Map({
          container: 'map',
          style: STYLE_URL,
          center: [opts.lng || 126.977041, opts.lat || 37.579617],
          zoom: opts.zoom || 16.1,
          pitch: opts.pitch == null ? 55 : opts.pitch,
          bearing: opts.bearing || 0,
          maxPitch: 78,
          antialias: true,
          attributionControl: false,
          fadeDuration: 150
        });
      } catch (err) {
        reject(err);
        return;
      }
      if (maplibregl.setRTLTextPlugin) { /* not needed for this style */ }

      map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
      map.addControl(new maplibregl.ScaleControl({ unit: 'metric', maxWidth: 90 }), 'bottom-right');
      var attribCtrl = new maplibregl.AttributionControl({
        compact: true,
        // the style's own tile attribution already carries OpenMapTiles + OpenStreetMap
        customAttribution: 'OpenFreeMap'
      });
      map.addControl(attribCtrl, 'bottom-right');

      // night / golden tint layer inside the map, under the controls
      var veil = document.createElement('div');
      veil.id = 'ls-veil';
      veil.style.cssText = 'position:absolute;inset:0;z-index:1;pointer-events:none;transition:background .35s linear;';
      map.getContainer().appendChild(veil);

      var failed = false;
      map.on('error', function (e) {
        var msg = (e && e.error && e.error.message) || '';
        if (/style/i.test(msg) && !ready && !failed) {
          failed = true;
          reject(new Error(msg));
        }
      });

      map.on('load', function () {
        ready = true;
        addLayers();
        proxySrc = map.getSource('ls-proxy');
        shadowSrc = map.getSource('ls-shadow');
        bldSrc = map.getSource('ls-bshadow');
        rebuildOverlay();
        resolve(map);
        // The compact attribution opens expanded on first paint; fold it to the
        // small (i) button right away and leave it to expand on click.
        setTimeout(function () {
          try { attribCtrl._updateCompactMinimize(); } catch (e) { /* older build — the CSS keeps it readable */ }
        }, 1200);
      });

      map.on('click', function (e) {
        if (clickCb) clickCb({ lat: e.lngLat.lat, lng: e.lngLat.lng });
      });
      map.on('zoomend', function () { bld.key = ''; rebuildOverlay(); });
      map.on('resize', function () { rebuildOverlay(); });
      map.on('idle', function () {
        if (ready && overlay.showBuildings && overlay.alt > 0.6 && !bldStats.count && bldRetry < 4) {
          bldRetry++;
          bld.key = '';
          scheduleBuildingShadows(true);
        }
      });
      map.on('moveend', function () {
        // arc radius depends on zoom only, but pitch/bearing changes re-frame it
        rebuildOverlay();
      });
      map.on('pitchend', function () { rebuildOverlay(); });
    });
  }

  function flyTo(lat, lng, cfg) {
    cfg = cfg || {};
    if (!map) return;
    map.flyTo({
      center: [lng, lat],
      zoom: cfg.zoom == null ? 16.1 : cfg.zoom,
      pitch: cfg.pitch == null ? 58 : cfg.pitch,
      bearing: cfg.bearing == null ? 0 : cfg.bearing,
      duration: cfg.duration == null ? 1500 : cfg.duration,
      curve: 1.4,
      essential: true
    });
  }

  function easeTo(lat, lng, cfg) {
    cfg = cfg || {};
    if (!map) return;
    map.easeTo({
      center: [lng, lat],
      zoom: cfg.zoom == null ? map.getZoom() : cfg.zoom,
      pitch: cfg.pitch == null ? map.getPitch() : cfg.pitch,
      bearing: cfg.bearing == null ? map.getBearing() : cfg.bearing,
      duration: cfg.duration == null ? 900 : cfg.duration
    });
  }

  global.LSMap = {
    init: init,
    map: function () { return map; },
    setOverlay: setOverlay,
    applyLight: applyLight,
    setSpots: setSpots,
    highlight: highlight,
    flyTo: flyTo,
    easeTo: easeTo,
    onMapClick: function (cb) { clickCb = cb; },
    onBuildings: function (cb) { bldCb = cb; if (bldStats.count) cb(bldStats); },
    buildingStats: function () { return bldStats; },
    isReady: function () { return ready; },
    beamRadius: beamRadius
  };
})(window);
