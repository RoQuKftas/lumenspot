/*!
 * LumenSpot — client runtime for the static golden-hour city pages (KO / EN / JA).
 * Recomputes "today" in the city's own timezone (the HTML carries a build-time snapshot),
 * adds the Open-Meteo cloud forecast to the 7-day light score, and wires share link + share card.
 */
(function () {
  'use strict';
  var P = window.LSPAGE;
  if (!P || !window.LSSun || !window.LSGolden7) return;
  var S = window.LSSun;
  var G = window.LSGolden7;
  var lang = P.lang || 'ko';
  var $ = function (id) { return document.getElementById(id); };

  var DIR = {
    ko: ['북', '북동', '동', '남동', '남', '남서', '서', '북서'],
    en: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'],
    ja: ['北', '北東', '東', '南東', '南', '南西', '西', '北西']
  };
  var WD = {
    ko: ['월', '화', '수', '목', '금', '토', '일'],
    en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    ja: ['月', '火', '水', '木', '金', '土', '日']
  };
  var MON = {
    ko: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    ja: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']
  };
  var TX = {
    ko: {
      lead: '{city}의 {date} 기준 골든아워입니다. 일출은 {sunrise}, 일몰은 {sunset}이며, 아침 골든아워는 {amStart}–{amEnd}({amDur}분), 저녁 골든아워는 {pmStart}–{pmEnd}({pmDur}분)입니다. 일몰 뒤 블루아워는 {blueEnd}까지 이어지고, 태양은 남중 시각 {noon}에 고도 {noonAlt}°까지 오릅니다. 일몰 무렵 태양 방위각은 {setAz}°({setDir})입니다.',
      polarLead: '{city}의 {date}은 백야 또는 극야 기간이라 일출·일몰이 하루 안에 들지 않습니다.',
      min: '{n}분', hm: '{h}시간 {m}분',
      shadow: '약 {m}', noShadow: '해가 없어 그림자 없음',
      monthTitle: '{year}년 월별 일출·일몰',
      polar: '백야·극야'
    },
    en: {
      lead: 'Golden hour times for {city} on {date}. Sunrise is at {sunrise} and sunset at {sunset}; morning golden hour runs {amStart}–{amEnd} ({amDur} min) and evening golden hour {pmStart}–{pmEnd} ({pmDur} min). Blue hour after sunset lasts until {blueEnd}, and the sun reaches {noonAlt}° at solar noon ({noon}). At sunset the sun sits at azimuth {setAz}° ({setDir}).',
      polarLead: '{city} is in polar day or polar night on {date}, so the sun does not rise or set within the day.',
      min: '{n} min', hm: '{h}h {m}m',
      shadow: 'about {m}', noShadow: 'No sun — no shadow',
      monthTitle: '{year} month-by-month sunrise & sunset',
      polar: 'Polar day / night'
    },
    ja: {
      lead: '{city}の{date}のゴールデンアワーです。日の出は{sunrise}、日の入りは{sunset}。朝のゴールデンアワーは{amStart}〜{amEnd}（{amDur}分）、夕方のゴールデンアワーは{pmStart}〜{pmEnd}（{pmDur}分）です。日の入り後のブルーアワーは{blueEnd}まで続き、太陽は南中時刻{noon}に高度{noonAlt}°まで昇ります。日の入り時の太陽方位角は{setAz}°（{setDir}）です。',
      polarLead: '{city}の{date}は白夜または極夜の期間で、1日のうちに日の出・日の入りがありません。',
      min: '{n}分', hm: '{h}時間{m}分',
      shadow: '約{m}', noShadow: '太陽がないため影なし',
      monthTitle: '{year}年 月別の日の出・日の入り',
      polar: '白夜・極夜'
    }
  };
  var t = TX[lang] || TX.ko;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
  function pad(n) { return ('0' + n).slice(-2); }
  function nameOf(obj) { return (obj && (obj[lang] || obj.ko || obj.en)) || ''; }
  function cityName() { return nameOf(P.name); }
  function realIsoDate(str) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(str || '')) return false;
    var b = str.split('-').map(Number);
    var d = new Date(Date.UTC(b[0], b[1] - 1, b[2]));
    return d.getUTCFullYear() === b[0] && d.getUTCMonth() === b[1] - 1 && d.getUTCDate() === b[2];
  }
  function cityToday() {
    try { return S.todayInTz(P.tz); } catch (e) { return null; }
  }
  function dateLong(dateStr) {
    var b = dateStr.split('-').map(Number);
    var wd = new Date(Date.UTC(b[0], b[1] - 1, b[2])).getUTCDay();
    var idx = (wd + 6) % 7; // Mon=0 ... Sun=6
    if (lang === 'ko') return b[0] + '년 ' + b[1] + '월 ' + b[2] + '일 (' + WD.ko[idx] + ')';
    if (lang === 'ja') return b[0] + '年' + b[1] + '月' + b[2] + '日(' + WD.ja[idx] + ')';
    return WD.en[idx] + ', ' + b[2] + ' ' + MON.en[b[1] - 1] + ' ' + b[0];
  }
  function compass(az) { return DIR[lang][Math.round((((az % 360) + 360) % 360) / 45) % 8]; }
  function dur(mins) {
    mins = Math.max(0, Math.round(mins || 0));
    var h = Math.floor(mins / 60), m = mins % 60;
    return h ? t.hm.replace('{h}', h).replace('{m}', m) : t.min.replace('{n}', m);
  }
  function shadowText(alt) {
    if (alt == null || alt <= 0.6) return t.noShadow;
    var m = 1.7 / Math.tan(alt * Math.PI / 180);
    var s = m > 999 ? (m / 1000).toFixed(1) + ' km' : Math.round(m) + ' m';
    return t.shadow.replace('{m}', s);
  }
  function setText(id, v) { var el = $(id); if (el) el.textContent = v; }

  var q = new URLSearchParams(location.search);
  var qDate = q.get('date');
  var refDate = realIsoDate(qDate) ? qDate : (cityToday() || P.snapshotDate);

  var state = { days: [], scored: null, bestIdx: -1, weatherOn: false };

  /* ---------------- today card + lead + monthly ---------------- */
  function refreshAstro() {
    var d0 = G.dayInfo(P.lat, P.lng, P.tz, refDate);
    var days = G.computeDays(P.lat, P.lng, P.tz, refDate, 7);
    var res = G.scoreDays(days, null);
    state.days = days; state.scored = res.scored; state.bestIdx = res.bestIdx; state.weatherOn = false;

    var dateLbl = dateLong(refDate);
    setText('todayDate', dateLbl + ' · ' + P.tz);

    var leadEl = $('ghLead');
    if (d0.polar) {
      setText('tSunrise', '—'); setText('tAmGolden', '—'); setText('tSunset', '—'); setText('tPmGolden', '—');
      setText('tAmBlue', '—'); setText('tPmBlue', '—'); setText('tNoon', '—'); setText('tNoonAlt', '—');
      setText('tPmAz', '—'); setText('tPmDur', '—');
      setText('azRise', '—'); setText('azSet', '—'); setText('azPm', '—'); setText('azShadow', '—');
      var bar0 = $('ghPhaseBar'); if (bar0) bar0.style.removeProperty('background');
      if (leadEl) leadEl.textContent = t.polarLead.replace('{city}', cityName()).replace('{date}', dateLbl);
    } else {
      setText('tSunrise', S.fmtClock(d0.sunrise));
      setText('tAmGolden', S.fmtClock(d0.amGolden[0]) + '–' + S.fmtClock(d0.amGolden[1]));
      setText('tSunset', S.fmtClock(d0.sunset));
      setText('tPmGolden', S.fmtClock(d0.pmGolden[0]) + '–' + S.fmtClock(d0.pmGolden[1]));
      setText('tAmBlue', S.fmtClock(d0.amBlue[0]) + '–' + S.fmtClock(d0.amBlue[1]));
      setText('tPmBlue', S.fmtClock(d0.pmBlue[0]) + '–' + S.fmtClock(d0.pmBlue[1]));
      setText('tNoon', S.fmtClock(d0.noon));
      setText('tNoonAlt', d0.noonAlt.toFixed(1) + '°');
      setText('tPmAz', Math.round(d0.sunsetAz % 360) + '° ' + compass(d0.sunsetAz));
      setText('tPmDur', dur(d0.pmDur));
      setText('azRise', Math.round(d0.sunriseAz % 360) + '° ' + compass(d0.sunriseAz));
      setText('azSet', Math.round(d0.sunsetAz % 360) + '° ' + compass(d0.sunsetAz));
      setText('azPm', Math.round(d0.pmAz % 360) + '° · ' + d0.pmAlt.toFixed(1) + '°');
      setText('azShadow', shadowText(d0.pmAlt));
      var bar = $('ghPhaseBar');
      if (bar) {
        var grad = S.trackGradient(d0.w, 0, 1440);
        if (grad) bar.style.background = grad;
      }
      if (leadEl) {
        var vals = {
          city: cityName(), date: dateLbl,
          sunrise: S.fmtClock(d0.sunrise), sunset: S.fmtClock(d0.sunset),
          amStart: S.fmtClock(d0.amGolden[0]), amEnd: S.fmtClock(d0.amGolden[1]), amDur: Math.round(d0.amDur),
          pmStart: S.fmtClock(d0.pmGolden[0]), pmEnd: S.fmtClock(d0.pmGolden[1]), pmDur: Math.round(d0.pmDur),
          blueEnd: S.fmtClock(d0.pmBlue[1]), noon: S.fmtClock(d0.noon), noonAlt: d0.noonAlt.toFixed(1),
          setAz: Math.round(d0.sunsetAz % 360), setDir: compass(d0.sunsetAz)
        };
        var txt = t.lead;
        Object.keys(vals).forEach(function (k) { txt = txt.split('{' + k + '}').join(vals[k]); });
        leadEl.textContent = txt;
      }
    }

    var body = $('gh7body');
    if (body) body.innerHTML = G.rowsHtml(days, res.scored, lang, res.bestIdx);
    setText('gh7note', G.str(lang, 'noteLoading'));
  }

  function refreshMonthly() {
    var today = cityToday() || P.snapshotDate;
    var y = Number(today.slice(0, 4));
    if (y === P.monthYear) return;
    var body = $('ghMonthBody');
    if (!body) return;
    var rows = [];
    for (var m = 1; m <= 12; m++) {
      var ds = y + '-' + pad(m) + '-15';
      var w = S.windows(P.lat, P.lng, ds, P.tz);
      var label = MON[lang][m - 1];
      if (w.polar) {
        rows.push('<tr data-m="' + m + '"><td>' + label + '</td><td class="mono">—</td><td class="mono">—</td><td class="mono">—</td><td class="mono g7-gold">—</td><td class="mono g7-gold">—</td><td class="mono">—</td></tr>');
        continue;
      }
      var noonAlt = S.positionAt(P.lat, P.lng, ds, w.solarNoon, P.tz).altitude;
      var dayLen = w.sunset - w.sunrise; if (dayLen < 0) dayLen += 1440;
      rows.push('<tr data-m="' + m + '"><td>' + label + '</td>' +
        '<td class="mono">' + S.fmtClock(w.sunrise) + '</td>' +
        '<td class="mono">' + S.fmtClock(w.sunset) + '</td>' +
        '<td class="mono">' + lip(dur(dayLen)) + '</td>' +
        '<td class="mono g7-gold">' + S.fmtClock(w.amGolden[0]) + '–' + S.fmtClock(w.amGolden[1]) + '</td>' +
        '<td class="mono g7-gold">' + S.fmtClock(w.pmGolden[0]) + '–' + S.fmtClock(w.pmGolden[1]) + '</td>' +
        '<td class="mono">' + noonAlt.toFixed(1) + '°</td></tr>');
    }
    body.innerHTML = rows.join('');
    setText('ghMonthYear', t.monthTitle.replace('{year}', y));
  }
  function lip(s) { return esc(s); }

  /* ---------------- weather upgrade ---------------- */
  function loadWeather() {
    var days = state.days;
    if (!days.length) return;
    G.fetchWeatherDays(P.lat, P.lng, P.tz, days).then(function (wxMap) {
      var hit = days.some(function (d) { return wxMap[d.date]; });
      if (!hit) throw new Error('no weather for these dates');
      var res = G.scoreDays(days, wxMap);
      state.scored = res.scored; state.bestIdx = res.bestIdx; state.weatherOn = true;
      var body = $('gh7body');
      if (body) body.innerHTML = G.rowsHtml(days, res.scored, lang, res.bestIdx);
      setText('gh7note', G.str(lang, 'noteWeather'));
    }).catch(function () {
      setText('gh7note', G.str(lang, 'noteAstro'));
    });
  }

  /* ---------------- toast, share link, share card ---------------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $('ghToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }
  function bindShare() {
    var linkBtn = $('ghShareLink');
    if (linkBtn) linkBtn.addEventListener('click', function () {
      var url = location.href.split('#')[0];
      G.copyText(url).then(function (ok) { toast(G.str(lang, ok ? 'copied' : 'copyFail')); });
    });
    var cardBtn = $('ghShareCard');
    if (cardBtn) cardBtn.addEventListener('click', function () {
      try {
        var cv = G.makeShareCard({
          title: cityName() + ' · ' + nameOf(P.country),
          subtitle: G.fmtRange(refDate, 7, lang),
          days: state.days, scored: state.scored, bestIdx: state.bestIdx, lang: lang,
          footer: G.str(lang, state.weatherOn ? 'noteWeather' : 'noteAstro')
        });
        G.downloadCanvas(cv, 'lumenspot-' + P.slug + '-' + refDate + '.png').then(function () {
          toast(G.str(lang, 'cardSaved'));
        }, function () { toast(G.str(lang, 'cardFail')); });
      } catch (e) { toast(G.str(lang, 'cardFail')); }
    });
  }

  function init() {
    refreshAstro();
    refreshMonthly();
    loadWeather();
    bindShare();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
