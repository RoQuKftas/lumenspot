#!/usr/bin/env python3
"""LumenSpot build-time solar maths.

A direct Python port of the SunCalc sun formulas (BSD-2, (c) Vladimir Agafonkin,
https://github.com/mourner/suncalc) that the browser app already uses, so the
static HTML the build writes and the values the page recomputes in JavaScript
agree to the minute.
"""
import math
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

RAD = math.pi / 180.0
DEG = 180.0 / math.pi
DAY_MS = 86400.0
J1970 = 2440588.0
J2000 = 2451545.0
E = RAD * 23.4397  # obliquity of the Earth

TIMES = [
    (-0.833, "sunrise", "sunset"),
    (-0.3, "sunriseEnd", "sunsetStart"),
    (-6.0, "dawn", "dusk"),
    (-12.0, "nauticalDawn", "nauticalDusk"),
    (-18.0, "nightEnd", "night"),
    (6.0, "goldenHourEnd", "goldenHour"),
]

WD_KO = ["월", "화", "수", "목", "금", "토", "일"]
WD_EN = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
WD_JA = ["月", "火", "水", "木", "金", "土", "日"]
MONTH_KO = ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"]
MONTH_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
MONTH_JA = ["1月", "2月", "3月", "4月", "5月", "6月", "7月", "8月", "9月", "10月", "11月", "12月"]

DIR_KO = ["북", "북동", "동", "남동", "남", "남서", "서", "북서"]
DIR_EN = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
DIR_JA = ["北", "北東", "東", "南東", "南", "南西", "西", "北西"]


# ------------------------------------------------------------------ SunCalc core
def _to_julian(dt):
    return dt.timestamp() / DAY_MS + 2440587.5


def _from_julian(j):
    if j is None or math.isnan(j):
        return None
    return datetime.fromtimestamp((j - 2440587.5) * DAY_MS, tz=timezone.utc)


def _to_days(dt):
    return _to_julian(dt) - J2000


def right_ascension(l, b):
    return math.atan2(math.sin(l) * math.cos(E) - math.tan(b) * math.sin(E), math.cos(l))


def declination(l, b):
    return math.asin(math.sin(b) * math.cos(E) + math.cos(b) * math.sin(E) * math.sin(l))


def azimuth(h, phi, dec):
    return math.atan2(math.sin(h), math.cos(h) * math.sin(phi) - math.tan(dec) * math.cos(phi))


def altitude(h, phi, dec):
    return math.asin(math.sin(phi) * math.sin(dec) + math.cos(phi) * math.cos(dec) * math.cos(h))


def sidereal_time(d, lw):
    return RAD * (280.16 + 360.9856235 * d) - lw


def solar_mean_anomaly(d):
    return RAD * (357.5291 + 0.98560028 * d)


def ecliptic_longitude(m):
    c = RAD * (1.9148 * math.sin(m) + 0.02 * math.sin(2 * m) + 0.0003 * math.sin(3 * m))
    p = RAD * 102.9372
    return m + c + p + math.pi


def sun_coords(d):
    m = solar_mean_anomaly(d)
    l = ecliptic_longitude(m)
    return {"dec": declination(l, 0), "ra": right_ascension(l, 0)}


def get_position(dt_utc, lat, lng):
    lw = RAD * -lng
    phi = RAD * lat
    d = _to_days(dt_utc)
    c = sun_coords(d)
    h = sidereal_time(d, lw) - c["ra"]
    return {"azimuth": azimuth(h, phi, c["dec"]), "altitude": altitude(h, phi, c["dec"])}


J0 = 0.0009


def _julian_cycle(d, lw):
    return round(d - J0 - lw / (2 * math.pi))


def _approx_transit(ht, lw, n):
    return J0 + (ht + lw) / (2 * math.pi) + n


def _solar_transit_j(ds, m, l):
    return J2000 + ds + 0.0053 * math.sin(m) - 0.0069 * math.sin(2 * l)


def _hour_angle(h, phi, d):
    v = (math.sin(h) - math.sin(phi) * math.sin(d)) / (math.cos(phi) * math.cos(d))
    if v < -1 or v > 1:
        return None
    return math.acos(v)


def _get_set_j(h, lw, phi, dec, n, m, l):
    w = _hour_angle(h, phi, dec)
    if w is None:
        return None
    a = _approx_transit(w, lw, n)
    return _solar_transit_j(a, m, l)


def get_times(dt_utc, lat, lng, height=0.0):
    lw = RAD * -lng
    phi = RAD * lat
    dh = -2.076 * math.sqrt(height) / 60.0
    d = _to_days(dt_utc)
    n = _julian_cycle(d, lw)
    ds = _approx_transit(0, lw, n)
    m = solar_mean_anomaly(ds)
    l = ecliptic_longitude(m)
    dec = declination(l, 0)
    jnoon = _solar_transit_j(ds, m, l)
    result = {"solarNoon": _from_julian(jnoon), "nadir": _from_julian(jnoon - 0.5)}
    for angle, rise_name, set_name in TIMES:
        h0 = (angle + dh) * RAD
        jset = _get_set_j(h0, lw, phi, dec, n, m, l)
        jrise = jnoon - (jset - jnoon) if jset is not None else None
        result[rise_name] = _from_julian(jrise)
        result[set_name] = _from_julian(jset)
    return result


# ------------------------------------------------------------------ timezone layer
def zoned_to_utc(date_str, minutes, tz):
    """Local wall-clock date + minutes at tz -> aware UTC datetime."""
    y, mo, d = [int(x) for x in str(date_str).split("-")]
    local = datetime(y, mo, d, tzinfo=ZoneInfo(tz)) + timedelta(minutes=float(minutes))
    return local.astimezone(timezone.utc)


def minutes_in_tz(dt_utc, tz):
    """Minutes past local midnight, truncated to the minute like Intl in js/sun.js."""
    if dt_utc is None:
        return None
    loc = dt_utc.astimezone(ZoneInfo(tz))
    return loc.hour * 60 + loc.minute


def today_in_tz(tz, now_utc=None):
    now_utc = now_utc or datetime.now(timezone.utc)
    return now_utc.astimezone(ZoneInfo(tz)).strftime("%Y-%m-%d")


def add_days(date_str, n):
    y, mo, d = [int(x) for x in str(date_str).split("-")]
    return (datetime(y, mo, d) + timedelta(days=n)).strftime("%Y-%m-%d")


def fmt_clock(minutes):
    """Same rounding as js/sun.js fmtClock (Math.round = half up)."""
    if minutes is None:
        return "--:--"
    m = int(math.floor(float(minutes) + 0.5)) % 1440
    return "%02d:%02d" % (m // 60, m % 60)


def compass_label(az, lang="ko"):
    names = {"ko": DIR_KO, "en": DIR_EN, "ja": DIR_JA}[lang]
    return names[int(math.floor((((az % 360) + 360) % 360) / 45.0 + 0.5)) % 8]


def tz_offset_label(date_str, tz):
    y, mo, d = [int(x) for x in str(date_str).split("-")]
    local = datetime(y, mo, d, 12, 0, tzinfo=ZoneInfo(tz))
    off = local.utcoffset() or timedelta(0)
    total = int(off.total_seconds())
    sign = "+" if total >= 0 else "-"
    total = abs(total)
    return "UTC%s%02d:%02d" % (sign, total // 3600, (total % 3600) // 60)


def position_at(lat, lng, date_str, minutes, tz):
    inst = zoned_to_utc(date_str, minutes, tz)
    pos = get_position(inst, lat, lng)
    return {
        "instant": inst,
        "altitude": pos["altitude"] * DEG,
        "azimuth": (pos["azimuth"] * DEG + 180.0 + 360.0) % 360.0,
    }


def day_times(lat, lng, date_str, tz):
    noon = zoned_to_utc(date_str, 720, tz)
    t = get_times(noon, lat, lng)
    m = {k: minutes_in_tz(v, tz) for k, v in t.items()}
    ok = m.get("sunrise") is not None and m.get("sunset") is not None
    m["valid"] = ok
    m["polar"] = not ok
    return m


def windows(lat, lng, date_str, tz):
    """Mirror of LSSun.windows() in js/sun.js."""
    t = day_times(lat, lng, date_str, tz)
    if not t["valid"]:
        return {"polar": True, "times": t}
    sunrise, sunset = t["sunrise"], t["sunset"]
    # unwrap evenings that run past local midnight (Reykjavik in June: sunset 00:05)
    gh = t["goldenHour"] if t.get("goldenHour") is not None else sunset - 30
    ss = sunset + 1440 if gh > sunset else sunset
    dusk = t["dusk"] if t.get("dusk") is not None else sunset + 28
    if dusk < ss:
        dusk += 1440
    am_end = t["goldenHourEnd"] if t.get("goldenHourEnd") is not None else sunrise + 30
    if am_end < sunrise:
        am_end += 1440
    dawn = t["dawn"] if t.get("dawn") is not None else sunrise - 28
    if dawn > sunrise:
        dawn -= 1440
    return {
        "polar": False,
        "times": t,
        "sunrise": sunrise,
        "sunset": ss,
        "solarNoon": t["solarNoon"],
        "nightEnd": t.get("nightEnd"),
        "night": t.get("night"),
        "amGolden": [sunrise, am_end],
        "pmGolden": [gh, ss],
        "amBlue": [dawn, sunrise],
        "pmBlue": [ss, dusk],
    }


def astro_score(w):
    """Astronomy-only light score, identical to LSGolden7.astroScore()."""
    if not w or w.get("polar"):
        return None
    g = w["pmGolden"][1] - w["pmGolden"][0]
    b = w["pmBlue"][1] - w["pmBlue"][0]
    s = 55 + min(25.0, max(0.0, (g - 20) * 0.8)) + min(10.0, max(0.0, (b - 20) * 0.5))
    return int(round(max(40.0, min(90.0, s))))


def track_gradient(w, from_min=0.0, to_min=1440.0):
    """CSS gradient for a day-phase bar over the given minute range (same palette as LSSun)."""
    if not w or w.get("polar"):
        return None
    NIGHT, BLUE, GOLDEN, DAY = "#1a2238", "#3b5bdb", "#f2a33c", "#bfe0ff"
    span = to_min - from_min
    if span <= 0:
        return None

    def pct(m):
        return max(0.0, min(100.0, ((m - from_min) / span) * 100.0))

    segs = [
        (from_min, w["amBlue"][0], NIGHT),
        (w["amBlue"][0], w["sunrise"], BLUE),
        (w["sunrise"], w["amGolden"][1], GOLDEN),
        (w["amGolden"][1], w["pmGolden"][0], DAY),
        (w["pmGolden"][0], w["sunset"], GOLDEN),
        (w["sunset"], w["pmBlue"][1], BLUE),
        (w["pmBlue"][1], to_min, NIGHT),
    ]
    stops = []
    for a, b, c in segs:
        a2, b2 = max(from_min, a), min(to_min, b)
        if b2 > a2:
            stops.append("%s %.1f%%" % (c, pct(a2)))
            stops.append("%s %.1f%%" % (c, pct(b2)))
    if len(stops) < 2:
        return None
    return "linear-gradient(90deg," + ",".join(stops) + ")"


def long_date(date_str, lang):
    """2027-01-01 -> 2027년 1월 1일 (금) / Fri, 1 Jan 2027 / 2027年1月1日(金)"""
    y, mo, d = [int(x) for x in str(date_str).split("-")]
    wd = datetime(y, mo, d).weekday()
    if lang == "ko":
        return "%d년 %d월 %d일 (%s)" % (y, mo, d, WD_KO[wd])
    if lang == "ja":
        return "%d年%d月%d日(%s)" % (y, mo, d, WD_JA[wd])
    return "%s, %d %s %d" % (WD_EN[wd], d, MONTH_EN[mo - 1], y)


if __name__ == "__main__":
    # quick self-check against known values (Seoul, 2027-01-01)
    w = windows(37.5665, 126.9780, "2027-01-01", "Asia/Seoul")
    print("sunrise", fmt_clock(w["sunrise"]), "sunset", fmt_clock(w["sunset"]),
          "amGolden", [fmt_clock(x) for x in w["amGolden"]],
          "pmGolden", [fmt_clock(x) for x in w["pmGolden"]],
          "pmBlue", [fmt_clock(x) for x in w["pmBlue"]],
          "score", astro_score(w))
    for m in (720, w["pmGolden"][0]):
        p = position_at(37.5665, 126.9780, "2027-01-01", m, "Asia/Seoul")
        print("alt/az @", fmt_clock(m), round(p["altitude"], 2), round(p["azimuth"], 1))
    print(long_date("2027-01-01", "ko"), "|", long_date("2027-01-01", "en"), "|", long_date("2027-01-01", "ja"))
