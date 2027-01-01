/*!
 * LumenSpot solar engine
 * Timezone-aware wrapper around SunCalc (BSD-2, mourner) + a light model for MapLibre.
 * All "local" times are the local wall-clock time at the spot's own IANA timezone,
 * never the visitor's timezone — that is the whole point of a travel photo app.
 */
(function (global) {
  'use strict';
  var RAD = Math.PI / 180;
  var DEG = 180 / Math.PI;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function toDeg(r) { return r * DEG; }
  function toRad(d) { return d * RAD; }

  /* ---- timezone helpers ---- */
  var fmtCache = {};
  function fmtFor(tz) {
    if (!fmtCache[tz]) {
      fmtCache[tz] = new Intl.DateTimeFormat('en-US', {
        timeZone: tz, hour12: false,
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      });
    }
    return fmtCache[tz];
  }

  /** offset of `tz` at instant `date`, in ms (local wall clock - UTC) */
  function tzOffsetMs(tz, date) {
    var parts = fmtFor(tz).formatToParts(date);
    var p = {};
    for (var i = 0; i < parts.length; i++) p[parts[i].type] = parts[i].value;
    var hour = Number(p.hour);
    if (hour === 24) hour = 0;
    var asUTC = Date.UTC(Number(p.year), Number(p.month) - 1, Number(p.day), hour,
      Number(p.minute), Number(p.second));
    var ms = date.getTime() - date.getMilliseconds();
    return asUTC - ms;
  }

  /** Convert a local wall-clock date+minute at `tz` into a real UTC instant. */
  function zonedToUtc(dateStr, minutes, tz) {
    var bits = String(dateStr).split('-').map(Number);
    var y = bits[0], mo = bits[1], d = bits[2];
    var h = Math.floor(minutes / 60), mi = Math.round(minutes % 60);
    var guess = Date.UTC(y, mo - 1, d, h, mi, 0);
    var off = tzOffsetMs(tz, new Date(guess));
    var ts = guess - off;
    off = tzOffsetMs(tz, new Date(ts));   // refine across DST edges
    ts = guess - off;
    return new Date(ts);
  }

  function minutesInTz(date, tz) {
    if (!date || isNaN(date.getTime())) return null;
    var parts = fmtFor(tz).formatToParts(date);
    var p = {};
    for (var i = 0; i < parts.length; i++) p[parts[i].type] = parts[i].value;
    var h = Number(p.hour) % 24;
    return h * 60 + Number(p.minute);
  }

  /** YYYY-MM-DD of "right now" in the given IANA timezone (the spot's own calendar day). */
  function todayInTz(tz) {
    try {
      var parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
      var o = {};
      for (var i = 0; i < parts.length; i++) o[parts[i].type] = parts[i].value;
      return o.year + '-' + o.month + '-' + o.day;
    } catch (e) { return null; }
  }

  /** Minutes past local midnight "right now" in the given IANA timezone. */
  function nowMinutesInTz(tz) {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour12: false, hour: '2-digit', minute: '2-digit' }).formatToParts(new Date());
      var o = {};
      for (var i = 0; i < parts.length; i++) o[parts[i].type] = parts[i].value;
      return (Number(o.hour) % 24) * 60 + Number(o.minute);
    } catch (e) { return null; }
  }

  /** Days offset on a YYYY-MM-DD calendar string (UTC-safe). */
  function addDays(dateStr, n) {
    var b = String(dateStr).split('-').map(Number);
    var d = new Date(Date.UTC(b[0], b[1] - 1, b[2] + n));
    return d.getUTCFullYear() + '-' + ('0' + (d.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + d.getUTCDate()).slice(-2);
  }

  /**
   * CSS gradient for the time slider track, built from the day's real light
   * windows exactly like the map colours: night → blue → golden → day → …
   */
  function trackGradient(w, fromMin, toMin) {
    if (!w || w.polar) return null;
    var NIGHT = '#1a2238', BLUE = '#3b5bdb', GOLDEN = '#f2a33c', DAY = '#bfe0ff';
    var span = toMin - fromMin;
    if (!(span > 0)) return null;
    function pct(m) { return Math.max(0, Math.min(100, ((m - fromMin) / span) * 100)); }
    var dawn = w.amBlue[0], sunrise = w.sunrise, ghEnd = w.amGolden[1];
    var ghStart = w.pmGolden[0], sunset = w.sunset, dusk = w.pmBlue[1];
    var segs = [
      [fromMin, dawn, NIGHT], [dawn, sunrise, BLUE], [sunrise, ghEnd, GOLDEN],
      [ghEnd, ghStart, DAY], [ghStart, sunset, GOLDEN], [sunset, dusk, BLUE], [dusk, toMin, NIGHT]
    ];
    var stops = [];
    for (var i = 0; i < segs.length; i++) {
      var a = Math.max(fromMin, segs[i][0]), b = Math.min(toMin, segs[i][1]);
      if (!(b > a)) continue;
      stops.push(segs[i][2] + ' ' + pct(a).toFixed(1) + '%', segs[i][2] + ' ' + pct(b).toFixed(1) + '%');
    }
    if (stops.length < 2) return null;
    return 'linear-gradient(90deg,' + stops.join(',') + ')';
  }

  function fmtClock(minutes) {
    if (minutes == null || isNaN(minutes)) return '--:--';
    var m = ((Math.round(minutes) % 1440) + 1440) % 1440;
    return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2);
  }

  function fmtDateLocal(date, tz, lang) {
    if (!date || isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(lang === 'en' ? 'en-GB' : 'ko-KR', {
      timeZone: tz, month: 'short', day: 'numeric', weekday: 'short'
    }).format(date);
  }

  /* ---- solar position ---- */
  function positionAt(lat, lng, dateStr, minutes, tz) {
    var date = zonedToUtc(dateStr, minutes, tz);
    var pos = global.SunCalc.getPosition(date, lat, lng);
    return {
      instant: date,
      altitude: toDeg(pos.altitude),
      azimuth: (toDeg(pos.azimuth) + 180 + 360) % 360   // compass: 0=N, 90=E, 180=S, 270=W
    };
  }

  function dayTimes(lat, lng, dateStr, tz) {
    var noon = zonedToUtc(dateStr, 720, tz);
    var t = global.SunCalc.getTimes(noon, lat, lng);
    var m = {};
    Object.keys(t).forEach(function (k) { m[k] = minutesInTz(t[k], tz); });
    m._raw = t;
    var ok = m.sunrise != null && m.sunset != null;
    m.valid = ok;
    m.polar = !ok;
    return m;
  }

  /* ---- phase + light model ---- */
  function phaseOf(alt) {
    if (alt > 6) return 'day';
    if (alt > -1) return 'golden';
    if (alt > -6) return 'blue';
    return 'night';
  }

  function hexLerp(a, b, t) {
    function hex(c) { return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]; }
    var A = hex(a), B = hex(b);
    var o = '#';
    for (var i = 0; i < 3; i++) {
      o += ('0' + Math.round(A[i] + (B[i] - A[i]) * t).toString(16)).slice(-2);
    }
    return o;
  }

  /**
   * MapLibre light for the current sun.
   * anchor:"map" reads azimuth as degrees clockwise from due north, and polar
   * as 0 = directly overhead, 180 = directly below — which is exactly the
   * sun altitude/azimuth pair, so the 3D extrusion shading tracks real sun.
   */
  function mapLight(alt, az) {
    var phase = phaseOf(alt);
    var color, intensity;
    if (phase === 'day') {
      color = hexLerp('#ffe9c9', '#ffffff', clamp((alt - 6) / 34, 0, 1));
      intensity = 0.42 + 0.14 * clamp((alt - 6) / 40, 0, 1);
    } else if (phase === 'golden') {
      color = hexLerp('#ff8c3f', '#ffd9a5', clamp((alt + 1) / 7, 0, 1));
      intensity = 0.62;
    } else if (phase === 'blue') {
      color = '#7d8ff2';
      intensity = 0.34;
    } else {
      color = '#44547e';
      intensity = 0.14;
    }
    var polar = alt > 0 ? clamp(90 - alt, 6, 88) : 88;
    return {
      phase: phase,
      color: color,
      intensity: intensity,
      position: [1.15, az, polar],
      kelvin: alt > 0 ? Math.round(clamp(1900 + alt * 470, 1900, 6500)) : 9000 + Math.round(clamp(-alt, 0, 18) * 100)
    };
  }

  /** Ground overlay tint that mimics the sky's colour cast on the city. */
  function ambientTint(alt) {
    var phase = phaseOf(alt);
    if (phase === 'day') return 'rgba(12, 16, 28, 0.10)';
    if (phase === 'golden') {
      var k = clamp((alt + 1) / 7, 0, 1);
      return 'rgba(255, 132, 48, ' + (0.18 - k * 0.1).toFixed(3) + ')';
    }
    if (phase === 'blue') return 'rgba(26, 44, 110, 0.34)';
    return 'rgba(6, 10, 26, 0.52)';
  }

  function skySpec(alt) {
    var phase = phaseOf(alt);
    if (phase === 'day') return { 'sky-color': '#8ec7ff', 'horizon-color': '#dfe9f5', 'fog-color': '#c9d8e8', 'sky-horizon-blend': 0.6, 'fog-ground-blend': 0.7 };
    if (phase === 'golden') {
      var k = clamp((alt + 1) / 7, 0, 1);
      return {
        'sky-color': hexLerp('#3a2a52', '#5aa7f0', k),
        'horizon-color': hexLerp('#ff8a3d', '#ffd9a0', k),
        'fog-color': hexLerp('#c96a34', '#dfe0e8', k),
        'sky-horizon-blend': 0.7,
        'fog-ground-blend': 0.85
      };
    }
    if (phase === 'blue') return { 'sky-color': '#101a3d', 'horizon-color': '#2b3d7a', 'fog-color': '#1a2547', 'sky-horizon-blend': 0.8, 'fog-ground-blend': 0.9 };
    return { 'sky-color': '#05070f', 'horizon-color': '#0d1426', 'fog-color': '#080b16', 'sky-horizon-blend': 0.9, 'fog-ground-blend': 1 };
  }

  /** The day's key windows, as local minutes. */
  function windows(lat, lng, dateStr, tz) {
    var t = dayTimes(lat, lng, dateStr, tz);
    if (!t.valid) {
      return { polar: true, times: t };
    }
    // Near the poles the evening light can run past local midnight (e.g. Reykjavik in June:
    // sunset 00:05). Unwrap those minutes past 24:00 so durations stay positive; fmtClock wraps them back.
    var ss = t.sunset;
    var gh = t.goldenHour != null ? t.goldenHour : t.sunset - 30;
    if (gh > ss) ss += 1440;
    var dusk = t.dusk != null ? t.dusk : t.sunset + 28;
    if (dusk < ss) dusk += 1440;
    var amEnd = t.goldenHourEnd != null ? t.goldenHourEnd : t.sunrise + 30;
    if (amEnd < t.sunrise) amEnd += 1440;
    var dawn = t.dawn != null ? t.dawn : t.sunrise - 28;
    if (dawn > t.sunrise) dawn -= 1440;
    var out = {
      polar: false,
      times: t,
      sunrise: t.sunrise,
      sunset: ss,
      solarNoon: t.solarNoon,
      amGolden: [t.sunrise, amEnd],
      pmGolden: [gh, ss],
      amBlue: [dawn, t.sunrise],
      pmBlue: [ss, dusk]
    };
    return out;
  }

  function jumpTargets(lat, lng, dateStr, tz) {
    var w = windows(lat, lng, dateStr, tz);
    if (w.polar) return { am: 420, noon: 720, pm: 1020, blue: 1140 };
    return {
      am: Math.round((w.amGolden[0] + w.amGolden[1]) / 2),
      noon: Math.round(w.solarNoon),
      pm: Math.round((w.pmGolden[0] + w.pmGolden[1]) / 2),
      blue: Math.round((w.pmBlue[0] + w.pmBlue[1]) / 2)
    };
  }

  /** Short human label for a compass bearing, localised. */
  function compassLabel(az, lang) {
    var names = lang === 'en'
      ? ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
      : ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];
    return names[Math.round((((az % 360) + 360) % 360) / 45) % 8];
  }

  global.LSSun = {
    RAD: RAD,
    clamp: clamp,
    toDeg: toDeg,
    toRad: toRad,
    zonedToUtc: zonedToUtc,
    minutesInTz: minutesInTz,
    fmtClock: fmtClock,
    fmtDateLocal: fmtDateLocal,
    todayInTz: todayInTz,
    nowMinutesInTz: nowMinutesInTz,
    addDays: addDays,
    trackGradient: trackGradient,
    positionAt: positionAt,
    dayTimes: dayTimes,
    phaseOf: phaseOf,
    mapLight: mapLight,
    ambientTint: ambientTint,
    skySpec: skySpec,
    windows: windows,
    jumpTargets: jumpTargets,
    compassLabel: compassLabel,
    hexLerp: hexLerp
  };
})(window);
