/*!
 * LumenSpot — 7-day golden-hour calendar, light score, Open-Meteo weather and share card.
 * Shared by the main app (KO/EN), the static golden-hour city pages (KO/EN/JA) and the hub.
 * Depends on vendor/suncalc.js + js/sun.js (window.LSSun).
 */
(function (global) {
  'use strict';
  var S = global.LSSun;

  var WEATHER_URL = 'https://api.open-meteo.com/v1/forecast';

  /* ---------------- strings (ko / en / ja) ---------------- */
  var STR = {
    ko: {
      headDate: '날짜', headRise: '일출', headAmG: '아침 골든', headSet: '일몰', headPmG: '저녁 골든',
      headBlue: '저녁 블루', headWx: '날씨·구름', headScore: '빛 점수',
      best: '이번 주 베스트', cloudy: '구름', astroTag: '천문',
      lblExcellent: '최고', lblGood: '좋음', lblFair: '보통', lblPoor: '약함',
      noteLoading: '구름 예보를 불러오는 중…',
      noteWeather: '빛 점수는 골든아워 길이(천문)에 구름·강수·가시거리(Open-Meteo)를 반영해 계산합니다.',
      noteAstro: '구름 예보를 불러오지 못해 천문 계산(골든아워 길이)만으로 계산한 점수입니다.',
      noteStatic: '천문 계산 기준 · 접속하면 오늘 날짜와 구름 예보로 자동 갱신됩니다.',
      polar: '백야·극야',
      cardKicker: '7-DAY GOLDEN HOUR', cardFoot: 'LumenSpot · 3D 골든아워 지도 · roqukftas.github.io/lumenspot',
      cardScore: '빛 점수', cardBest: '★ BEST', cardCloud: '구름',
      copied: '링크가 복사되었습니다', copyFail: '링크를 복사하지 못했습니다',
      cardSaved: '공유 카드를 저장했습니다', cardFail: '공유 카드를 만들지 못했습니다',
      wd: ['일', '월', '화', '수', '목', '금', '토'],
      wx: { 0: '맑음', 1: '대체로 맑음', 2: '구름 조금', 3: '흐림', 45: '안개', 48: '안개', 51: '이슬비', 53: '이슬비', 55: '이슬비', 56: '이슬비', 57: '이슬비', 61: '비', 63: '비', 65: '강한 비', 66: '어는 비', 67: '어는 비', 71: '눈', 73: '눈', 75: '많은 눈', 77: '눈', 80: '소나기', 81: '소나기', 82: '강한 소나기', 85: '눈 소나기', 86: '눈 소나기', 95: '뇌우', 96: '뇌우', 99: '뇌우' },
      wxIcon: { 0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️', 45: '🌫️', 48: '🌫️', 51: '🌦️', 53: '🌦️', 55: '🌦️', 56: '🌦️', 57: '🌦️', 61: '🌧️', 63: '🌧️', 65: '🌧️', 66: '🌧️', 67: '🌧️', 71: '🌨️', 73: '🌨️', 75: '🌨️', 77: '🌨️', 80: '🌦️', 81: '🌦️', 82: '🌧️', 85: '🌨️', 86: '🌨️', 95: '⛈️', 96: '⛈️', 99: '⛈️' }
    },
    en: {
      headDate: 'Date', headRise: 'Sunrise', headAmG: 'Morning golden', headSet: 'Sunset', headPmG: 'Evening golden',
      headBlue: 'Evening blue', headWx: 'Weather · cloud', headScore: 'Light score',
      best: 'Best this week', cloudy: 'Cloud', astroTag: 'astro',
      lblExcellent: 'Excellent', lblGood: 'Good', lblFair: 'Fair', lblPoor: 'Poor',
      noteLoading: 'Loading the cloud forecast…',
      noteWeather: 'Light score combines the golden-hour length (astronomy) with cloud, rain and visibility from Open-Meteo.',
      noteAstro: 'The cloud forecast could not be loaded, so the score uses astronomy (golden-hour length) only.',
      noteStatic: 'Astronomy snapshot · the page refreshes today’s times and cloud forecast when you open it.',
      polar: 'Polar day / night',
      cardKicker: '7-DAY GOLDEN HOUR', cardFoot: 'LumenSpot · 3D golden-hour map · roqukftas.github.io/lumenspot',
      cardScore: 'Light score', cardBest: '★ BEST', cardCloud: 'Cloud',
      copied: 'Link copied', copyFail: 'Could not copy the link',
      cardSaved: 'Share card saved', cardFail: 'Could not create the share card',
      wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      wx: { 0: 'Clear', 1: 'Mostly clear', 2: 'Partly cloudy', 3: 'Overcast', 45: 'Fog', 48: 'Fog', 51: 'Drizzle', 53: 'Drizzle', 55: 'Drizzle', 56: 'Drizzle', 57: 'Drizzle', 61: 'Rain', 63: 'Rain', 65: 'Heavy rain', 66: 'Freezing rain', 67: 'Freezing rain', 71: 'Snow', 73: 'Snow', 75: 'Heavy snow', 77: 'Snow', 80: 'Showers', 81: 'Showers', 82: 'Heavy showers', 85: 'Snow showers', 86: 'Snow showers', 95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm' },
      wxIcon: { 0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️', 45: '🌫️', 48: '🌫️', 51: '🌦️', 53: '🌦️', 55: '🌦️', 56: '🌦️', 57: '🌦️', 61: '🌧️', 63: '🌧️', 65: '🌧️', 66: '🌧️', 67: '🌧️', 71: '🌨️', 73: '🌨️', 75: '🌨️', 77: '🌨️', 80: '🌦️', 81: '🌦️', 82: '🌧️', 85: '🌨️', 86: '🌨️', 95: '⛈️', 96: '⛈️', 99: '⛈️' }
    },
    ja: {
      headDate: '日付', headRise: '日の出', headAmG: '朝ゴールデン', headSet: '日の入り', headPmG: '夕ゴールデン',
      headBlue: '夕ブルー', headWx: '天気·雲', headScore: '光スコア',
      best: '今週ベスト', cloudy: '雲', astroTag: '天文',
      lblExcellent: '最高', lblGood: '良い', lblFair: '普通', lblPoor: '弱い',
      noteLoading: '雲の予報を読み込んでいます…',
      noteWeather: '光スコアはゴールデンアワーの長さ（天文）に雲・降水・視程（Open-Meteo）を加味して計算します。',
      noteAstro: '雲の予報を取得できなかったため、天文計算（ゴールデンアワーの長さ）のみで計算したスコアです。',
      noteStatic: '天文計算のスナップショット · ページを開くと今日の日付と雲予報で自動更新されます。',
      polar: '白夜・極夜',
      cardKicker: '7-DAY GOLDEN HOUR', cardFoot: 'LumenSpot · 3Dゴールデンアワーマップ · roqukftas.github.io/lumenspot',
      cardScore: '光スコア', cardBest: '★ BEST', cardCloud: '雲',
      copied: 'リンクをコピーしました', copyFail: 'リンクをコピーできませんでした',
      cardSaved: 'シェアカードを保存しました', cardFail: 'シェアカードを作成できませんでした',
      wd: ['日', '月', '火', '水', '木', '金', '土'],
      wx: { 0: '快晴', 1: '晴れ', 2: '晴れ時々曇り', 3: '曇り', 45: '霧', 48: '霧', 51: '霧雨', 53: '霧雨', 55: '霧雨', 56: '霧雨', 57: '霧雨', 61: '雨', 63: '雨', 65: '強い雨', 66: '着氷性の雨', 67: '着氷性の雨', 71: '雪', 73: '雪', 75: '大雪', 77: '雪', 80: 'にわか雨', 81: 'にわか雨', 82: '強いにわか雨', 85: 'にわか雪', 86: 'にわか雪', 95: '雷雨', 96: '雷雨', 99: '雷雨' },
      wxIcon: { 0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️', 45: '🌫️', 48: '🌫️', 51: '🌦️', 53: '🌦️', 55: '🌦️', 56: '🌦️', 57: '🌦️', 61: '🌧️', 63: '🌧️', 65: '🌧️', 66: '🌧️', 67: '🌧️', 71: '🌨️', 73: '🌨️', 75: '🌨️', 77: '🌨️', 80: '🌦️', 81: '🌦️', 82: '🌧️', 85: '🌨️', 86: '🌨️', 95: '⛈️', 96: '⛈️', 99: '⛈️' }
    }
  };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function pad(n) { return ('0' + n).slice(-2); }
  function langOf(lang) { return STR[lang] ? lang : 'ko'; }
  function str(lang, key) { var d = STR[langOf(lang)]; return d[key] != null ? d[key] : STR.ko[key]; }

  function parseDate(dateStr) {
    var b = String(dateStr).split('-').map(Number);
    return { y: b[0], m: b[1], d: b[2], wd: new Date(Date.UTC(b[0], b[1] - 1, b[2])).getUTCDay() };
  }

  function monthDay(dateStr, lang) {
    var p = parseDate(dateStr);
    if (lang === 'en') {
      var mn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return mn[p.m - 1] + ' ' + p.d;
    }
    return p.m + '/' + p.d;
  }

  function weekday(dateStr, lang) {
    var p = parseDate(dateStr);
    return str(lang, 'wd')[p.wd];
  }

  function monthDayLong(dateStr, lang) {
    var p = parseDate(dateStr);
    if (lang === 'ko') return p.m + '월 ' + p.d + '일';
    if (lang === 'ja') return p.m + '月' + p.d + '日';
    var mn = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return p.d + ' ' + mn[p.m - 1];
  }

  function fmtRange(startDate, n, lang) {
    var end = global.LSSun.addDays(startDate, n - 1);
    return monthDayLong(startDate, lang) + ' – ' + monthDayLong(end, lang);
  }

  /* ---------------- astronomy ---------------- */
  function astroScore(w) {
    if (!w || w.polar) return null;
    var g = w.pmGolden[1] - w.pmGolden[0];
    var b = w.pmBlue[1] - w.pmBlue[0];
    var s = 55 + Math.min(25, Math.max(0, (g - 20) * 0.8)) + Math.min(10, Math.max(0, (b - 20) * 0.5));
    return Math.round(Math.max(40, Math.min(90, s)));
  }

  function dayInfo(lat, lng, tz, dateStr) {
    var w = S.windows(lat, lng, dateStr, tz);
    var d = { date: dateStr, tz: tz, w: w, polar: !!w.polar, astro: null };
    if (w.polar) {
      d.sunrise = d.sunset = d.noon = null;
      d.amGolden = d.pmGolden = d.amBlue = d.pmBlue = [null, null];
      d.amDur = d.pmDur = null;
      return d;
    }
    d.sunrise = w.sunrise; d.sunset = w.sunset; d.noon = w.solarNoon;
    d.amGolden = w.amGolden; d.pmGolden = w.pmGolden;
    d.amBlue = w.amBlue; d.pmBlue = w.pmBlue;
    d.amDur = w.amGolden[1] - w.amGolden[0];
    d.pmDur = w.pmGolden[1] - w.pmGolden[0];
    var noonP = S.positionAt(lat, lng, dateStr, w.solarNoon, tz);
    d.noonAlt = noonP.altitude; d.noonAz = noonP.azimuth;
    d.sunriseAz = S.positionAt(lat, lng, dateStr, w.sunrise, tz).azimuth;
    d.sunsetAz = S.positionAt(lat, lng, dateStr, w.sunset, tz).azimuth;
    d.amMid = (w.amGolden[0] + w.amGolden[1]) / 2;
    var amP = S.positionAt(lat, lng, dateStr, d.amMid, tz);
    d.amAlt = amP.altitude; d.amAz = amP.azimuth;
    d.pmMid = (w.pmGolden[0] + w.pmGolden[1]) / 2;
    var pmP = S.positionAt(lat, lng, dateStr, d.pmMid, tz);
    d.pmAlt = pmP.altitude; d.pmAz = pmP.azimuth;
    d.astro = astroScore(w);
    return d;
  }

  function computeDays(lat, lng, tz, startDate, n) {
    n = n || 7;
    var out = [];
    for (var i = 0; i < n; i++) out.push(dayInfo(lat, lng, tz, S.addDays(startDate, i)));
    return out;
  }

  /* ---------------- weather (Open-Meteo, key-free, CORS *) ---------------- */
  var wxCache = {};
  var WX_TTL = 30 * 60 * 1000;

  function weatherKey(lat, lng, tz) {
    return lat.toFixed(2) + ',' + lng.toFixed(2) + ',' + tz;
  }

  function fetchWeather(lat, lng, tz, force) {
    var key = weatherKey(lat, lng, tz);
    var hit = wxCache[key];
    if (!force && hit && (Date.now() - hit.at) < WX_TTL) return hit.promise;
    var url = WEATHER_URL +
      '?latitude=' + encodeURIComponent(lat.toFixed(4)) +
      '&longitude=' + encodeURIComponent(lng.toFixed(4)) +
      '&hourly=cloud_cover,cloud_cover_low,cloud_cover_mid,cloud_cover_high,precipitation_probability,precipitation,visibility,weather_code' +
      '&timezone=' + encodeURIComponent(tz) + '&forecast_days=7';
    var promise = fetch(url, { mode: 'cors' }).then(function (r) {
      if (!r.ok) throw new Error('weather http ' + r.status);
      return r.json();
    }).then(function (j) {
      if (!j || !j.hourly || !j.hourly.time) throw new Error('weather payload');
      return j;
    });
    wxCache[key] = { at: Date.now(), promise: promise };
    promise.catch(function () { delete wxCache[key]; });
    return promise;
  }

  /** Pick the hour closest to the evening golden hour midpoint for each day. */
  function weatherByDay(json, days, tz) {
    var out = {};
    if (!json || !json.hourly || !json.hourly.time) return out;
    var H = json.hourly;
    var map = {};
    for (var i = 0; i < H.time.length; i++) map[H.time[i]] = i;
    days.forEach(function (d) {
      var target = d.pmMid != null ? Math.floor(d.pmMid / 60) : 17;
      target = clamp(target, 0, 23);
      var idx = map[d.date + 'T' + pad(target) + ':00'];
      if (idx == null) {
        // fallback: any hour of that day (closest to 17:00 local)
        var bestH = 99, bestIdx = null;
        for (var h = 0; h < 24; h++) {
          var k = d.date + 'T' + pad(h) + ':00';
          if (map[k] != null && Math.abs(h - 17) < bestH) { bestH = Math.abs(h - 17); bestIdx = map[k]; }
        }
        idx = bestIdx;
      }
      if (idx == null) return;
      function num(arr) { return arr && arr[idx] != null ? Number(arr[idx]) : null; }
      out[d.date] = {
        cloud: num(H.cloud_cover), low: num(H.cloud_cover_low), mid: num(H.cloud_cover_mid), high: num(H.cloud_cover_high),
        precipProb: num(H.precipitation_probability), precip: num(H.precipitation), vis: num(H.visibility), code: num(H.weather_code)
      };
    });
    return out;
  }

  function fetchWeatherDays(lat, lng, tz, days) {
    return fetchWeather(lat, lng, tz).then(function (j) { return weatherByDay(j, days, tz); });
  }

  /* ---------------- scoring ---------------- */
  function scoreDay(day, wx) {
    if (day.astro == null) return { score: null, hasWeather: false, wx: null, code: null };
    if (!wx || wx.cloud == null) {
      return { score: day.astro, hasWeather: false, wx: wx || null, code: wx ? wx.code : null };
    }
    var c = clamp(wx.cloud, 0, 100);
    var cf = c <= 35 ? (0.72 + 0.28 * (c / 35)) : (1 - 0.90 * Math.pow((c - 35) / 65, 1.25));
    var vis = wx.vis == null ? 15000 : wx.vis;
    var vf = clamp(vis / 20000, 0, 1);
    var pp = wx.precipProb == null ? 0 : clamp(wx.precipProb, 0, 100);
    var pr = wx.precip == null ? 0 : wx.precip;
    var pf = 1 - (pp / 100) * 0.6;
    var low = wx.low == null ? 0 : clamp(wx.low, 0, 100);
    var lowPen = clamp((low - 60) / 40, 0, 1) * 8;
    var rainPen = pr > 2 ? 8 : (pr > 0.4 ? 4 : 0);
    var s = day.astro * 0.30 + cf * 55 + vf * 10 + pf * 5 - rainPen - lowPen;
    return { score: Math.max(5, Math.min(98, Math.round(s))), hasWeather: true, wx: wx, code: wx.code };
  }

  function scoreDays(days, wxMap) {
    var scored = days.map(function (d) { return scoreDay(d, wxMap ? wxMap[d.date] : null); });
    var bestIdx = -1, bestScore = -1;
    scored.forEach(function (s, i) {
      if (s.score != null && s.score > bestScore) { bestScore = s.score; bestIdx = i; }
    });
    return { scored: scored, bestIdx: bestIdx, anyWeather: scored.some(function (s) { return s.hasWeather; }) };
  }

  function scoreBand(score) {
    if (score == null) return 'none';
    if (score >= 82) return 'top';
    if (score >= 68) return 'good';
    if (score >= 52) return 'fair';
    return 'poor';
  }

  function scoreLabel(score, hasWeather, lang) {
    if (score == null) return '—';
    var band = scoreBand(score);
    if (band === 'top') return str(lang, 'lblExcellent');
    if (band === 'good') return str(lang, 'lblGood');
    if (band === 'fair') return str(lang, 'lblFair');
    return str(lang, 'lblPoor');
  }

  function weatherInfo(code, lang) {
    var d = STR[langOf(lang)];
    if (code == null || isNaN(code)) return { icon: '·', text: '' };
    code = Number(code);
    return { icon: d.wxIcon[code] || '☁️', text: d.wx[code] || (lang === 'en' ? 'Cloudy' : (lang === 'ja' ? '曇り' : '흐림')) };
  }

  /* ---------------- table HTML (same markup on the app + city pages) ---------------- */
  function headHtml(lang) {
    var d = STR[langOf(lang)];
    return '<tr>' +
      '<th scope="col">' + d.headDate + '</th>' +
      '<th scope="col">' + d.headRise + '</th>' +
      '<th scope="col">' + d.headAmG + '</th>' +
      '<th scope="col">' + d.headSet + '</th>' +
      '<th scope="col">' + d.headPmG + '</th>' +
      '<th scope="col">' + d.headBlue + '</th>' +
      '<th scope="col">' + d.headWx + '</th>' +
      '<th scope="col">' + d.headScore + '</th>' +
      '</tr>';
  }

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  function rowHtml(day, sc, lang, isBest) {
    var d = STR[langOf(lang)];
    var dateLabel = '<b>' + esc(monthDay(day.date, lang)) + '</b> <span class="g7-wd">(' + esc(weekday(day.date, lang)) + ')</span>';
    if (day.polar) {
      return '<tr class="g7-row' + (isBest ? ' is-best' : '') + '" data-date="' + esc(day.date) + '">' +
        '<td class="g7-date">' + dateLabel + '</td>' +
        '<td colspan="6" class="g7-polar">' + esc(str(lang, 'polar')) + '</td>' +
        '<td class="g7-scorecell"><span class="g7-score none">—</span></td></tr>';
    }
    var wx = sc.wx;
    var wcell = '<span class="g7-wxna">—</span>';
    if (wx && wx.cloud != null) {
      var wi = weatherInfo(wx.code, lang);
      wcell = '<span class="g7-wx-ico" aria-hidden="true">' + wi.icon + '</span>' +
        '<span class="g7-wx-txt">' + esc(wi.text) + '</span>' +
        '<span class="g7-wx-cloud mono">' + esc(str(lang, 'cloudy')) + ' ' + Math.round(wx.cloud) + '%</span>';
    }
    var band = scoreBand(sc.score);
    var slabel = sc.hasWeather ? scoreLabel(sc.score, true, lang) : (lang === 'en' ? 'astro' : (lang === 'ja' ? '天文' : '천문'));
    var scoreCell = '<span class="g7-score ' + band + '">' + (sc.score == null ? '—' : sc.score) + '</span>' +
      '<i class="g7-slabel">' + esc(slabel) + '</i>' + (isBest ? '<em class="g7-best">' + esc(d.best) + '</em>' : '');
    return '<tr class="g7-row' + (isBest ? ' is-best' : '') + '" data-date="' + esc(day.date) + '">' +
      '<td class="g7-date">' + dateLabel + '</td>' +
      '<td class="mono">' + S.fmtClock(day.sunrise) + '</td>' +
      '<td class="mono g7-gold">' + S.fmtClock(day.amGolden[0]) + '–' + S.fmtClock(day.amGolden[1]) + '</td>' +
      '<td class="mono">' + S.fmtClock(day.sunset) + '</td>' +
      '<td class="mono g7-gold">' + S.fmtClock(day.pmGolden[0]) + '–' + S.fmtClock(day.pmGolden[1]) + '</td>' +
      '<td class="mono g7-blue">' + S.fmtClock(day.pmBlue[0]) + '–' + S.fmtClock(day.pmBlue[1]) + '</td>' +
      '<td class="g7-wxcell">' + wcell + '</td>' +
      '<td class="g7-scorecell">' + scoreCell + '</td></tr>';
  }

  function rowsHtml(days, scored, lang, bestIdx) {
    return days.map(function (d, i) { return rowHtml(d, scored[i], lang, i === bestIdx); }).join('');
  }

  /* ---------------- share card (canvas -> PNG) ---------------- */
  var FONT = '"Pretendard","Apple SD Gothic Neo","Noto Sans KR","Noto Sans JP","Hiragino Sans","Malgun Gothic",sans-serif';
  var MONO = 'ui-monospace,Menlo,Consolas,monospace';

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  /**
   * opts: { title, subtitle, days, scored, bestIdx, lang, anyWeather }
   * Returns a 1200x630 canvas.
   */
  function makeShareCard(opts) {
    var lang = langOf(opts.lang);
    var d = STR[lang];
    var W = 1200, H = 630;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var c = cv.getContext('2d');

    // background
    c.fillStyle = '#0d0e12';
    c.fillRect(0, 0, W, H);
    var g1 = c.createRadialGradient(W - 120, 20, 10, W - 120, 20, 520);
    g1.addColorStop(0, 'rgba(242,163,60,0.30)');
    g1.addColorStop(1, 'rgba(242,163,60,0)');
    c.fillStyle = g1; c.fillRect(0, 0, W, H);
    var g2 = c.createRadialGradient(60, H, 10, 60, H, 480);
    g2.addColorStop(0, 'rgba(111,140,255,0.20)');
    g2.addColorStop(1, 'rgba(111,140,255,0)');
    c.fillStyle = g2; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 2; c.strokeRect(1, 1, W - 2, H - 2);

    // brand
    rr(c, 52, 38, 36, 36, 9); c.fillStyle = '#f2a33c'; c.fill();
    c.fillStyle = '#17110a'; c.font = '800 17px ' + MONO; c.textBaseline = 'middle'; c.textAlign = 'center';
    c.fillText('LS', 70, 57);
    c.textAlign = 'left';
    c.fillStyle = '#f4f1ea'; c.font = '800 22px ' + FONT;
    c.fillText('LumenSpot', 100, 57);
    c.fillStyle = '#8a867d'; c.font = '600 15px ' + MONO;
    c.fillText(d.cardKicker, 100, 82);
    c.textAlign = 'right';
    c.fillStyle = '#a29e95'; c.font = '600 15px ' + MONO;
    c.fillText('roqukftas.github.io/lumenspot', W - 52, 55);
    c.textAlign = 'left';

    // title
    c.fillStyle = '#f4f1ea';
    c.font = '800 40px ' + FONT;
    c.fillText(opts.title, 52, 138, 760);
    c.fillStyle = '#a29e95'; c.font = '600 18px ' + FONT;
    c.fillText(opts.subtitle, 52, 172, 1100);

    // 7 columns
    var days = opts.days || [];
    var n = days.length || 7;
    var x0 = 52, gap = 10;
    var cw = (W - x0 * 2 - gap * (n - 1)) / n;
    var top = 198, ch = 344;
    for (var i = 0; i < n; i++) {
      var day = days[i], sc = opts.scored[i];
      var x = x0 + i * (cw + gap);
      var isBest = i === opts.bestIdx && sc && sc.score != null;
      rr(c, x, top, cw, ch, 16);
      c.fillStyle = isBest ? 'rgba(242,163,60,0.13)' : 'rgba(255,255,255,0.035)';
      c.fill();
      c.strokeStyle = isBest ? 'rgba(242,163,60,0.75)' : 'rgba(255,255,255,0.10)';
      c.lineWidth = isBest ? 2.5 : 1.5; c.stroke();

      var tx = x + 14;
      c.textAlign = 'left';
      c.fillStyle = isBest ? '#ffcf87' : '#a29e95';
      c.font = '700 17px ' + FONT;
      c.fillText(weekday(day.date, lang), tx, top + 28);
      c.fillStyle = '#f4f1ea'; c.font = '800 24px ' + MONO;
      c.fillText(monthDay(day.date, lang), tx, top + 58);
      if (isBest) {
        c.fillStyle = '#f2a33c'; c.font = '800 13px ' + MONO; c.textAlign = 'right';
        c.fillText(d.cardBest, x + cw - 12, top + 28);
        c.textAlign = 'left';
      }

      if (day.polar) {
        c.fillStyle = '#a29e95'; c.font = '600 15px ' + FONT;
        c.fillText(str(lang, 'polar'), tx, top + 130, cw - 24);
      } else {
        // sunrise / sunset
        c.fillStyle = '#8a867d'; c.font = '600 13px ' + FONT;
        c.fillText(d.headRise, tx, top + 98);
        c.fillText(d.headSet, tx, top + 156);
        c.fillStyle = '#f4f1ea'; c.font = '700 21px ' + MONO;
        c.fillText(S.fmtClock(day.sunrise), tx, top + 120);
        c.fillText(S.fmtClock(day.sunset), tx, top + 178);
        // golden
        c.fillStyle = '#8a867d'; c.font = '600 13px ' + FONT;
        c.fillText(d.headPmG, tx, top + 214);
        c.fillStyle = '#ffcf87'; c.font = '700 18px ' + MONO;
        c.fillText(S.fmtClock(day.pmGolden[0]) + '–' + S.fmtClock(day.pmGolden[1]), tx, top + 238, cw - 24);
        // cloud
        if (sc && sc.wx && sc.wx.cloud != null) {
          c.fillStyle = '#a29e95'; c.font = '600 14px ' + MONO;
          c.fillText(d.cardCloud + ' ' + Math.round(sc.wx.cloud) + '%', tx, top + 270);
        } else {
          c.fillStyle = '#6f6c66'; c.font = '600 14px ' + FONT;
          c.fillText(str(lang, 'astroTag'), tx, top + 270);
        }
      }
      // score
      var band = sc ? scoreBand(sc.score) : 'none';
      var bandColor = { top: '#46c191', good: '#9ad16b', fair: '#f2a33c', poor: '#ef6b5a', none: '#8a867d' }[band];
      c.fillStyle = bandColor;
      c.font = '800 38px ' + MONO;
      c.fillText(sc && sc.score != null ? String(sc.score) : '—', tx, top + 314);
      c.font = '700 14px ' + FONT;
      c.fillText(sc && sc.score != null ? scoreLabel(sc.score, sc.hasWeather, lang) : '', tx + (sc && sc.score != null ? 62 : 0), top + 318);
    }

    // footer
    c.fillStyle = '#8a867d'; c.font = '600 14px ' + FONT;
    c.fillText(opts.footer || str(lang, 'noteWeather'), 52, 580, 1096);
    c.fillStyle = '#6f6c66'; c.font = '600 13px ' + MONO;
    c.fillText(d.cardFoot, 52, 604, 1096);
    return cv;
  }

  function downloadCanvas(canvas, filename) {
    return new Promise(function (resolve, reject) {
      try {
        function save(href, revoke) {
          var a = document.createElement('a');
          a.href = href; a.download = filename;
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          if (revoke) setTimeout(function () { URL.revokeObjectURL(href); }, 4000);
          resolve(true);
        }
        if (canvas.toBlob) {
          canvas.toBlob(function (blob) {
            if (!blob) { reject(new Error('no blob')); return; }
            save(URL.createObjectURL(blob), true);
          }, 'image/png');
        } else {
          save(canvas.toDataURL('image/png'), false);
        }
      } catch (e) { reject(e); }
    });
  }

  function copyText(text) {
    return new Promise(function (resolve) {
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = text; ta.setAttribute('readonly', '');
          ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
          document.body.appendChild(ta); ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          resolve(!!ok);
        } catch (e) { resolve(false); }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { resolve(true); }, fallback);
      } else fallback();
    });
  }

  global.LSGolden7 = {
    STR: STR,
    str: str,
    langOf: langOf,
    pad: pad,
    clamp: clamp,
    monthDay: monthDay,
    monthDayLong: monthDayLong,
    weekday: weekday,
    fmtRange: fmtRange,
    astroScore: astroScore,
    dayInfo: dayInfo,
    computeDays: computeDays,
    fetchWeather: fetchWeather,
    fetchWeatherDays: fetchWeatherDays,
    weatherByDay: weatherByDay,
    scoreDay: scoreDay,
    scoreDays: scoreDays,
    scoreBand: scoreBand,
    scoreLabel: scoreLabel,
    weatherInfo: weatherInfo,
    headHtml: headHtml,
    rowHtml: rowHtml,
    rowsHtml: rowsHtml,
    makeShareCard: makeShareCard,
    downloadCanvas: downloadCanvas,
    copyText: copyText
  };
})(window);
