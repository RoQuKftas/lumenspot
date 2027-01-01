#!/usr/bin/env python3
"""LumenSpot — static golden-hour pSEO pages.

Generates, from data/world-cities.json and real solar maths (solar.py, a port of the
SunCalc formulas used in the browser):
  golden-hour/<slug>/<lang>/index.html   lang = ko | en | ja  (100 cities x 3 = 300 pages)
  golden-hour/index.html                 KO hub
  golden-hour/en/index.html              EN hub
  golden-hour/ja/index.html              JA hub
  js/world-cities-data.js                city list for the embed widget

Every page carries its own canonical + hreflang + OG/JSON-LD, a build-time astronomy
snapshot (so crawlers and no-JS readers see real values) and a script that refreshes the
times for the visitor's own "today" and layers Open-Meteo cloud cover into the light score.
"""
import json
import html
import pathlib
import datetime
import urllib.parse
from zoneinfo import ZoneInfo

import solar

ROOT = pathlib.Path(__file__).parent
BASE = "https://roqukftas.github.io/lumenspot"
LANGS = ["ko", "en", "ja"]

e = html.escape

DATA = json.loads((ROOT / "data/world-cities.json").read_text(encoding="utf-8"))
CITIES = DATA["cities"]
BY_SLUG = {c["slug"]: c for c in CITIES}
SPOT_DATA = json.loads((ROOT / "data/spots.json").read_text(encoding="utf-8"))
SPOT_CITY_SLUGS = {c["slug"] for c in SPOT_DATA["cities"]}

REGION_ORDER = ["korea", "japan", "asia", "middle-east", "europe", "north-america", "south-america", "oceania", "africa"]
REGION_LABEL = {
    "korea": {"ko": "한국", "en": "Korea", "ja": "韓国"},
    "japan": {"ko": "일본", "en": "Japan", "ja": "日本"},
    "asia": {"ko": "아시아", "en": "Asia", "ja": "アジア"},
    "middle-east": {"ko": "중동", "en": "Middle East", "ja": "中東"},
    "europe": {"ko": "유럽", "en": "Europe", "ja": "ヨーロッパ"},
    "north-america": {"ko": "북아메리카", "en": "North America", "ja": "北アメリカ"},
    "south-america": {"ko": "남아메리카", "en": "South America", "ja": "南アメリカ"},
    "oceania": {"ko": "오세아니아", "en": "Oceania", "ja": "オセアニア"},
    "africa": {"ko": "아프리카", "en": "Africa", "ja": "アフリカ"},
}
OG_LOCALE = {"ko": "ko_KR", "en": "en_US", "ja": "ja_JP"}

FAVICON = ("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E"
           "%3Crect width='32' height='32' rx='8' fill='%23f2a33c'/%3E%3Ccircle cx='16' cy='14' r='5' "
           "fill='%23110d08'/%3E%3Cpath d='M4 26h24' stroke='%23110d08' stroke-width='2' stroke-linecap='round'/%3E%3C/svg%3E")

TXT = {
    "ko": {
        "title": "{city} 골든아워 · 오늘 일출·일몰 시간 — LumenSpot",
        "desc": "{city}({country})의 오늘 골든아워·블루아워와 일출·일몰 시각. 실제 천문 계산으로 오늘과 7일 빛 점수, 월별 일출·일몰 표, 태양 방위각을 확인하고 3D 지도에서 열어 보세요.",
        "h1": "{city} 골든아워 — 오늘 일출·일몰·골든아워 시간",
        "eyebrow": "GOLDEN HOUR · {country}",
        "crumb_hub": "도시별 골든아워",
        "nav_hub": "도시 전체", "nav_embed": "임베드 위젯",
        "cta_map": "3D 지도에서 열기", "cta_cal": "7일 캘린더", "cta_monthly": "월별 일출·일몰",
        "lead_tpl": "{city}의 {date} 기준 골든아워입니다. 일출은 {sunrise}, 일몰은 {sunset}이며, 아침 골든아워는 {amStart}–{amEnd}({amDur}분), 저녁 골든아워는 {pmStart}–{pmEnd}({pmDur}분)입니다. 일몰 뒤 블루아워는 {blueEnd}까지 이어지고, 태양은 남중 시각 {noon}에 고도 {noonAlt}°까지 오릅니다. 일몰 무렵 태양 방위각은 {setAz}°({setDir})입니다.",
        "polar_lead": "{city}의 {date}은 백야 또는 극야 기간이라 일출·일몰이 하루 안에 들지 않습니다.",
        "today_title": "오늘의 골든아워",
        "today_sub": "{city} 현지 시각({tz}) 기준 · 태양 고도 +6°에서 지평선까지를 골든아워로, 일몰 뒤 -6°까지를 블루아워로 계산합니다.",
        "t_rise": "일출", "t_amgolden": "아침 골든아워", "t_set": "일몰", "t_pmgolden": "저녁 골든아워",
        "t_amblue": "아침 블루아워", "t_pmblue": "저녁 블루아워", "t_noon": "태양 남중", "t_noonalt": "남중 고도",
        "t_pmaz": "일몰 방위각", "t_dur": "저녁 골든아워 길이",
        "min_unit": "{n}분",
        "snapshot": "계산 기준 {ts} · 접속하면 오늘 날짜로 자동 갱신됩니다",
        "cal_title": "7일 골든아워 캘린더",
        "cal_sub": "{city} 오늘부터 7일 · 일출·일몰·골든아워·블루아워와 빛 점수",
        "share_link": "공유 링크 복사", "share_card": "공유 카드 저장",
        "az_title": "태양 방위각과 그림자",
        "az_sub": "{city} 현지 시각 기준 · 방위각은 북쪽 0°, 시계 방향입니다.",
        "az_rise": "일출 방위각", "az_set": "일몰 방위각", "az_pm": "저녁 골든 중간 (방위 · 고도)", "az_shadow": "1.7m 인물의 그림자",
        "az_shadow_txt": "약 {m}", "az_none": "해가 없어 그림자 없음",
        "info_title": "도시 정보",
        "info_lat": "위도", "info_lng": "경도", "info_tz": "시간대", "info_utc": "UTC 오프셋",
        "month_title": "{year}년 월별 일출·일몰",
        "month_sub": "매월 15일 {city} 현지 시각 기준 · 남중 고도는 그날 태양의 최고 고도입니다.",
        "m_month": "월", "m_rise": "일출", "m_set": "일몰", "m_day": "낮 길이", "m_amg": "아침 골든", "m_pmg": "저녁 골든", "m_noonalt": "남중 고도",
        "hrs_min": "{h}시간 {m}분",
        "faq_title": "자주 묻는 질문",
        "faq": [
            ("{city} 골든아워 시간은 어떻게 계산하나요?",
             "표준 태양 위치 공식(SunCalc)으로 태양 고도와 방위각을 계산합니다. 태양이 +6°에서 지평선까지 내려오는 구간을 골든아워, 일몰 뒤 -6°까지를 블루아워로 봅니다. 모든 시각은 {city} 현지 시간({tz}) 기준입니다."),
            ("{city}의 오늘 일몰은 몇 시인가요?",
             "이 페이지를 만든 시점({snapDate}) 기준 일몰은 {sunset}이고, 저녁 골든아워는 {pmStart}–{pmEnd}입니다. 접속하면 오늘 날짜 기준으로 표가 자동으로 갱신됩니다."),
            ("골든아워와 블루아워의 차이는 무엇인가요?",
             "골든아워는 해가 지평선 근처(+6°~0°)에 있어 빛이 따뜻하고 그림자가 길어지는 시간이고, 블루아워는 일몰 직후 해가 -6° 아래로 내려가기 전, 하늘과 도시 불빛이 푸른 톤으로 균형을 이루는 짧은 시간입니다."),
            ("{city}의 시간대와 위도는 어디인가요?",
             "{city} — {country} · 위도 {lat}°, 경도 {lng}°, 시간대는 {tz}({utcOffset})입니다."),
            ("3D 지도에서는 무엇을 할 수 있나요?",
             "LumenSpot 3D 지도에서 태양 광선·궤적과 건물 그림자를 실제 시간대로 확인할 수 있습니다. 이 페이지의 ‘3D 지도에서 열기’ 버튼은 {city}의 좌표로 지도를 엽니다. 회원가입과 API 키는 필요 없습니다."),
        ],
        "other_title": "다른 도시 골든아워",
        "all_cities": "전체 {n}개 도시 보기",
        "foot_made": "3D 골든아워 지도 · 실제 태양 위치 기반 빛·그림자 계산",
        "foot_sun": "태양 계산 SunCalc (BSD-2)", "foot_wx": "날씨 Open-Meteo (CC BY 4.0)",
        "foot_hub": "도시별 골든아워", "foot_embed": "임베드 위젯", "foot_app": "3D 지도",
        "hub_title": "도시별 골든아워 시간 — 전 세계 {n}개 도시 — LumenSpot",
        "hub_desc": "전 세계 {n}개 도시의 오늘 일출·일몰·골든아워·블루아워를 실제 천문 계산으로 정리했습니다. 도시를 고르면 오늘의 시각, 7일 빛 점수와 월별 표를 볼 수 있습니다.",
        "hub_h1": "도시별 골든아워 시간",
        "hub_lead": "전 세계 {n}개 도시의 오늘 일출·일몰·골든아워·블루아워를 실제 천문 계산으로 정리했습니다. 도시를 고르면 오늘의 시각, 7일 빛 점수와 월별 일출·일몰 표가 나옵니다.",
        "hub_search": "도시 검색 (예: 서울, Tokyo, 京都)",
        "hub_count": "{n}개 도시 · {c}개국",
        "hub_empty": "검색 결과가 없습니다.",
        "hub_app": "3D 지도 열기", "hub_embed": "블로그에 위젯 붙이기",
    },
    "en": {
        "title": "{city} Golden Hour & Sunset Time Today — LumenSpot",
        "desc": "Golden hour, blue hour, sunrise and sunset times for {city} ({country}) from the real sun, plus a 7-day light score, monthly table and 3D map.",
        "h1": "{city} golden hour — today's sunrise, sunset & blue hour",
        "eyebrow": "GOLDEN HOUR · {country}",
        "crumb_hub": "Golden hour by city",
        "nav_hub": "All cities", "nav_embed": "Embed widget",
        "cta_map": "Open on the 3D map", "cta_cal": "7-day calendar", "cta_monthly": "Monthly sunrise & sunset",
        "lead_tpl": "Golden hour times for {city} on {date}. Sunrise is at {sunrise} and sunset at {sunset}; morning golden hour runs {amStart}–{amEnd} ({amDur} min) and evening golden hour {pmStart}–{pmEnd} ({pmDur} min). Blue hour after sunset lasts until {blueEnd}, and the sun reaches {noonAlt}° at solar noon ({noon}). At sunset the sun sits at azimuth {setAz}° ({setDir}).",
        "polar_lead": "{city} is in polar day or polar night on {date}, so the sun does not rise or set within the day.",
        "today_title": "Today's golden hour",
        "today_sub": "Local time in {city} ({tz}) · golden hour is the window with the sun between +6° and the horizon; blue hour runs from sunset down to -6°.",
        "t_rise": "Sunrise", "t_amgolden": "Morning golden", "t_set": "Sunset", "t_pmgolden": "Evening golden",
        "t_amblue": "Morning blue", "t_pmblue": "Evening blue", "t_noon": "Solar noon", "t_noonalt": "Noon altitude",
        "t_pmaz": "Sunset azimuth", "t_dur": "Evening golden length",
        "min_unit": "{n} min",
        "snapshot": "Snapshot {ts} · refreshes for today's date when you open the page",
        "cal_title": "7-day golden-hour calendar",
        "cal_sub": "{city}, next 7 days · sunrise, sunset, golden hour, blue hour and light score",
        "share_link": "Copy share link", "share_card": "Save share card",
        "az_title": "Sun azimuth & shadows",
        "az_sub": "Local time in {city} · azimuth is measured clockwise from north (0°).",
        "az_rise": "Sunrise azimuth", "az_set": "Sunset azimuth", "az_pm": "Evening golden midpoint (az · alt)", "az_shadow": "Shadow of a 1.7 m person",
        "az_shadow_txt": "about {m}", "az_none": "No sun — no shadow",
        "info_title": "City facts",
        "info_lat": "Latitude", "info_lng": "Longitude", "info_tz": "Time zone", "info_utc": "UTC offset",
        "month_title": "{year} month-by-month sunrise & sunset",
        "month_sub": "The 15th of each month, local time in {city} · noon altitude is the sun's highest point that day.",
        "m_month": "Month", "m_rise": "Sunrise", "m_set": "Sunset", "m_day": "Daylight", "m_amg": "Morning golden", "m_pmg": "Evening golden", "m_noonalt": "Noon altitude",
        "hrs_min": "{h}h {m}m",
        "faq_title": "Frequently asked",
        "faq": [
            ("How is the golden hour in {city} calculated?",
             "Altitude and azimuth come from standard solar-position formulas (SunCalc). Golden hour is the window with the sun between +6° and the horizon; blue hour runs from sunset down to -6°. Every time is local time in {city} ({tz})."),
            ("What time is sunset in {city} today?",
             "When this page was built ({snapDate}) sunset was at {sunset} and evening golden hour ran {pmStart}–{pmEnd}. Open the page and the table refreshes for today's date."),
            ("What is the difference between golden hour and blue hour?",
             "Golden hour is when the sun sits near the horizon (+6° to 0°): warm light and long shadows. Blue hour is the short window after sunset before the sun drops below -6°, when the sky and city lights balance in blue tones."),
            ("Which time zone and latitude is {city} in?",
             "{city}, {country} — latitude {lat}°, longitude {lng}°, time zone {tz} ({utcOffset})."),
            ("What can I do on the 3D map?",
             "The LumenSpot 3D map shows the sun's ray and path plus building cast shadows in real local time. The “Open on the 3D map” button opens it at {city}'s coordinates. No account or API key is needed."),
        ],
        "other_title": "Golden hour in other cities",
        "all_cities": "Browse all {n} cities",
        "foot_made": "3D golden-hour map · light and shadow from the real sun",
        "foot_sun": "Solar maths by SunCalc (BSD-2)", "foot_wx": "Weather by Open-Meteo (CC BY 4.0)",
        "foot_hub": "Golden hour by city", "foot_embed": "Embed widget", "foot_app": "3D map",
        "hub_title": "Golden hour by city — {n} cities worldwide — LumenSpot",
        "hub_desc": "Today's sunrise, sunset, golden hour and blue hour for {n} cities worldwide, computed from the real sun. Pick a city for today's times, a 7-day light score and a monthly table.",
        "hub_h1": "Golden hour by city",
        "hub_lead": "Today's sunrise, sunset, golden hour and blue hour for {n} cities worldwide, computed from the real sun. Pick a city for today's times, a 7-day light score and a month-by-month sunrise table.",
        "hub_search": "Search a city (e.g. Seoul, Tokyo, 京都)",
        "hub_count": "{n} cities · {c} countries",
        "hub_empty": "No city matches that search.",
        "hub_app": "Open the 3D map", "hub_embed": "Embed the widget on your blog",
    },
    "ja": {
        "title": "{city}のゴールデンアワー・日の出・日の入り時刻 — LumenSpot",
        "desc": "{city}（{country}）の今日のゴールデンアワー・ブルーアワーと日の出・日の入り時刻。実際の天文計算による7日間の光スコア、月別の表、太陽方位角を確認し、3Dマップで開けます。",
        "h1": "{city}のゴールデンアワー — 今日の日の出・日の入り時刻",
        "eyebrow": "GOLDEN HOUR · {country}",
        "crumb_hub": "都市別ゴールデンアワー",
        "nav_hub": "都市一覧", "nav_embed": "埋め込みウィジェット",
        "cta_map": "3Dマップで開く", "cta_cal": "7日カレンダー", "cta_monthly": "月別の日の出・日の入り",
        "lead_tpl": "{city}の{date}のゴールデンアワーです。日の出は{sunrise}、日の入りは{sunset}。朝のゴールデンアワーは{amStart}〜{amEnd}（{amDur}分）、夕方のゴールデンアワーは{pmStart}〜{pmEnd}（{pmDur}分）です。日の入り後のブルーアワーは{blueEnd}まで続き、太陽は南中時刻{noon}に高度{noonAlt}°まで昇ります。日の入り時の太陽方位角は{setAz}°（{setDir}）です。",
        "polar_lead": "{city}の{date}は白夜または極夜の期間で、1日のうちに日の出・日の入りがありません。",
        "today_title": "今日のゴールデンアワー",
        "today_sub": "{city}の現地時刻（{tz}）基準 · 太陽高度+6°から地平線までをゴールデンアワー、日の入り後-6°までをブルーアワーとして計算します。",
        "t_rise": "日の出", "t_amgolden": "朝ゴールデン", "t_set": "日の入り", "t_pmgolden": "夕ゴールデン",
        "t_amblue": "朝ブルー", "t_pmblue": "夕ブルー", "t_noon": "南中", "t_noonalt": "南中高度",
        "t_pmaz": "日の入り方位角", "t_dur": "夕ゴールデンの長さ",
        "min_unit": "{n}分",
        "snapshot": "計算基準 {ts} · ページを開くと今日の日付で自動更新されます",
        "cal_title": "7日間ゴールデンアワーカレンダー",
        "cal_sub": "{city}の今日から7日間 · 日の出・日の入り・ゴールデンアワー・ブルーアワーと光スコア",
        "share_link": "共有リンクをコピー", "share_card": "シェアカードを保存",
        "az_title": "太陽方位角と影",
        "az_sub": "{city}の現地時刻基準 · 方位角は北を0°として時計回りです。",
        "az_rise": "日の出の方位角", "az_set": "日の入りの方位角", "az_pm": "夕ゴールデン中間（方位 · 高度）", "az_shadow": "身長1.7mの人の影",
        "az_shadow_txt": "約{m}", "az_none": "太陽がないため影なし",
        "info_title": "都市情報",
        "info_lat": "緯度", "info_lng": "経度", "info_tz": "タイムゾーン", "info_utc": "UTCオフセット",
        "month_title": "{year}年 月別の日の出・日の入り",
        "month_sub": "毎月15日の{city}現地時刻基準 · 南中高度はその日の太陽の最高高度です。",
        "m_month": "月", "m_rise": "日の出", "m_set": "日の入り", "m_day": "昼の長さ", "m_amg": "朝ゴールデン", "m_pmg": "夕ゴールデン", "m_noonalt": "南中高度",
        "hrs_min": "{h}時間{m}分",
        "faq_title": "よくある質問",
        "faq": [
            ("{city}のゴールデンアワーはどう計算していますか？",
             "標準的な太陽位置の計算式（SunCalc）で太陽の高度と方位角を求めます。太陽が+6°から地平線まで下がる区間をゴールデンアワー、日の入り後-6°までをブルーアワーとしています。時刻はすべて{city}の現地時刻（{tz}）です。"),
            ("{city}の今日の日の入りは何時ですか？",
             "このページを作成した時点（{snapDate}）では日の入りは{sunset}、夕方のゴールデンアワーは{pmStart}〜{pmEnd}です。ページを開くと今日の日付で表が自動更新されます。"),
            ("ゴールデンアワーとブルーアワーの違いは何ですか？",
             "ゴールデンアワーは太陽が地平線近く（+6°〜0°）にあり、光が暖かく影が長くなる時間です。ブルーアワーは日の入り直後、太陽が-6°より下に沈む前の短い間で、空と街の灯りが青い色調で調和する時間です。"),
            ("{city}のタイムゾーンと緯度は？",
             "{city}（{country}）— 緯度{lat}°、経度{lng}°、タイムゾーンは{tz}（{utcOffset}）です。"),
            ("3Dマップでは何ができますか？",
             "LumenSpotの3Dマップでは、太陽の光線・軌道と建物の影を実際の現地時刻で確認できます。このページの「3Dマップで開く」ボタンは{city}の座標でマップを開きます。会員登録やAPIキーは不要です。"),
        ],
        "other_title": "他の都市のゴールデンアワー",
        "all_cities": "全{n}都市を見る",
        "foot_made": "3Dゴールデンアワーマップ · 実際の太陽位置に基づく光と影の計算",
        "foot_sun": "太陽計算 SunCalc (BSD-2)", "foot_wx": "天気 Open-Meteo (CC BY 4.0)",
        "foot_hub": "都市別ゴールデンアワー", "foot_embed": "埋め込みウィジェット", "foot_app": "3Dマップ",
        "hub_title": "都市別ゴールデンアワー — 世界{n}都市 — LumenSpot",
        "hub_desc": "世界{n}都市の今日の日の出・日の入り・ゴールデンアワー・ブルーアワーを実際の天文計算でまとめました。都市を選ぶと今日の時刻、7日間の光スコア、月別の表が見られます。",
        "hub_h1": "都市別ゴールデンアワー",
        "hub_lead": "世界{n}都市の今日の日の出・日の入り・ゴールデンアワー・ブルーアワーを実際の天文計算でまとめました。都市を選ぶと今日の時刻、7日間の光スコア、月別の表が表示されます。",
        "hub_search": "都市を検索（例：ソウル、Tokyo、京都）",
        "hub_count": "{n}都市 · {c}か国",
        "hub_empty": "検索結果がありません。",
        "hub_app": "3Dマップを開く", "hub_embed": "ブログにウィジェットを埋め込む",
    },
}


# ---------------------------------------------------------------- helpers
def write(rel, text):
    p = ROOT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(text, encoding="utf-8")
    return p


def city_url(slug, lang):
    return f"{BASE}/golden-hour/{slug}/{lang}/"


def hub_url(lang):
    return f"{BASE}/golden-hour/" if lang == "ko" else f"{BASE}/golden-hour/{lang}/"


def hub_rel(lang):
    return "../../" if lang == "ko" else "../../" + lang + "/"


def hub_published_rel(lang):
    """hub path relative to the lumenspot site root"""
    return "golden-hour/" if lang == "ko" else f"golden-hour/{lang}/"


def name_of(c, lang):
    return c["ko" if lang == "ko" else ("ja" if lang == "ja" else "en")]


def country_of(c, lang):
    return c["countryKo" if lang == "ko" else ("countryJa" if lang == "ja" else "countryEn")]


def coord_text(c):
    ns = "N" if c["lat"] >= 0 else "S"
    ew = "E" if c["lng"] >= 0 else "W"
    return f"{abs(c['lat']):.4f}° {ns}", f"{abs(c['lng']):.4f}° {ew}"


def lang_query(lang):
    # the main 3D app speaks KO and EN; Japanese pages open the 3D map in English
    return "" if lang == "ko" else "?lang=en"


def app_link(c, lang, prefix="../../../"):
    q = lang_query(lang)
    if c.get("spotCity") in SPOT_CITY_SLUGS:
        url = prefix + "?city=" + c["spotCity"]
        if lang != "ko":
            url += "&lang=en"
        return url + "#map"
    parts = [
        "lat=%s" % ("%.4f" % c["lat"]),
        "lng=%s" % ("%.4f" % c["lng"]),
        "tz=" + urllib.parse.quote(c["tz"]),
        "name=" + urllib.parse.quote(name_of(c, lang)),
    ]
    if lang != "ko":
        parts.append("lang=en")
    return prefix + "?" + "&".join(parts) + "#map"


def fmt_min(m):
    return solar.fmt_clock(m)


def dur_text(mins, lang):
    t = TXT[lang]
    mins = int(round(mins or 0))
    h, m = divmod(mins, 60)
    if h:
        return t["hrs_min"].format(h=h, m=m)
    return t["min_unit"].format(n=m)


def day_len_text(w, lang):
    d = w["sunset"] - w["sunrise"]
    if d < 0:
        d += 1440
    return dur_text(d, lang)


def day_info(lat, lng, tz, date_str):
    """Mirror of LSGolden7.dayInfo — the build-time astronomy snapshot."""
    w = solar.windows(lat, lng, date_str, tz)
    d = {"date": date_str, "w": w, "polar": bool(w.get("polar")), "astro": None}
    if d["polar"]:
        return d
    d["sunrise"] = w["sunrise"]; d["sunset"] = w["sunset"]; d["noon"] = w["solarNoon"]
    d["amGolden"] = w["amGolden"]; d["pmGolden"] = w["pmGolden"]
    d["amBlue"] = w["amBlue"]; d["pmBlue"] = w["pmBlue"]
    d["amDur"] = w["amGolden"][1] - w["amGolden"][0]
    d["pmDur"] = w["pmGolden"][1] - w["pmGolden"][0]
    noon_p = solar.position_at(lat, lng, date_str, w["solarNoon"], tz)
    d["noonAlt"] = noon_p["altitude"]
    d["sunriseAz"] = solar.position_at(lat, lng, date_str, w["sunrise"], tz)["azimuth"]
    d["sunsetAz"] = solar.position_at(lat, lng, date_str, w["sunset"], tz)["azimuth"]
    d["amMid"] = (w["amGolden"][0] + w["amGolden"][1]) / 2.0
    am_p = solar.position_at(lat, lng, date_str, d["amMid"], tz)
    d["amAlt"] = am_p["altitude"]; d["amAz"] = am_p["azimuth"]
    d["pmMid"] = (w["pmGolden"][0] + w["pmGolden"][1]) / 2.0
    pm_p = solar.position_at(lat, lng, date_str, d["pmMid"], tz)
    d["pmAlt"] = pm_p["altitude"]; d["pmAz"] = pm_p["azimuth"]
    d["astro"] = solar.astro_score(w)
    return d


def monthly_rows(c, year, lang):
    """12 rows, the 15th of each month (local time)."""
    t = TXT[lang]
    rows = []
    for m in range(1, 13):
        ds = f"{year}-{m:02d}-15"
        w = solar.windows(c["lat"], c["lng"], ds, c["tz"])
        month_label = {1: "1월", 2: "2월", 3: "3월", 4: "4월", 5: "5월", 6: "6월", 7: "7월", 8: "8월", 9: "9월", 10: "10월", 11: "11월", 12: "12월"}[m] if lang == "ko" else (f"{m}月" if lang == "ja" else solar.MONTH_EN[m - 1])
        if w.get("polar"):
            rows.append(f'<tr data-m="{m}"><td>{month_label}</td><td class="mono">—</td><td class="mono">—</td><td class="mono">—</td><td class="mono g7-gold">—</td><td class="mono g7-gold">—</td><td class="mono">—</td></tr>')
            continue
        noon_alt = solar.position_at(c["lat"], c["lng"], ds, w["solarNoon"], c["tz"])["altitude"]
        rows.append(
            f'<tr data-m="{m}"><td>{month_label}</td>'
            f'<td class="mono">{fmt_min(w["sunrise"])}</td>'
            f'<td class="mono">{fmt_min(w["sunset"])}</td>'
            f'<td class="mono">{e(day_len_text(w, lang))}</td>'
            f'<td class="mono g7-gold">{fmt_min(w["amGolden"][0])}–{fmt_min(w["amGolden"][1])}</td>'
            f'<td class="mono g7-gold">{fmt_min(w["pmGolden"][0])}–{fmt_min(w["pmGolden"][1])}</td>'
            f'<td class="mono">{noon_alt:.1f}°</td></tr>'
        )
    return "\n".join(rows)


def weather_role_rows(days, lang):
    """Static 7-day rows: astronomy-only light score (JS upgrades them with Open-Meteo)."""
    rows = []
    wd = {"ko": solar.WD_KO, "en": solar.WD_EN, "ja": solar.WD_JA}[lang]
    best_idx = -1
    best_score = -1
    for i, d in enumerate(days):
        if d["astro"] is not None and d["astro"] > best_score:
            best_score = d["astro"]; best_idx = i
    for i, d in enumerate(days):
        y, mo, dd = [int(x) for x in d["date"].split("-")]
        wdidx = datetime.date(y, mo, dd).weekday()
        if lang == "ko":
            date_label = f"<b>{mo}/{dd}</b> <span class=\"g7-wd\">({wd[wdidx]})</span>"
        elif lang == "ja":
            date_label = f"<b>{mo}/{dd}</b> <span class=\"g7-wd\">({wd[wdidx]})</span>"
        else:
            date_label = f"<b>{solar.MONTH_EN[mo-1]} {dd}</b> <span class=\"g7-wd\">({wd[wdidx]})</span>"
        is_best = i == best_idx and best_idx >= 0
        cls = "g7-row is-best" if is_best else "g7-row"
        if d["polar"]:
            rows.append(
                f'<tr class="{cls}" data-date="{d["date"]}"><td class="g7-date">{date_label}</td>'
                f'<td colspan="6" class="g7-polar">{e(G7STR[lang]["polar"])}</td>'
                f'<td class="g7-scorecell"><span class="g7-score none">—</span></td></tr>')
            continue
        sc = d["astro"]
        band = "top" if sc >= 82 else ("good" if sc >= 68 else ("fair" if sc >= 52 else "poor"))
        # without weather the badge is an astronomy-only score; say so honestly
        slabel = {"ko": "천문", "en": "astro", "ja": "天文"}[lang]
        best_em = f'<em class="g7-best">{e(G7STR[lang]["best"])}</em>' if is_best else ""
        wxna = f'<span class="g7-wxna">{e(G7STR[lang]["astroTag"])}</span>'
        rows.append(
            f'<tr class="{cls}" data-date="{d["date"]}"><td class="g7-date">{date_label}</td>'
            f'<td class="mono">{fmt_min(d["sunrise"])}</td>'
            f'<td class="mono g7-gold">{fmt_min(d["amGolden"][0])}–{fmt_min(d["amGolden"][1])}</td>'
            f'<td class="mono">{fmt_min(d["sunset"])}</td>'
            f'<td class="mono g7-gold">{fmt_min(d["pmGolden"][0])}–{fmt_min(d["pmGolden"][1])}</td>'
            f'<td class="mono g7-blue">{fmt_min(d["pmBlue"][0])}–{fmt_min(d["pmBlue"][1])}</td>'
            f'<td class="g7-wxcell">{wxna}</td>'
            f'<td class="g7-scorecell"><span class="g7-score {band}">{sc}</span><i class="g7-slabel">{e(slabel)}</i>{best_em}</td></tr>')
    return "\n".join(rows)


# small subset of the JS strings the static table needs
G7STR = {
    "ko": {"polar": "백야·극야", "best": "이번 주 베스트", "astroTag": "천문 계산", "noteStatic": "천문 계산 기준 · 접속하면 오늘 날짜와 구름 예보(Open-Meteo)로 빛 점수를 갱신합니다.", "headDate": "날짜", "headRise": "일출", "headAmG": "아침 골든", "headSet": "일몰", "headPmG": "저녁 골든", "headBlue": "저녁 블루", "headWx": "날씨·구름", "headScore": "빛 점수"},
    "en": {"polar": "Polar day / night", "best": "Best this week", "astroTag": "astronomy", "noteStatic": "Astronomy snapshot · opening the page refreshes today’s times and the Open-Meteo cloud forecast.", "headDate": "Date", "headRise": "Sunrise", "headAmG": "Morning golden", "headSet": "Sunset", "headPmG": "Evening golden", "headBlue": "Evening blue", "headWx": "Weather · cloud", "headScore": "Light score"},
    "ja": {"polar": "白夜・極夜", "best": "今週ベスト", "astroTag": "天文計算", "noteStatic": "天文計算のスナップショット · ページを開くと今日の日付と雲予報（Open-Meteo）で光スコアを更新します。", "headDate": "日付", "headRise": "日の出", "headAmG": "朝ゴールデン", "headSet": "日の入り", "headPmG": "夕ゴールデン", "headBlue": "夕ブルー", "headWx": "天気·雲", "headScore": "光スコア"},
}


def g7_head(lang):
    d = G7STR[lang]
    return ("<tr>" + "".join(f'<th scope="col">{d[k]}</th>' for k in
                              ["headDate", "headRise", "headAmG", "headSet", "headPmG", "headBlue", "headWx", "headScore"]) + "</tr>")


# ---------------------------------------------------------------- city page
def render_city(c, lang):
    t = TXT[lang]
    slug = c["slug"]
    name = name_of(c, lang)
    country = country_of(c, lang)
    tz = c["tz"]
    now_utc = datetime.datetime.now(datetime.timezone.utc)
    today = solar.today_in_tz(tz, now_utc)
    year = int(today[:4])
    w = solar.windows(c["lat"], c["lng"], today, tz)
    days = [day_info(c["lat"], c["lng"], tz, solar.add_days(today, i)) for i in range(7)]
    d0 = days[0]
    lat_txt, lng_txt = coord_text(c)
    utc_off = solar.tz_offset_label(today, tz)
    date_long = solar.long_date(today, lang)
    grad = solar.track_gradient(w, 0, 1440) or "linear-gradient(90deg,#1a2238,#f2a33c)"

    if d0["polar"]:
        lead = t["polar_lead"].format(city=name, date=date_long)
        card_vals = {"tSunrise": "—", "tAmGolden": "—", "tSunset": "—", "tPmGolden": "—",
                     "tAmBlue": "—", "tPmBlue": "—", "tNoon": "—", "tNoonAlt": "—", "tPmAz": "—", "tPmDur": "—"}
        az_vals = {"azRise": "—", "azSet": "—", "azPm": "—", "azShadow": "—"}
        snap_vals = {"sunrise": "—", "sunset": "—", "pmStart": "—", "pmEnd": "—", "amStart": "—", "amEnd": "—", "amDur": "—",
                     "pmDur": "—", "blueEnd": "—", "noon": "—", "noonAlt": "0", "setAz": "0", "setDir": "—"}
    else:
        snap_vals = {
            "sunrise": fmt_min(d0["sunrise"]), "sunset": fmt_min(d0["sunset"]),
            "pmStart": fmt_min(d0["pmGolden"][0]), "pmEnd": fmt_min(d0["pmGolden"][1]),
            "amStart": fmt_min(d0["amGolden"][0]), "amEnd": fmt_min(d0["amGolden"][1]),
            "amDur": str(int(round(d0["amDur"]))), "pmDur": str(int(round(d0["pmDur"]))),
            "blueEnd": fmt_min(d0["pmBlue"][1]), "noon": fmt_min(d0["noon"]),
            "noonAlt": f'{d0["noonAlt"]:.1f}', "setAz": str(int(round(d0["sunsetAz"] % 360))),
            "setDir": solar.compass_label(d0["sunsetAz"], lang),
        }
        lead = t["lead_tpl"].format(city=name, date=date_long, **snap_vals)
        card_vals = {
            "tSunrise": fmt_min(d0["sunrise"]),
            "tAmGolden": f'{fmt_min(d0["amGolden"][0])}–{fmt_min(d0["amGolden"][1])}',
            "tSunset": fmt_min(d0["sunset"]),
            "tPmGolden": f'{fmt_min(d0["pmGolden"][0])}–{fmt_min(d0["pmGolden"][1])}',
            "tAmBlue": f'{fmt_min(d0["amBlue"][0])}–{fmt_min(d0["amBlue"][1])}',
            "tPmBlue": f'{fmt_min(d0["pmBlue"][0])}–{fmt_min(d0["pmBlue"][1])}',
            "tNoon": fmt_min(d0["noon"]),
            "tNoonAlt": f'{d0["noonAlt"]:.1f}°',
            "tPmAz": f'{int(round(d0["sunsetAz"] % 360))}° {solar.compass_label(d0["sunsetAz"], lang)}',
            "tPmDur": dur_text(d0["pmDur"], lang),
        }
        az_vals = {
            "azRise": f'{int(round(d0["sunriseAz"] % 360))}° {solar.compass_label(d0["sunriseAz"], lang)}',
            "azSet": f'{int(round(d0["sunsetAz"] % 360))}° {solar.compass_label(d0["sunsetAz"], lang)}',
            "azPm": f'{int(round(d0["pmAz"] % 360))}° · {d0["pmAlt"]:.1f}°',
            "azShadow": shadow_text(d0["pmAlt"], lang),
        }

    title = t["title"].format(city=name)
    desc = t["desc"].format(city=name, country=country)
    canonical = city_url(slug, lang)
    url_ko, url_en, url_ja = city_url(slug, "ko"), city_url(slug, "en"), city_url(slug, "ja")
    h1 = t["h1"].format(city=name, country=country)

    faq_items = []
    for q, a in t["faq"]:
        faq_items.append((
            q.format(city=name, country=country),
            a.format(city=name, country=country, tz=tz, lat=f'{c["lat"]:.4f}', lng=f'{c["lng"]:.4f}',
                     utcOffset=utc_off, snapDate=date_long, **snap_vals),
        ))
    faq_html = "\n".join(
        f'    <details class="faq"{" open" if i == 0 else ""}><summary>{e(q)}</summary><p>{e(a)}</p></details>'
        for i, (q, a) in enumerate(faq_items))

    ld = [
        {
            "@context": "https://schema.org", "@type": "WebPage",
            "name": h1, "url": canonical, "description": desc, "inLanguage": lang,
            "dateModified": today,
            "isPartOf": {"@type": "WebSite", "name": "LumenSpot", "url": BASE + "/"},
            "about": {
                "@type": "Place", "name": c["en"], "alternateName": name,
                "geo": {"@type": "GeoCoordinates", "latitude": c["lat"], "longitude": c["lng"]},
                "address": {"@type": "PostalAddress", "addressCountry": c["countryEn"]},
            },
        },
        {
            "@context": "https://schema.org", "@type": "FAQPage",
            "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq_items],
        },
        {
            "@context": "https://schema.org", "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "LumenSpot", "item": BASE + "/"},
                {"@type": "ListItem", "position": 2, "name": t["crumb_hub"], "item": hub_url(lang)},
                {"@type": "ListItem", "position": 3, "name": name, "item": canonical},
            ],
        },
    ]

    # related cities: same region first, then popular ones from other regions
    same = [x for x in CITIES if x["region"] == c["region"] and x["slug"] != slug][:7]
    others = same[:]
    if len(others) < 8:
        for x in CITIES:
            if x["slug"] != slug and x not in others and (x["region"] != c["region"]):
                others.append(x)
            if len(others) >= 8:
                break
    other_cards = "\n".join(
        f'<a class="hub-city" href="../../{x["slug"]}/{lang}/"><b>{e(name_of(x, lang))}</b>'
        f'<span>{e(country_of(x, lang))}</span></a>' for x in others[:8])

    app_url = app_link(c, lang)
    site_home = "../../../" + lang_query(lang)
    crumb_hub = "../../" + ("" if lang == "ko" else lang + "/")

    ld_json = json.dumps(ld, ensure_ascii=False).replace("</", "<\\/")
    lspage = {
        "slug": slug, "lang": lang,
        "name": {"ko": c["ko"], "en": c["en"], "ja": c["ja"]},
        "country": {"ko": c["countryKo"], "en": c["countryEn"], "ja": c["countryJa"]},
        "lat": c["lat"], "lng": c["lng"], "tz": tz,
        "appUrl": app_url,
        "base": BASE,
        "pageUrl": canonical,
        "snapshotDate": today,
        "monthYear": year,
    }
    lspage_json = json.dumps(lspage, ensure_ascii=False).replace("</", "<\\/")

    lang_links = "".join(
        f'<a href="../../{slug}/{L}/" class="{"active" if L == lang else ""}" hreflang="{L}" lang="{L}">{L.upper()}</a>'
        for L in LANGS)

    alt_links = (
        f'<link rel="alternate" hreflang="ko" href="{url_ko}">\n'
        f'<link rel="alternate" hreflang="en" href="{url_en}">\n'
        f'<link rel="alternate" hreflang="ja" href="{url_ja}">\n'
        f'<link rel="alternate" hreflang="x-default" href="{url_ko}">'
    )
    alt_locales = "\n".join(
        f'<meta property="og:locale:alternate" content="{OG_LOCALE[L]}">' for L in LANGS if L != lang)

    page = f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{canonical}">
{alt_links}
<meta name="theme-color" content="#0d0e12">
<meta property="og:type" content="article">
<meta property="og:site_name" content="LumenSpot">
<meta property="og:locale" content="{OG_LOCALE[lang]}">
{alt_locales}
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{BASE}/preview.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{BASE}/preview.png">
<link rel="icon" href="{FAVICON}">
<link rel="stylesheet" href="../../../css/styles.css?v=18">
<link rel="stylesheet" href="../../../css/golden7.css?v=1">
<link rel="stylesheet" href="../../../css/guide.css?v=1">
<script type="application/ld+json">{ld_json}</script>
</head>
<body class="gh-page">
<header class="topbar">
  <a class="brand" href="{site_home}">
    <span class="brand-mark">LS</span>
    <span><span class="brand-title">LumenSpot</span><span class="brand-sub">PHOTO SPOTS · 3D SUN</span></span>
  </a>
  <nav class="gh-toplinks" aria-label="site">
    <a href="{crumb_hub}">{e(t["nav_hub"])}</a>
    <a href="../../../embed/">{e(t["nav_embed"])}</a>
  </nav>
  <div class="topbar-right">
    <nav class="lang-toggle" aria-label="language">{lang_links}</nav>
    <a class="pro-pill" style="text-decoration:none;" href="{app_url}">{e(t["cta_map"])}</a>
  </div>
</header>

<main class="section gh-main">
  <nav class="gh-crumb mono" aria-label="breadcrumb">
    <a href="{site_home}">LumenSpot</a> <span>/</span> <a href="{crumb_hub}">{e(t["crumb_hub"])}</a> <span>/</span> <span>{e(name)}</span>
  </nav>
  <p class="eyebrow">{e(t["eyebrow"].format(country=country))}</p>
  <h1>{e(h1)}</h1>
  <p class="lead gh-lead" id="ghLead">{e(lead)}</p>
  <div class="gh-cta-row">
    <a class="btn btn-primary" href="{app_url}">{e(t["cta_map"])} →</a>
    <a class="btn" href="#calendar">{e(t["cta_cal"])}</a>
    <a class="btn btn-ghost" href="#monthly">{e(t["cta_monthly"])}</a>
  </div>

  <section class="gh-today" id="todayCard" aria-labelledby="todayTitle">
    <div class="gh-today-head">
      <h2 id="todayTitle">{e(t["today_title"])}</h2>
      <span class="gh-date mono" id="todayDate">{e(date_long)} · {tz}</span>
    </div>
    <p class="gh-sub">{e(t["today_sub"].format(city=name, tz=tz))}</p>
    <div class="gh-phasebar-wrap">
      <div class="gh-phasebar" id="ghPhaseBar" style="background: {grad};"></div>
      <div class="gh-phasebar-ticks mono" aria-hidden="true"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>
    </div>
    <div class="gh-timegrid">
      <div class="gh-time hl"><i>{e(t["t_rise"])}</i><b id="tSunrise">{card_vals["tSunrise"]}</b></div>
      <div class="gh-time gold"><i>{e(t["t_amgolden"])}</i><b id="tAmGolden">{card_vals["tAmGolden"]}</b></div>
      <div class="gh-time hl"><i>{e(t["t_set"])}</i><b id="tSunset">{card_vals["tSunset"]}</b></div>
      <div class="gh-time gold"><i>{e(t["t_pmgolden"])}</i><b id="tPmGolden">{card_vals["tPmGolden"]}</b></div>
      <div class="gh-time blue"><i>{e(t["t_amblue"])}</i><b id="tAmBlue">{card_vals["tAmBlue"]}</b></div>
      <div class="gh-time blue"><i>{e(t["t_pmblue"])}</i><b id="tPmBlue">{card_vals["tPmBlue"]}</b></div>
      <div class="gh-time"><i>{e(t["t_noon"])}</i><b id="tNoon">{card_vals["tNoon"]}</b></div>
      <div class="gh-time"><i>{e(t["t_noonalt"])}</i><b id="tNoonAlt">{card_vals["tNoonAlt"]}</b></div>
      <div class="gh-time"><i>{e(t["t_pmaz"])}</i><b id="tPmAz">{e(card_vals["tPmAz"])}</b></div>
      <div class="gh-time"><i>{e(t["t_dur"])}</i><b id="tPmDur">{e(card_vals["tPmDur"])}</b></div>
    </div>
    <p class="gh-snap mono">{e(t["snapshot"].format(ts=date_long))}</p>
  </section>

  <section class="g7-card gh-cal" id="calendar">
    <div class="g7-head">
      <div class="g7-place"><b>{e(t["cal_title"])}</b><span>{e(t["cal_sub"].format(city=name))}</span></div>
      <div class="g7-actions">
        <button class="btn" type="button" id="ghShareLink">🔗 <span>{e(t["share_link"])}</span></button>
        <button class="btn btn-primary" type="button" id="ghShareCard">⬇ <span>{e(t["share_card"])}</span></button>
      </div>
    </div>
    <div class="g7-wrap">
      <table class="g7-table">
        <thead id="gh7head">{g7_head(lang)}</thead>
        <tbody id="gh7body">{weather_role_rows(days, lang)}</tbody>
      </table>
    </div>
    <div class="g7-foot"><span id="gh7note">{e(G7STR[lang]["noteStatic"])}</span></div>
  </section>

  <div class="gh-grid-2">
    <section class="card gh-az">
      <h3>{e(t["az_title"])}</h3>
      <p class="sub">{e(t["az_sub"].format(city=name))}</p>
      <div class="gh-az-grid">
        <div><i>{e(t["az_rise"])}</i><b id="azRise">{e(az_vals["azRise"])}</b></div>
        <div><i>{e(t["az_set"])}</i><b id="azSet">{e(az_vals["azSet"])}</b></div>
        <div><i>{e(t["az_pm"])}</i><b id="azPm">{e(az_vals["azPm"])}</b></div>
        <div><i>{e(t["az_shadow"])}</i><b id="azShadow">{e(az_vals["azShadow"])}</b></div>
      </div>
    </section>
    <section class="card gh-info">
      <h3>{e(t["info_title"])}</h3>
      <p class="sub">{e(name)} · {e(country)}</p>
      <dl class="gh-info-list">
        <div><dt>{e(t["info_lat"])}</dt><dd>{e(lat_txt)}</dd></div>
        <div><dt>{e(t["info_lng"])}</dt><dd>{e(lng_txt)}</dd></div>
        <div><dt>{e(t["info_tz"])}</dt><dd>{e(tz)}</dd></div>
        <div><dt>{e(t["info_utc"])}</dt><dd>{e(utc_off)}</dd></div>
      </dl>
    </section>
  </div>

  <section class="gh-month" id="monthly">
    <div class="gh-sec-head">
      <h2 id="ghMonthYear">{e(t["month_title"].format(year=year))}</h2>
      <p class="gh-sub">{e(t["month_sub"].format(city=name))}</p>
    </div>
    <div class="gh-table-wrap">
      <table class="gh-table">
        <thead><tr>
          <th>{e(t["m_month"])}</th><th>{e(t["m_rise"])}</th><th>{e(t["m_set"])}</th><th>{e(t["m_day"])}</th>
          <th>{e(t["m_amg"])}</th><th>{e(t["m_pmg"])}</th><th>{e(t["m_noonalt"])}</th>
        </tr></thead>
        <tbody id="ghMonthBody">{monthly_rows(c, year, lang)}</tbody>
      </table>
    </div>
  </section>

  <section class="gh-faq-wrap">
    <h2>{e(t["faq_title"])}</h2>
    {faq_html}
  </section>

  <section class="gh-other">
    <h2>{e(t["other_title"])}</h2>
    <div class="hub-grid">{other_cards}</div>
    <p class="gh-alllink"><a class="btn" href="{crumb_hub}">{e(t["all_cities"].format(n=len(CITIES)))} →</a></p>
  </section>
</main>

<footer class="footer">
  <div>
    <div style="color:var(--ink); font-weight:700; margin-bottom:4px;">LumenSpot</div>
    <div>{e(t["foot_made"])}</div>
    <div style="margin-top:8px;">
      <a href="https://github.com/mourner/suncalc" target="_blank" rel="noopener">{e(t["foot_sun"])}</a> ·
      <a href="https://open-meteo.com" target="_blank" rel="noopener">{e(t["foot_wx"])}</a>
    </div>
  </div>
  <div class="links">
    <a href="{site_home}">{e(t["foot_app"])}</a>
    <a href="{crumb_hub}">{e(t["foot_hub"])}</a>
    <a href="../../../embed/">{e(t["foot_embed"])}</a>
    <a href="../../../sitemap.xml">sitemap</a>
  </div>
</footer>

<div class="toast" id="ghToast" role="status"></div>
<script src="../../../vendor/suncalc.js"></script>
<script src="../../../js/sun.js?v=16"></script>
<script src="../../../js/golden7.js?v=1"></script>
<script>window.LSPAGE = {lspage_json};</script>
<script src="../../../js/golden-page.js?v=1"></script>
</body>
</html>
"""
    return page


def shadow_text(alt, lang):
    import math
    if alt is None or alt <= 0.6:
        return TXT[lang]["az_none"]
    m = 1.7 / math.tan(math.radians(alt))
    if m > 999:
        s = f"{m/1000:.1f} km"
    else:
        s = f"{round(m)} m"
    return TXT[lang]["az_shadow_txt"].format(m=s)


# ---------------------------------------------------------------- hub page
def render_hub(lang, root_rel, city_prefix, embed_rel, sib=""):
    t = TXT[lang]
    n = len(CITIES)
    countries = len({c["countryEn"] for c in CITIES})
    title = t["hub_title"].format(n=n)
    desc = t["hub_desc"].format(n=n)
    canonical = hub_url(lang)
    alt = (
        f'<link rel="alternate" hreflang="ko" href="{hub_url("ko")}">\n'
        f'<link rel="alternate" hreflang="en" href="{hub_url("en")}">\n'
        f'<link rel="alternate" hreflang="ja" href="{hub_url("ja")}">\n'
        f'<link rel="alternate" hreflang="x-default" href="{hub_url("ko")}">'
    )
    lang_links = "".join(
        f'<a href="{sib}{("" if L == "ko" else L + "/")}" class="{"active" if L == lang else ""}" hreflang="{L}" lang="{L}">{L.upper()}</a>'
        for L in LANGS)
    site_home = root_rel + lang_query(lang)
    app_url = root_rel + lang_query(lang) + "#map"

    sections = []
    for reg in REGION_ORDER:
        cs = [c for c in CITIES if c["region"] == reg]
        if not cs:
            continue
        cards = "\n".join(
            f'      <a class="hub-city" data-q="{e(" ".join([c["ko"], c["en"], c["ja"], c["countryKo"], c["countryEn"], c["countryJa"], c["slug"]]).lower())}" href="{city_prefix}{c["slug"]}/{lang}/">'
            f'<b>{e(name_of(c, lang))}</b><span>{e(country_of(c, lang))}</span></a>'
            for c in sorted(cs, key=lambda x: x["en"]))
        sections.append(
            f'    <section class="hub-region" id="r-{reg}">\n'
            f'      <h2>{e(REGION_LABEL[reg][lang])} <span class="mono">{len(cs)}</span></h2>\n'
            f'      <div class="hub-grid">\n{cards}\n      </div>\n    </section>')

    ld = [
        {"@context": "https://schema.org", "@type": "CollectionPage", "name": t["hub_h1"],
         "url": canonical, "description": desc, "inLanguage": lang,
         "isPartOf": {"@type": "WebSite", "name": "LumenSpot", "url": BASE + "/"},
         "mainEntity": {"@type": "ItemList", "numberOfItems": n, "itemListElement": [
             {"@type": "ListItem", "position": i + 1, "name": name_of(c, lang), "url": city_url(c["slug"], lang)}
             for i, c in enumerate(CITIES)]}},
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "LumenSpot", "item": BASE + "/"},
            {"@type": "ListItem", "position": 2, "name": t["hub_h1"], "item": canonical}]},
    ]
    ld_json = json.dumps(ld, ensure_ascii=False).replace("</", "<\\/")

    return f"""<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{canonical}">
{alt}
<meta name="theme-color" content="#0d0e12">
<meta property="og:type" content="website">
<meta property="og:site_name" content="LumenSpot">
<meta property="og:locale" content="{OG_LOCALE[lang]}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{BASE}/preview.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{BASE}/preview.png">
<link rel="icon" href="{FAVICON}">
<link rel="stylesheet" href="{root_rel}css/styles.css?v=18">
<link rel="stylesheet" href="{root_rel}css/golden7.css?v=1">
<link rel="stylesheet" href="{root_rel}css/guide.css?v=1">
<script type="application/ld+json">{ld_json}</script>
</head>
<body class="gh-page hub-page">
<header class="topbar">
  <a class="brand" href="{site_home}">
    <span class="brand-mark">LS</span>
    <span><span class="brand-title">LumenSpot</span><span class="brand-sub">PHOTO SPOTS · 3D SUN</span></span>
  </a>
  <div class="topbar-right">
    <nav class="lang-toggle" aria-label="language">{lang_links}</nav>
    <a class="pro-pill" style="text-decoration:none;" href="{app_url}">{e(t["hub_app"])}</a>
  </div>
</header>

<main class="section gh-main">
  <p class="eyebrow">GOLDEN HOUR · {e(t["hub_count"].format(n=n, c=countries))}</p>
  <h1>{e(t["hub_h1"])}</h1>
  <p class="lead gh-lead">{e(t["hub_lead"].format(n=n))}</p>
  <div class="gh-cta-row">
    <a class="btn btn-primary" href="{app_url}">{e(t["hub_app"])} →</a>
    <a class="btn" href="{embed_rel}">{e(t["hub_embed"])}</a>
  </div>
  <div class="hub-search-wrap">
    <label class="search-box hub-search">
      <span aria-hidden="true">⌕</span>
      <input id="hubSearch" type="search" autocomplete="off" placeholder="{e(t["hub_search"])}">
    </label>
    <span class="mono muted hub-count" id="hubCount">{e(t["hub_count"].format(n=n, c=countries))}</span>
  </div>
  <p class="hub-empty" id="hubEmpty" hidden>{e(t["hub_empty"])}</p>
{sections_join(sections)}
</main>

<footer class="footer">
  <div>
    <div style="color:var(--ink); font-weight:700; margin-bottom:4px;">LumenSpot</div>
    <div>{e(t["foot_made"])}</div>
  </div>
  <div class="links">
    <a href="{site_home}">{e(t["foot_app"])}</a>
    <a href="{embed_rel}">{e(t["foot_embed"])}</a>
    <a href="{root_rel}sitemap.xml">sitemap</a>
  </div>
</footer>

<script>
(function () {{
  var input = document.getElementById('hubSearch');
  var cards = Array.prototype.slice.call(document.querySelectorAll('.hub-city'));
  var regions = Array.prototype.slice.call(document.querySelectorAll('.hub-region'));
  var empty = document.getElementById('hubEmpty');
  var count = document.getElementById('hubCount');
  var total = cards.length;
  var fmt = {json.dumps({"ko": "{n} / {total} · {c}개국", "en": "{n} / {total} · {c} countries", "ja": "{n} / {total} · {c}か国"}[lang], ensure_ascii=False)};
  var countries = {countries};
  function apply() {{
    var q = (input.value || '').trim().toLowerCase();
    var shown = 0;
    cards.forEach(function (c) {{
      var hit = !q || (c.getAttribute('data-q') || '').indexOf(q) >= 0;
      c.style.display = hit ? '' : 'none';
      if (hit) shown++;
    }});
    regions.forEach(function (r) {{
      var any = Array.prototype.slice.call(r.querySelectorAll('.hub-city')).some(function (c) {{ return c.style.display !== 'none'; }});
      r.style.display = any ? '' : 'none';
    }});
    empty.hidden = shown > 0;
    count.textContent = q ? fmt.replace('{{n}}', String(shown || 0)).replace('{{total}}', String(total)).replace('{{c}}', String(countries)) : fmt.replace('{{n}}', String(total)).replace('{{total}}', String(total)).replace('{{c}}', String(countries));
  }}
  if (input) {{
    input.addEventListener('input', apply);
    try {{
      var m = /[?&]q=([^&]+)/.exec(location.search);
      if (m) {{ input.value = decodeURIComponent(m[1].replace(/\\+/g, ' ')); apply(); }}
    }} catch (e) {{}}
  }}
}})();
</script>
</body>
</html>
"""


def sections_join(sections):
    return "\n".join(sections)


# ---------------------------------------------------------------- embed data + all
def build_embed_data():
    slim = []
    for c in CITIES:
        slim.append({k: c[k] for k in ["slug", "ko", "en", "ja", "countryKo", "countryEn", "countryJa", "lat", "lng", "tz", "region"] if k in c}
                    | ({"spotCity": c["spotCity"]} if c.get("spotCity") else {}))
    js = ("/* generated by build_world.py — world city list for the embed widget */\n"
          "window.LSCITIES = " + json.dumps({"updated": DATA.get("updated"), "cities": slim}, ensure_ascii=False, separators=(",", ":")) + ";\n")
    write("js/world-cities-data.js", js)


def build_all():
    """Writes all golden-hour pages + hub pages; returns the list of sitemap URL records."""
    records = []
    for c in CITIES:
        for lang in LANGS:
            write(f"golden-hour/{c['slug']}/{lang}/index.html", render_city(c, lang))
        records.append({
            "group": [city_url(c["slug"], L) for L in LANGS],
            "priority": "0.7", "changefreq": "daily",
        })
    # hubs: KO at golden-hour/ (depth 1), EN/JA under golden-hour/<lang>/ (depth 2)
    write("golden-hour/index.html", render_hub("ko", "../", "", "../embed/"))
    write("golden-hour/en/index.html", render_hub("en", "../../", "../", "../../embed/", sib="../"))
    write("golden-hour/ja/index.html", render_hub("ja", "../../", "../", "../../embed/", sib="../"))
    records.append({"group": [hub_url(L) for L in LANGS], "priority": "0.9", "changefreq": "daily"})
    build_embed_data()
    return records


if __name__ == "__main__":
    recs = build_all()
    print(f"built {len(CITIES) * len(LANGS)} golden-hour pages + 3 hub pages ({len(recs)} sitemap groups)")
