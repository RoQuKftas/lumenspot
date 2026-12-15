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
    showProxy: true, showShadow: true, showArc: true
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

  function beamRadius() {
    if (!map) return 400;
    var c = map.getCenter();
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
    var len = Math.min(h / Math.tan(alt * RAD), 3000);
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
  function sunArcGeo() {
    var key = [overlay.lat.toFixed(5), overlay.lng.toFixed(5), overlay.dateStr, overlay.tz].join('|');
    if (arcCache.key === key && arcCache.geo) return arcCache.geo;
    var w = S.windows(overlay.lat, overlay.lng, overlay.dateStr, overlay.tz);
    var feats = [];
    if (!w.polar) {
      var r = beamRadius();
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
      var arc = sunArcGeo();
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
    } else {
      feats.push({
        type: 'Feature', properties: { kind: 'sundot' },
        geometry: { type: 'Point', coordinates: [overlay.lng, overlay.lat] }
      });
    }

    src.setData({ type: 'FeatureCollection', features: feats });

    var sg = overlay.showShadow ? shadowGeo() : null;
    shadowSrc.setData(sg
      ? { type: 'FeatureCollection', features: [sg] }
      : { type: 'FeatureCollection', features: [] });

    proxySrc.setData(overlay.showProxy
      ? { type: 'FeatureCollection', features: [proxyGeo()] }
      : { type: 'FeatureCollection', features: [] });
  }

  var proxySrc = { setData: function () {} };
  var shadowSrc = { setData: function () {} };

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
    // insert under the first symbol layer so place labels stay on top
    var layers = map.getStyle().layers || [];
    var firstSymbol = null;
    for (var i = 0; i < layers.length; i++) {
      if (layers[i].type === 'symbol') { firstSymbol = layers[i].id; break; }
    }
    function add(id, spec) {
      spec.id = id;
      if (map.getLayer(id)) return;
      if (firstSymbol) map.addLayer(spec, firstSymbol); else map.addLayer(spec);
    }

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
    add('ls-shadow', {
      type: 'fill', source: 'ls-shadow',
      paint: { 'fill-color': '#0b1130', 'fill-opacity': 0.42 }
    });
    add('ls-shadow-line', {
      type: 'line', source: 'ls-shadow',
      paint: { 'line-color': '#9fb4ff', 'line-width': 1, 'line-opacity': 0.35, 'line-dasharray': [3, 3] }
    });
    add('ls-proxy', {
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
      map.addControl(new maplibregl.AttributionControl({
        compact: true,
        customAttribution: 'OpenFreeMap · OpenMapTiles · © OpenStreetMap contributors'
      }), 'bottom-right');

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
        rebuildOverlay();
        resolve(map);
      });

      map.on('click', function (e) {
        if (clickCb) clickCb({ lat: e.lngLat.lat, lng: e.lngLat.lng });
      });
      map.on('zoomend', function () { rebuildOverlay(); });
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
    isReady: function () { return ready; },
    beamRadius: beamRadius
  };
})(window);
