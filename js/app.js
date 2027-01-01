/*!
 * LumenSpot app shell: state, i18n, spot list, light readout, community, pSEO.
 */
(function () {
  'use strict';
  var S = window.LSSun;
  var D = window.LSPOT_DATA;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------------- i18n ---------------- */
  var I18N = {
    ko: {
      'brand.sub': 'PHOTO SPOTS · 3D SUN',
      'nav.map': '지도', 'nav.cities': '도시', 'nav.showroom': '쇼룸', 'nav.learn': '레슨', 'nav.guide': '가이드', 'nav.calendar': '7일',
      'nav.academy': '강의', 'nav.practice': '연습',
      'hero.h1': '빛을 먼저 보고, 그다음 셔터를 누른다',
      'hero.sub': '13개 출사지의 실제 태양 고도·방위각·그림자를 3D 지도 위에서 계산합니다. 시간을 움직이면 도시의 빛이 함께 움직입니다.',
      'hero.m1': '출사지', 'hero.m2': '도시', 'hero.m3': '건물·그림자', 'hero.m4': 'API 키',
      'map.loading': '3D 지도와 태양 계산을 불러오는 중…',
      'map.hint': '지도를 클릭하면 그 지점의 빛을 계산합니다',
      'spots.title': '출사지', 'spots.search': '출사지·도시 검색', 'spots.locate': '현재 위치',
      'spots.empty': '조건에 맞는 출사지가 없습니다.',
      'spots.emptySaved': '저장한 스팟이 없습니다. 스팟을 연 뒤 ‘스팟 저장’을 누르면 여기에 모입니다.',
      'spots.reset': '필터 초기화',
      'spots.filterNote': '‘{v}’ 필터가 켜져 있습니다',
      'locate.fail': '현재 위치를 가져오지 못했습니다. 브라우저 위치 권한을 확인하세요.',
      'chip.saved': '★ 저장',
      'day.prev': '이전 날', 'day.next': '다음 날',
      'date.label': '날짜', 'slider.label': '시간', 'play.label': '하루 재생', 'pause.label': '일시정지',
      'next.am': '아침 골든아워', 'next.pm': '저녁 골든아워',
      'next.in': '다음 골든아워까지 {d} · {w} {t}',
      'next.now': '지금 {w} · {t}까지',
      'next.tomorrow': '내일 아침 골든아워 {t} · {d} 후',
      'share.label': '공유', 'share.copied': '복사됨', 'share.title': '이 빛을 링크로 공유',
      'menu.label': '메뉴',
      'chip.all': '전체', 'chip.heritage': '전통·건축', 'chip.city': '도시·야경', 'chip.sea': '바다·자연', 'chip.local': '동네 스냅',
      'light.title': '빛 · 그림자', 'light.today': '오늘',
      'jump.am': '🌅 아침 골든', 'jump.noon': '☀️ 정오', 'jump.pm': '🌇 저녁 골든', 'jump.blue': '🌆 블루아워',
      'stat.alt': '태양 고도', 'stat.az': '방위각', 'stat.kelvin': '색온도', 'stat.shadow': '그림자',
      'compass.sun': '태양', 'compass.shadow': '그림자',
      'exif.title': '카메라 세팅 (EXIF)',
      'act.save': '스팟 저장', 'act.saved': '저장됨', 'act.savePoint': '내 스팟 저장', 'act.maps': '지도 앱',
      'act.pro': '🔒 PRO 미리보기', 'act.proOn': '✓ PRO 활성',
      'legend.ray': '태양 광선', 'legend.arc': '태양 궤적', 'legend.shadow': '투영 그림자', 'legend.bld': '건물 그림자',
      'layer.bld': '건물 그림자 표시',
      'panel.lesson': '지금 빛에 맞는 강의',
      'academy.eyebrow': 'ACADEMY', 'academy.h2': '사진 강의 — 빛의 시간을 설계하는 법',
      'academy.lead': '색온도·태양 고도·광선 방향·카메라 세팅을 12개 강의로 정리했습니다. 위의 3D 지도에서 지금 보고 있는 빛에 맞는 강의가 자동으로 강조됩니다.',
      'academy.now': '지금 이 빛', 'academy.open': '이 강의 열기',
      'academy.goal': '목표', 'academy.points': '핵심', 'academy.table': '한눈에 보기', 'academy.practice': '연습 과제',
      'academy.min': '분', 'academy.nowBadge': '지금', 'academy.jump': '이 빛으로 지도 보기',
      'academy.bldOn': '주변 건물 {n}동 · 가장 긴 그림자 {m}', 'academy.bldOff': '태양이 지평선 아래입니다 — 지금은 그림자가 없습니다',
      'bld.off': '건물 그림자 레이어가 꺼져 있습니다', 'bld.none': '이 위치에는 건물 데이터가 없습니다', 'bld.loading': '건물 데이터를 불러오는 중…',
      'probe.title': '이 지점의 빛', 'probe.phase': '빛 상태', 'probe.golden': '저녁 골든', 'probe.point': '지도 지점',
      'probe.add': '이 지점을 내 스팟으로', 'probe.jump': '이 지점으로 이동',
      'cities.eyebrow': 'DESTINATIONS', 'cities.h2': '도시별 출사지',
      'cities.lead': '각 도시 페이지에서 그날의 골든아워와 출사지별 EXIF 프리셋을 확인하고, 3D 지도에서 바로 빛을 확인하세요.',
      'cities.open': '지도에서 보기', 'cities.guide': '도시 가이드',
      'cities.worldTitle': '전 세계 100개 도시 골든아워 시간',
      'cities.worldLead': '각 도시의 오늘 일출·일몰·골든아워와 7일 캘린더, 월별 표를 정적 페이지로 제공합니다.',
      'cities.worldBtn': '도시별 골든아워 보기 →',
      'cal.eyebrow': '7-DAY LIGHT', 'cal.h2': '7일 골든아워 캘린더',
      'cal.lead': '선택한 위치의 향후 7일 일출·일몰·골든아워·블루아워와 구름을 반영한 빛 점수를 보여 줍니다. 지도에서 다른 지점을 클릭하면 그 위치 기준으로 바뀝니다.',
      'cal.shareLink': '공유 링크', 'cal.shareCard': '공유 카드 PNG',
      'cal.linkCopied': '링크가 복사되었습니다', 'cal.cardSaved': '공유 카드를 저장했습니다', 'cal.cardFail': '공유 카드를 만들지 못했습니다',
      'probe.tip': '지도 지점의 좌표입니다 — 이 위치의 태양 고도·방위각과 골든아워를 계산합니다.',
      'foot.cities': '도시별 골든아워', 'foot.embed': '임베드 위젯',
      'night.toggle': '🌙 야간·천체 모드',
      'night.alt': '달 고도', 'night.az': '달 방위각', 'night.rise': '월출', 'night.set': '월몰',
      'night.dark': '천문 박명 없는 밤', 'night.nextMoon': '다음 보름달 · 삭',
      'night.pollution': '광공해 지도에서 이 위치 확인',
      'night.illum': '조명 {p}%', 'night.none': '없음', 'night.noDark': '천문 박명이 끝나지 않음',
      'night.vGood': '은하수·별 사진에 좋은 밤입니다. 달이 낮거나 져 있어 하늘이 어둡습니다.',
      'night.vFair': '별 사진은 가능하지만 달빛이 다소 밝습니다. 달이 진 뒤 시간대를 노리세요.',
      'night.vPoor': '달빛이 밝거나 천문 박명이 길어 어두운 하늘이 짧습니다.',
      'night.vPolar': '천문 박명이 끝나지 않아 이 날짜에는 완전한 어둠이 없습니다.',
      'night.phase.new': '삭 (신월)', 'night.phase.waxCres': '초승달', 'night.phase.firstQ': '상현달', 'night.phase.waxGib': '차오르는 달',
      'night.phase.full': '보름달 (망)', 'night.phase.wanGib': '기우는 달', 'night.phase.lastQ': '하현달', 'night.phase.wanCres': '그믐달',
      'show.eyebrow': 'COMMUNITY', 'show.h2': '쇼룸 평가 & 이번 주 리더보드',
      'show.lead': '같은 출사지에서 찍은 사진을 1~5점으로 평가해 이번 주 베스트 컷을 뽑습니다. 평가는 브라우저에 저장됩니다.',
      'show.now': '평가할 작품', 'show.board': '리더보드', 'show.boardSub': '내 평가가 반영된 실시간 순위',
      'vote.pass': '패스', 'vote.ok': '괜찮음', 'vote.best': '베스트',
      'learn.eyebrow': 'PRACTICE', 'learn.h2': '1분 레슨과 출사 스트릭',
      'learn.lead': '빛을 읽는 연습은 짧게 자주 하는 게 좋습니다. 매일 한 장을 기록하면 스트릭이 쌓입니다.',
      'learn.streak': '일 연속 출사 기록', 'learn.checkin': '📸 오늘 출사 기록', 'learn.checked': '✓ 오늘 출사 기록됨',
      'learn.streakNote': '하루를 건너뛰면 스트릭이 1일로 다시 시작합니다. 기록은 브라우저에만 저장됩니다.',
      'learn.lessons': '레슨', 'learn.lessonsSub': '끝까지 읽고 체크하면 완료로 표시됩니다',
      'guide.eyebrow': 'HOW IT WORKS', 'guide.h2': '3D 지도 위에서 빛이 계산되는 방식',
      'guide.lead': '실제 태양 위치를 구하고, 그 방향으로 3D 건물과 지면을 비추고, 피사체의 그림자를 투영합니다. 사진을 찍기 전에 "몇 시에 어느 쪽에서 빛이 들어오는지"를 눈으로 확인하는 도구입니다.',
      'guide.s1h': '태양 위치 계산', 'guide.s1p': '날짜·좌표·현지 시간대로 태양 고도와 방위각을 계산합니다. 모든 시각은 그 출사지의 현지 시간 기준입니다.',
      'guide.s2h': '3D 도시 조명', 'guide.s2p': '계산된 방위각을 지도 조명의 방위로, 고도를 극각으로 그대로 넘겨 3D 건물의 명암이 실제 태양을 따라가게 합니다. 색온도도 골든아워엔 주황, 블루아워엔 파랑으로 바뀝니다.',
      'guide.s3h': '그림자 투영', 'guide.s3p': '피사체의 평면과 높이로부터 그림자 길이(높이 ÷ tan고도)와 방향(태양 반대)을 구해 지면에 폴리곤으로 그립니다. 지형·주변 건물은 반영하지 않는 기하학적 근사입니다.',
      'guide.faqh': '자주 묻는 질문',
      'faq1.q': '골든아워는 어떻게 계산하나요?',
      'faq1.a': '태양이 +6° 아래로 내려와 지평선에 닿기까지(일몰 전후)를 골든아워로, 지평선 아래 -6°까지를 블루아워로 표시합니다. 일출·일몰·태양 남중 시각은 표준 태양 위치 공식으로 계산합니다.',
      'faq2.q': '지도를 클릭하면 무엇을 알 수 있나요?',
      'faq2.a': '클릭한 좌표의 현재 태양 고도·방위각·빛 상태와 그날의 저녁 골든아워 시각을 즉시 계산합니다. 마음에 드는 지점은 "내 스팟"으로 저장해 목록에 추가할 수 있습니다.',
      'faq3.q': '시간 슬라이더는 몇 시까지 볼 수 있나요?',
      'faq3.a': '05:00부터 22:00까지 5분 단위로 움직입니다. 아침 골든·정오·저녁 골든·블루아워 버튼은 그 출사지의 실제 일출·일몰 시각을 기준으로 이동합니다.',
      'faq4.q': 'API 키나 로그인이 필요한가요?',
      'faq4.a': '필요 없습니다. 무료 벡터 타일(OpenFreeMap)과 MapLibre GL JS로 3D 지도를 그리고, 저장한 스팟·레슨·스트릭은 브라우저 저장소에만 남습니다.',
      'faq5.q': '해외 도시의 시각은 어떻게 표시되나요?',
      'faq5.a': '출사지가 있는 도시의 현지 시간대로 표시합니다. 런던의 17시와 서울의 17시는 서로 다른 실제 태양 위치를 뜻하며, 각 도시 기준으로 정확히 계산합니다.',
      'foot.made': '3D 골든아워 지도 · 실제 태양 위치 기반 빛·그림자 계산',
      'phase.day': '주간', 'phase.amGolden': '아침 골든아워', 'phase.pmGolden': '저녁 골든아워',
      'phase.amBlue': '블루아워', 'phase.pmBlue': '블루아워', 'phase.night': '야간',
      'light.day.n': '주간 · 중성광', 'light.day.d': '면과 그림자의 대비가 선명합니다',
      'light.amGolden.n': '아침 골든아워 · 낮은 동쪽 빛', 'light.amGolden.d': '역광 실루엣과 긴 그림자',
      'light.pmGolden.n': '저녁 골든아워 · 따뜻한 사광', 'light.pmGolden.d': '광선이 지면을 스치고 그림자가 길어집니다',
      'light.amBlue.n': '블루아워 · 차가운 파란 빛', 'light.amBlue.d': '도시 조명과 하늘의 파랑이 균형을 이룹니다',
      'light.pmBlue.n': '블루아워 · 차가운 파란 빛', 'light.pmBlue.d': '도시 조명과 하늘의 파랑이 균형을 이룹니다',
      'light.night.n': '야간 · 도시 조명', 'light.night.d': '장노출과 삼각대가 필요한 구간입니다',
      'lock.open': '무료 공개', 'lock.locked': '🔒 PRO',
      'shadow.none': '없음',
      'unit.m': 'm',
      'user.spot': '내 스팟',
      'count.spots': '곳'
    },
    en: {
      'brand.sub': 'PHOTO SPOTS · 3D SUN',
      'nav.map': 'Map', 'nav.cities': 'Cities', 'nav.showroom': 'Showroom', 'nav.learn': 'Learn', 'nav.guide': 'Guide', 'nav.calendar': '7-day',
      'nav.academy': 'Academy', 'nav.practice': 'Practice',
      'hero.h1': 'Read the light first. Then press the shutter.',
      'hero.sub': 'Real solar altitude, azimuth and cast shadows for 13 photo spots, computed on a 3D map. Move the clock and the city relights itself.',
      'hero.m1': 'spots', 'hero.m2': 'cities', 'hero.m3': 'buildings & shadows', 'hero.m4': 'API keys',
      'map.loading': 'Loading the 3D map and the sun…',
      'map.hint': 'Click anywhere on the map to read the light there',
      'spots.title': 'Photo spots', 'spots.search': 'Search a spot or city', 'spots.locate': 'My location',
      'spots.empty': 'No spots match this filter.',
      'spots.emptySaved': 'No saved spots yet. Open a spot and press “Save spot” to collect it here.',
      'spots.reset': 'Clear filters',
      'spots.filterNote': '“{v}” filter is on',
      'locate.fail': 'Could not get your location — check the browser permission.',
      'chip.saved': '★ Saved',
      'day.prev': 'Previous day', 'day.next': 'Next day',
      'date.label': 'Date', 'slider.label': 'Time of day', 'play.label': 'Play the day', 'pause.label': 'Pause the day',
      'next.am': 'morning golden hour', 'next.pm': 'evening golden hour',
      'next.in': 'Next golden hour in {d} · {w} {t}',
      'next.now': '{w} now · until {t}',
      'next.tomorrow': 'Tomorrow’s morning golden hour {t} · in {d}',
      'share.label': 'Share', 'share.copied': 'Copied', 'share.title': 'Share this light as a link',
      'menu.label': 'Menu',
      'chip.all': 'All', 'chip.heritage': 'Heritage', 'chip.city': 'City', 'chip.sea': 'Sea & nature', 'chip.local': 'Local',
      'light.title': 'Light & shadow', 'light.today': 'Today',
      'jump.am': '🌅 Morning golden', 'jump.noon': '☀️ Noon', 'jump.pm': '🌇 Evening golden', 'jump.blue': '🌆 Blue hour',
      'stat.alt': 'Altitude', 'stat.az': 'Azimuth', 'stat.kelvin': 'Colour temp', 'stat.shadow': 'Shadow',
      'compass.sun': 'Sun', 'compass.shadow': 'Shadow',
      'exif.title': 'Camera settings (EXIF)',
      'act.save': 'Save spot', 'act.saved': 'Saved', 'act.savePoint': 'Save point', 'act.maps': 'Open in Maps',
      'act.pro': '🔒 PRO preview', 'act.proOn': '✓ PRO on',
      'legend.ray': 'Sun ray', 'legend.arc': 'Sun path', 'legend.shadow': 'Cast shadow', 'legend.bld': 'Building shade',
      'layer.bld': 'Building shadows',
      'panel.lesson': 'Lesson for this light',
      'academy.eyebrow': 'ACADEMY', 'academy.h2': 'Photography academy — designing the light',
      'academy.lead': 'Twelve lessons on colour temperature, sun altitude, the direction of light and camera settings. On the 3D map above, the lesson that matches the light you are looking at is highlighted automatically.',
      'academy.now': 'This light, now', 'academy.open': 'Open this lesson',
      'academy.goal': 'Goal', 'academy.points': 'Key points', 'academy.table': 'At a glance', 'academy.practice': 'Practice task',
      'academy.min': ' min', 'academy.nowBadge': 'now', 'academy.jump': 'Open the map at this light',
      'academy.bldOn': '{n} buildings · longest shadow {m}', 'academy.bldOff': 'The sun is below the horizon — no shadows now',
      'bld.off': 'The building-shadow layer is switched off', 'bld.none': 'No building data around this point', 'bld.loading': 'Loading building data…',
      'probe.title': 'Light at this point', 'probe.phase': 'Phase', 'probe.golden': 'Evening golden', 'probe.point': 'Map point',
      'probe.add': 'Add as my spot', 'probe.jump': 'Move the map here',
      'cities.eyebrow': 'DESTINATIONS', 'cities.h2': 'Photo spots by city',
      'cities.lead': "Each city page carries that day's golden hour and per-spot EXIF presets — then check the light directly on the 3D map.",
      'cities.open': 'Open on the map', 'cities.guide': 'City guide',
      'cities.worldTitle': 'Golden hour times for 100 cities worldwide',
      'cities.worldLead': 'Each city has its own page with today’s sunrise, sunset and golden hour, a 7-day calendar and a month-by-month table.',
      'cities.worldBtn': 'Browse city pages →',
      'cal.eyebrow': '7-DAY LIGHT', 'cal.h2': '7-day golden-hour calendar',
      'cal.lead': 'Sunrise, sunset, golden hour, blue hour and a cloud-weighted light score for the next 7 days at the selected place. Click another point on the map to move the calendar there.',
      'cal.shareLink': 'Share link', 'cal.shareCard': 'Share card PNG',
      'cal.linkCopied': 'Link copied', 'cal.cardSaved': 'Share card saved', 'cal.cardFail': 'Could not create the share card',
      'probe.tip': 'Coordinates of the point you picked — sun altitude, azimuth and golden hour are computed for this spot.',
      'foot.cities': 'Golden hour by city', 'foot.embed': 'Embed widget',
      'night.toggle': '🌙 Night & sky mode',
      'night.alt': 'Moon altitude', 'night.az': 'Moon azimuth', 'night.rise': 'Moonrise', 'night.set': 'Moonset',
      'night.dark': 'Astronomical night', 'night.nextMoon': 'Next full · new moon',
      'night.pollution': 'Check this spot on the light pollution map',
      'night.illum': '{p}% lit', 'night.none': '—', 'night.noDark': 'never fully dark',
      'night.vGood': 'A good night for stars: the moon is low or down, so the sky stays dark.',
      'night.vFair': 'Astro is possible, but moonlight is noticeable — aim for the hours after moonset.',
      'night.vPoor': 'Bright moonlight or a long twilight leaves little real darkness.',
      'night.vPolar': 'The sky never reaches astronomical darkness on this date.',
      'night.phase.new': 'New moon', 'night.phase.waxCres': 'Waxing crescent', 'night.phase.firstQ': 'First quarter', 'night.phase.waxGib': 'Waxing gibbous',
      'night.phase.full': 'Full moon', 'night.phase.wanGib': 'Waning gibbous', 'night.phase.lastQ': 'Last quarter', 'night.phase.wanCres': 'Waning crescent',
      'show.eyebrow': 'COMMUNITY', 'show.h2': 'Showroom votes & weekly leaderboard',
      'show.lead': 'Rate shots taken at the same spots from 1 to 5 and pick the best frame of the week. Votes stay in your browser.',
      'show.now': 'Now rating', 'show.board': 'Leaderboard', 'show.boardSub': 'Live ranking including your votes',
      'vote.pass': 'Pass', 'vote.ok': 'Decent', 'vote.best': 'Best',
      'learn.eyebrow': 'PRACTICE', 'learn.h2': 'One-minute lessons and a shooting streak',
      'learn.lead': 'Reading light is a short, repeated practice. Log one frame a day and the streak builds.',
      'learn.streak': 'day shooting streak', 'learn.checkin': '📸 Log today’s shoot', 'learn.checked': '✓ Logged today’s shoot',
      'learn.streakNote': 'Skip a day and the streak restarts at 1. Everything is stored in your browser only.',
      'learn.lessons': 'Lessons', 'learn.lessonsSub': 'Tick a lesson when you have read it',
      'guide.eyebrow': 'HOW IT WORKS', 'guide.h2': 'How the light is computed on the 3D map',
      'guide.lead': 'Find the real sun, light the 3D buildings and ground along that direction, then project the subject\'s shadow. It is a tool for seeing "at what hour, from which side, the light arrives" before you shoot.',
      'guide.s1h': 'Solar position', 'guide.s1p': 'Altitude and azimuth from the date, the coordinates and the local timezone. Every time is the spot\'s local time, not yours.',
      'guide.s2h': '3D city lighting', 'guide.s2p': 'The computed azimuth becomes the map light\'s azimuth and the altitude becomes its polar angle, so extrusion shading follows the real sun. Colour temperature shifts amber at golden hour and blue at blue hour.',
      'guide.s3h': 'Shadow projection', 'guide.s3p': 'Shadow length (height ÷ tan altitude) and direction (opposite the sun) come from the subject footprint and height, drawn on the ground as a polygon. Terrain and neighbouring buildings are not subtracted — it is a geometric approximation.',
      'guide.faqh': 'Frequently asked',
      'faq1.q': 'How is the golden hour calculated?',
      'faq1.a': 'Golden hour is the window in which the sun sits between +6° and the horizon (sunset is about -0.8°); blue hour runs from sunset down to -6°. Sunrise, sunset and solar noon come from standard solar-position formulas.',
      'faq2.q': 'What happens when I click the map?',
      'faq2.a': 'It computes the sun altitude, azimuth, phase and that day\'s evening golden hour at the clicked coordinate. Good ones can be saved as "my spot" and appear in the list.',
      'faq3.q': 'How far does the time slider go?',
      'faq3.a': '05:00 to 22:00 in 5-minute steps. The morning golden, noon, evening golden and blue hour buttons jump to the real sunrise and sunset times of that spot.',
      'faq4.q': 'Do I need an API key or an account?',
      'faq4.a': 'No. The 3D map runs on free OpenFreeMap vector tiles and MapLibre GL JS; saved spots, lessons and the streak live only in your browser.',
      'faq5.q': 'Which timezone are foreign cities shown in?',
      'faq5.a': 'The local timezone of the city the spot is in. 17:00 in London and 17:00 in Seoul mean different real sun positions, and each is computed against its own city.',
      'foot.made': '3D golden-hour map · light and shadow from the real sun',
      'phase.day': 'Daylight', 'phase.amGolden': 'Morning golden', 'phase.pmGolden': 'Evening golden',
      'phase.amBlue': 'Blue hour', 'phase.pmBlue': 'Blue hour', 'phase.night': 'Night',
      'light.day.n': 'Daylight · neutral', 'light.day.d': 'Crisp contrast between faces and shade',
      'light.amGolden.n': 'Morning golden hour · low east light', 'light.amGolden.d': 'Backlit silhouettes and long shadows',
      'light.pmGolden.n': 'Evening golden hour · warm raking light', 'light.pmGolden.d': 'The ray grazes the ground and shadows stretch',
      'light.amBlue.n': 'Blue hour · cold blue light', 'light.amBlue.d': 'City lights balance against the blue sky',
      'light.pmBlue.n': 'Blue hour · cold blue light', 'light.pmBlue.d': 'City lights balance against the blue sky',
      'light.night.n': 'Night · city lights', 'light.night.d': 'Long exposures and a tripod',
      'lock.open': 'Unlocked', 'lock.locked': '🔒 PRO',
      'shadow.none': 'none',
      'unit.m': 'm',
      'user.spot': 'My spot',
      'count.spots': 'spots'
    }
  };

  var state = {
    lang: 'ko',
    date: todayIso(),
    minutes: 1020,
    spotId: D.spots[0].id,
    city: 'all',
    cat: 'all',
    q: '',
    pro: localStorage.getItem('ls.pro') === '1',
    night: localStorage.getItem('ls.night') === '1',
    probe: null,
    playing: false,
    ready: false,
    readyAt: 0,
    // A spot opens at its own light: its local "today" and its evening golden hour.
    // dateMode stays 'today' and lightMode names the light phase (am/noon/pm/blue) the
    // view follows when another spot is opened, until the visitor sets a date or a clock time.
    dateMode: 'today',
    lightMode: 'pm'
  };

  function T(key) {
    var d = I18N[state.lang] || I18N.ko;
    return d[key] != null ? d[key] : (I18N.ko[key] != null ? I18N.ko[key] : key);
  }

  function todayIso() {
    var d = new Date();
    var p = function (n) { return ('0' + n).slice(-2); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }

  /** True only for a real calendar day: 2026-02-31 fails instead of rolling over to 3 March. */
  function realIsoDate(str) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(str || '')) return false;
    var b = str.split('-').map(Number);
    var d = new Date(Date.UTC(b[0], b[1] - 1, b[2]));
    return d.getUTCFullYear() === b[0] && d.getUTCMonth() === b[1] - 1 && d.getUTCDate() === b[2];
  }

  /** The spot's own calendar day (the visitor's when the spot has no timezone). */
  function spotToday(s) {
    return (s && s.tz && S.todayInTz(s.tz)) || todayIso();
  }

  /* ---------------- data helpers ---------------- */
  function userSpots() {
    try { return JSON.parse(localStorage.getItem('ls.userspots') || '[]'); } catch (e) { return []; }
  }
  function saveUserSpots(list) { localStorage.setItem('ls.userspots', JSON.stringify(list)); }

  function allSpots() {
    var base = D.spots.map(function (s) { return Object.assign({}, s, { user: false }); });
    return userSpots().concat(base);
  }
  function spotById(id) {
    return allSpots().filter(function (s) { return s.id === id; })[0] || null;
  }
  function spotName(s) { return state.lang === 'en' ? (s.en || s.ko) : (s.ko || s.en); }
  function spotTip(s) { return state.lang === 'en' ? (s.tipEn || s.tipKo) : (s.tipKo || s.tipEn); }
  function spotAddr(s) { return state.lang === 'en' ? (s.addrEn || s.addrKo) : (s.addrKo || s.addrEn); }
  function cityById(id) { return D.cities.filter(function (c) { return c.slug === id; })[0] || null; }
  function cityName(c) { return state.lang === 'en' ? c.en : c.ko; }
  function defaultTz() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Seoul'; } catch (e) { return 'Asia/Seoul'; }
  }

  function currentSpot() {
    return spotById(state.spotId) || allSpots()[0];
  }
  function validTz(tz) {
    try { new Intl.DateTimeFormat('en-US', { timeZone: tz }).format(new Date()); return !!tz; } catch (e) { return false; }
  }
  function analysisPoint() {
    if (state.probe) {
      return {
        lat: state.probe.lat, lng: state.probe.lng, height: 12, footprint: [18, 18],
        tz: state.probe.tz || currentSpot().tz || defaultTz(), name: state.probe.name || ''
      };
    }
    var s = currentSpot();
    return { lat: s.lat, lng: s.lng, height: s.height || 20, footprint: s.footprint || [30, 30], tz: s.tz || defaultTz() };
  }

  /* ---------------- rendering: spot list ---------------- */
  function filteredSpots() {
    var q = state.q.trim().toLowerCase();
    return allSpots().filter(function (s) {
      if (state.city === 'saved') { if (localStorage.getItem('ls.save.' + s.id) !== '1') return false; }
      else if (state.city !== 'all' && s.city !== state.city) return false;
      if (state.cat !== 'all' && s.cat !== state.cat) return false;
      if (!q) return true;
      var hay = [s.ko, s.en, s.addrKo, s.addrEn, s.city].join(' ').toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }

  function resetFilters() {
    state.city = 'all'; state.cat = 'all'; state.q = '';
    var sb = $('spotSearch'); if (sb) sb.value = '';
    Array.prototype.forEach.call(document.querySelectorAll('[data-cat]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-cat') === 'all');
    });
    renderCityStrip();
    renderSpots();
    syncUrl();
  }

  function renderSpots() {
    var list = $('spotList');
    var spots = filteredSpots();
    $('spotCount').textContent = spots.length;
    if (!spots.length) {
      var msg = state.city === 'saved' ? T('spots.emptySaved') : T('spots.empty');
      var note = '';
      if (state.city !== 'all' && state.city !== 'saved') {
        var fc = cityById(state.city);
        if (fc) note = T('spots.filterNote').replace('{v}', cityName(fc));
      } else if (state.cat !== 'all') {
        note = T('spots.filterNote').replace('{v}', T('chip.' + state.cat));
      } else if (state.q.trim()) {
        note = T('spots.filterNote').replace('{v}', state.q.trim());
      }
      list.innerHTML = '<div class="empty-state">' +
        '<p>' + escapeHtml(msg) + '</p>' +
        (note ? '<p class="muted small">' + escapeHtml(note) + '</p>' : '') +
        '<button class="btn" type="button" data-reset-filter>' + escapeHtml(T('spots.reset')) + '</button></div>';
      var rb = list.querySelector('[data-reset-filter]');
      if (rb) rb.addEventListener('click', resetFilters);
      return;
    }
    list.innerHTML = spots.map(function (s) {
      var locked = s.locked && !state.pro && !s.user;
      var score = s.user ? '＋' : (locked ? 'PRO' : s.score);
      var sub = s.user ? T('user.spot') : (cityById(s.city) ? cityName(cityById(s.city)) : s.city);
      return '<button class="spot-item ' + (s.id === state.spotId ? 'selected' : '') + '" type="button" data-spot="' + s.id + '">' +
        '<span class="spot-thumb" style="background:linear-gradient(145deg,' + (s.color || '#f2a33c') + ',rgba(0,0,0,0.65))">' +
        escapeHtml((spotName(s) || '').slice(0, 2)) + '</span>' +
        '<span class="spot-meta"><span class="spot-name">' + escapeHtml(spotName(s)) + '</span>' +
        '<span class="spot-sub">' + escapeHtml(sub) + (locked ? ' · 🔒' : '') + '</span></span>' +
        '<span class="spot-score ' + (locked ? 'locked' : '') + '">' + score + '</span>' +
        '</button>';
    }).join('');
    Array.prototype.forEach.call(list.querySelectorAll('[data-spot]'), function (el) {
      el.addEventListener('click', function () { selectSpot(el.getAttribute('data-spot'), true); });
    });
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function renderCityStrip() {
    var strip = $('cityStrip');
    var items = [{ slug: 'all', ko: state.lang === 'en' ? 'All cities' : '전체 도시' }].concat(D.cities.map(function (c) {
      return { slug: c.slug, ko: cityName(c) };
    }));
    items.push({ slug: 'saved', ko: T('chip.saved') });
    strip.innerHTML = items.map(function (c) {
      return '<button class="chip ' + (state.city === c.slug ? 'active' : '') + '" type="button" data-city="' + c.slug + '">' +
        escapeHtml(c.ko) + '</button>';
    }).join('');
    Array.prototype.forEach.call(strip.querySelectorAll('[data-city]'), function (el) {
      el.addEventListener('click', function () {
        state.city = el.getAttribute('data-city');
        renderCityStrip();
        if (state.city !== 'all') {
          var first = filteredSpots()[0];
          if (first) { selectSpot(first.id, true); return; }
        }
        renderSpots();
        syncUrl();
      });
    });
  }

  /* ---------------- light readout ---------------- */
  var lastSun = null;

  function computeSun() {
    var p = analysisPoint();
    var pos = S.positionAt(p.lat, p.lng, state.date, state.minutes, p.tz);
    var w = S.windows(p.lat, p.lng, state.date, p.tz);
    return { pos: pos, w: w, point: p };
  }

  function phaseKey(alt, minutes, w) {
    if (alt > 6) return 'day';
    var noon = w && !w.polar ? w.solarNoon : 720;
    if (alt > -1) return minutes < noon ? 'amGolden' : 'pmGolden';
    if (alt > -6) return minutes < noon ? 'amBlue' : 'pmBlue';
    return 'night';
  }

  function shadowLen(point, alt) {
    if (alt <= 0.6) return null;
    var h = point.height || 20;
    // same caps as the polygon the map draws (map.js shadowGeo)
    return Math.min(350, h * 5.5, h / Math.tan(alt * S.RAD));
  }

  function updateLightUI() {
    var spot = currentSpot();
    var c = computeSun();
    var pos = c.pos, w = c.w;
    var alt = pos.altitude, az = pos.azimuth;
    var pkey = phaseKey(alt, state.minutes, w);
    var spec = S.mapLight(alt, az);
    lastSun = { pos: pos, w: w, key: pkey, spec: spec, point: c.point };

    // clock + date
    $('bigClock').textContent = S.fmtClock(state.minutes);
    var phaseTag = $('phaseTag');
    phaseTag.textContent = T('phase.' + pkey);
    phaseTag.className = 'phase-tag' + (pkey === 'day' ? ' day' : (pkey === 'night' || pkey.indexOf('Blue') >= 0 ? ' night' : ''));
    var instant = S.zonedToUtc(state.date, state.minutes, c.point.tz);
    $('dateLabel').textContent = S.fmtDateLocal(instant, c.point.tz, state.lang) + ' · ' + c.point.tz;

    if (state.probe) {
      $('nowSpot').textContent = state.probe.name || T('probe.point');
      $('nowCoord').textContent = state.probe.lat.toFixed(4) + ', ' + state.probe.lng.toFixed(4);
    } else {
      $('nowSpot').textContent = spotName(spot);
      $('nowCoord').textContent = spot.lat.toFixed(4) + ', ' + spot.lng.toFixed(4);
    }
    $('tzLabel').textContent = c.point.tz;

    // Honest day-phase bar on the slider + countdown to the next golden hour
    var grad = S.trackGradient(w, 300, 1320);
    var sliderEl = $('timeSlider');
    if (grad) sliderEl.style.setProperty('--ls-track', grad);
    else sliderEl.style.removeProperty('--ls-track');
    updateNextWindow(w, c.point.tz);

    // stats
    $('statAlt').textContent = (alt >= 0 ? '+' : '') + alt.toFixed(1) + '°';
    $('statAz').textContent = Math.round(az) + '°';
    $('statK').textContent = (Math.round(spec.kelvin / 100) * 100) + 'K';
    var sl = shadowLen(c.point, alt);
    $('statShadow').textContent = sl == null ? '—' : (sl > 999 ? (sl / 1000).toFixed(1) + 'km' : Math.round(sl) + 'm');

    // light strip
    $('swatch').style.background = 'linear-gradient(145deg,' + spec.color + ',rgba(0,0,0,0.5))';
    $('lightName').textContent = T('light.' + pkey + '.n');
    $('lightDesc').textContent = T('light.' + pkey + '.d');

    // compass
    var dist = alt > 0 ? Math.max(18, 50 - (alt / 90) * 34) : 50;
    var rad = (az - 90) * S.RAD;
    var sx = 66 + Math.cos(rad) * dist;
    var sy = 66 + Math.sin(rad) * dist;
    $('cmpSun').setAttribute('cx', sx.toFixed(1));
    $('cmpSun').setAttribute('cy', sy.toFixed(1));
    $('cmpSun').setAttribute('opacity', alt > -6 ? '1' : '0.3');
    $('cmpRay').setAttribute('x2', sx.toFixed(1));
    $('cmpRay').setAttribute('y2', sy.toFixed(1));
    var shx = 66 - Math.cos(rad) * 40;
    var shy = 66 - Math.sin(rad) * 40;
    $('cmpShadow').setAttribute('x2', shx.toFixed(1));
    $('cmpShadow').setAttribute('y2', shy.toFixed(1));
    $('cmpShadow').setAttribute('opacity', alt > 0.6 ? '0.9' : '0.15');
    $('compassSunTxt').textContent = Math.round(az) + '° ' + S.compassLabel(az, state.lang);
    $('compassShadowTxt').textContent = Math.round((az + 180) % 360) + '° ' + S.compassLabel((az + 180) % 360, state.lang);

    if (!w.polar) {
      $('goldenWindows').textContent = 'AM ' + S.fmtClock(w.amGolden[0]) + '–' + S.fmtClock(w.amGolden[1]) +
        ' · PM ' + S.fmtClock(w.pmGolden[0]) + '–' + S.fmtClock(w.pmGolden[1]);
    } else {
      $('goldenWindows').textContent = state.lang === 'en' ? 'polar day / night' : '백야·극야';
    }

    // exif + tip (PRO gating); a map point shows its own coordinates instead of a spot's EXIF
    var locked = spot.locked && !state.pro;
    var exifRow = $('exifRow');
    if (state.probe) {
      exifRow.classList.remove('locked');
      exifRow.innerHTML = '<span class="exif-tag">' + state.probe.lat.toFixed(4) + ', ' + state.probe.lng.toFixed(4) + '</span>' +
        '<span class="exif-tag">' + escapeHtml(c.point.tz) + '</span>' +
        (state.probe.name ? '<span class="exif-tag">' + escapeHtml(state.probe.name) + '</span>' : '');
      $('lockTag').textContent = '';
      $('tipText').textContent = T('probe.tip');
      $('mapsBtn').href = 'https://maps.google.com/?q=' + state.probe.lat + ',' + state.probe.lng;
    } else {
      exifRow.classList.toggle('locked', locked);
      exifRow.innerHTML = (spot.exif || []).map(function (t) { return '<span class="exif-tag">' + escapeHtml(t) + '</span>'; }).join('');
      $('lockTag').textContent = locked ? T('lock.locked') : T('lock.open');
      $('tipText').textContent = locked
        ? (state.lang === 'en' ? 'Turn on PRO preview to see the shooting tip and exact EXIF for this spot.' : 'PRO 미리보기를 켜면 촬영 팁과 정확한 EXIF가 열립니다.')
        : spotTip(spot);
      $('mapsBtn').href = spot.mapsUrl || ('https://maps.google.com/?q=' + spot.lat + ',' + spot.lng);
    }

    if (state.probe) {
      $('saveBtn').className = 'btn';
      $('saveBtn').innerHTML = '☆ <span>' + T('act.savePoint') + '</span>';
    } else {
      var saved = localStorage.getItem('ls.save.' + spot.id) === '1';
      $('saveBtn').className = 'btn' + (saved ? ' btn-primary' : '');
      $('saveBtn').innerHTML = (saved ? '★ ' : '☆ ') + '<span>' + T(saved ? 'act.saved' : 'act.save') + '</span>';
    }

    // probe card
    if (state.probe && !state.probe.deep) updateProbeUI(c);

    // map
    window.LSMap.applyLight(alt, az);
    window.LSMap.setOverlay({
      lat: c.point.lat, lng: c.point.lng,
      height: c.point.height, footprint: c.point.footprint,
      alt: alt, az: az, dateStr: state.date, tz: c.point.tz
    });
    window.LSMap.highlight(state.probe ? null : spot.id);
    updateNowLesson();
    scheduleCalendar();
    if (state.night) updateNightUI();
  }

  function fmtDur(mins) {
    mins = Math.max(0, Math.round(mins));
    var h = Math.floor(mins / 60), m = mins % 60;
    if (state.lang === 'en') return h ? (h + 'h ' + m + 'm') : (m + 'm');
    return h ? (h + '시간 ' + m + '분') : (m + '분');
  }

  /** When the selected date is the spot's own "today", show how far the next golden hour is. */
  function updateNextWindow(w, tz) {
    var el = $('nextWindow');
    if (!el) return;
    el.hidden = true;
    el.textContent = '';
    if (!w || w.polar) return;
    var today = S.todayInTz(tz);
    if (!today || state.date !== today) return;
    var now = S.nowMinutesInTz(tz);
    if (now == null) return;
    var txt = '';
    var amW = T('next.am'), pmW = T('next.pm');
    if (now < w.amGolden[0]) {
      txt = T('next.in').replace('{d}', fmtDur(w.amGolden[0] - now)).replace('{w}', amW).replace('{t}', S.fmtClock(w.amGolden[0]));
    } else if (now <= w.amGolden[1]) {
      txt = T('next.now').replace('{w}', amW).replace('{t}', S.fmtClock(w.amGolden[1]));
    } else if (now < w.pmGolden[0]) {
      txt = T('next.in').replace('{d}', fmtDur(w.pmGolden[0] - now)).replace('{w}', pmW).replace('{t}', S.fmtClock(w.pmGolden[0]));
    } else if (now <= w.pmGolden[1]) {
      txt = T('next.now').replace('{w}', pmW).replace('{t}', S.fmtClock(w.pmGolden[1]));
    } else {
      var p = analysisPoint();
      var tw = S.windows(p.lat, p.lng, S.addDays(today, 1), tz);
      if (!tw || tw.polar) return;
      var delta = (1440 - now) + tw.amGolden[0];
      txt = T('next.tomorrow').replace('{t}', S.fmtClock(tw.amGolden[0])).replace('{d}', fmtDur(delta));
    }
    if (!txt) return;
    el.textContent = txt;
    el.hidden = false;
  }

  function updateProbeUI(c) {
    var alt = c.pos.altitude, az = c.pos.azimuth;
    var pkey = phaseKey(alt, state.minutes, c.w);
    $('probeCoord').textContent = state.probe.lat.toFixed(5) + ', ' + state.probe.lng.toFixed(5) +
      ' · ' + S.fmtClock(state.minutes) + ' ' + c.point.tz;
    $('pAlt').textContent = (alt >= 0 ? '+' : '') + alt.toFixed(1) + '°';
    $('pAz').textContent = Math.round(az) + '° ' + S.compassLabel(az, state.lang);
    $('pPhase').textContent = T('phase.' + pkey);
    $('pGolden').textContent = c.w.polar ? '—' : S.fmtClock(c.w.pmGolden[0]) + '–' + S.fmtClock(c.w.pmGolden[1]);
    $('probe').classList.add('show');
  }

  /* ---------------- selection ---------------- */
  function selectSpot(id, fly) {
    var s = spotById(id);
    if (!s) return;
    state.spotId = id;
    state.probe = null;
    $('probe').classList.remove('show');
    // Follow the new spot's own day and light phase (see state.dateMode / lightMode),
    // so opening London or Tokyo from the list shows that city's golden hour, not 16:58 night.
    if (state.dateMode === 'today' && s.tz) {
      var td = S.todayInTz(s.tz);
      if (td) { state.date = td; $('datePicker').value = td; }
    }
    if (state.lightMode) {
      var jt = S.jumpTargets(s.lat, s.lng, state.date, s.tz || defaultTz());
      var target = jt[state.lightMode] != null ? jt[state.lightMode] : jt.pm;
      state.minutes = Math.max(300, Math.min(1320, Math.round(target)));
      $('timeSlider').value = state.minutes;
    }
    if (fly) {
      var zoom = s.user ? 16.2 : 16.1;
      window.LSMap.flyTo(s.lat, s.lng, { zoom: zoom, pitch: 58, duration: 1400 });
    }
    renderSpots();
    var listEl = $('spotList');
    var selEl = listEl ? listEl.querySelector('.spot-item.selected') : null;
    if (selEl) {
      var lr = listEl.getBoundingClientRect(), sr = selEl.getBoundingClientRect();
      if (sr.top < lr.top) listEl.scrollTop -= (lr.top - sr.top) + 6;
      else if (sr.bottom > lr.bottom) listEl.scrollTop += (sr.bottom - lr.bottom) + 6;
    }
    updateLightUI();
    syncUrl();
    updateMeta();
  }

  function onDeepProbe() { return !!(state.probe && state.probe.deep); }

  function updateMeta() {
    var spot = currentSpot();
    var deep = onDeepProbe();
    var city = cityById(spot.city);
    var place = deep ? (state.probe.name || T('probe.point')) : spotName(spot);
    var base = document.querySelector('link[rel="canonical"]');
    var origin = location.origin + location.pathname;
    var params = [];
    if (deep) {
      params.push('lat=' + state.probe.lat.toFixed(4), 'lng=' + state.probe.lng.toFixed(4), 'tz=' + encodeURIComponent(state.probe.tz));
      if (state.probe.name) params.push('name=' + encodeURIComponent(state.probe.name));
    } else {
      if (state.city === 'saved') params.push('saved=1');
      else if (state.city !== 'all') params.push('city=' + state.city);
      if (state.spotId) params.push('spot=' + state.spotId);
    }
    if (state.lang === 'en') params.push('lang=en');
    var url = origin + (params.length ? '?' + params.join('&') : '');
    if (base) base.setAttribute('href', url);
    var og = document.querySelector('meta[property="og:url"]');
    if (og) og.setAttribute('content', url);
    if (state.lang === 'en') {
      document.title = place + ' golden hour & light — LumenSpot 3D map';
      document.documentElement.setAttribute('lang', 'en');
    } else {
      document.title = place + ' 골든아워 · 3D 빛 지도 — LumenSpot';
      document.documentElement.setAttribute('lang', 'ko');
    }
    var desc = document.querySelector('meta[name="description"]');
    if (desc) {
      desc.setAttribute('content', state.lang === 'en'
        ? place + (!deep && city ? ', ' + city.en : '') + ' — live sun altitude, azimuth, golden hour and cast shadow on a 3D map. 13 spots, 8 cities, 100 city golden-hour pages, no API key.'
        : place + (!deep && city ? ' · ' + city.ko : '') + ' — 3D 지도 위에서 태양 고도·방위각·골든아워·그림자를 실시간 계산. 13개 출사지, 8개 도시, 전 세계 100개 도시 골든아워 페이지.');
    }
    document.documentElement.setAttribute('data-lang', state.lang);
  }

  function syncUrl() {
    var params = new URLSearchParams();
    if (onDeepProbe()) {
      params.set('lat', state.probe.lat.toFixed(4));
      params.set('lng', state.probe.lng.toFixed(4));
      params.set('tz', state.probe.tz);
      if (state.probe.name) params.set('name', state.probe.name);
    } else {
      if (state.city === 'saved') params.set('saved', '1');
      else if (state.city !== 'all') params.set('city', state.city);
      if (state.spotId) params.set('spot', state.spotId);
    }
    if (state.lang === 'en') params.set('lang', 'en');
    // Keep the address bar equal to what the share button copies (spot + date + hour),
    // so a reload or a copied URL keeps the moment on screen.
    params.set('date', state.date);
    params.set('t', S.fmtClock(state.minutes));
    var q = params.toString();
    history.replaceState(null, '', q ? '?' + q : location.pathname);
  }

  /* ---------------- share ---------------- */
  function shareUrl() {
    var p = new URLSearchParams();
    if (onDeepProbe()) {
      p.set('lat', state.probe.lat.toFixed(4));
      p.set('lng', state.probe.lng.toFixed(4));
      p.set('tz', state.probe.tz);
      if (state.probe.name) p.set('name', state.probe.name);
    } else {
      if (state.city !== 'all' && state.city !== 'saved') p.set('city', state.city);
      if (state.spotId) p.set('spot', state.spotId);
    }
    if (state.lang === 'en') p.set('lang', 'en');
    p.set('date', state.date);
    p.set('t', S.fmtClock(state.minutes));
    return location.origin + location.pathname + '?' + p.toString();
  }

  function toast(msg) {
    var t = $('lsToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'lsToast';
      t.className = 'toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove('show'); }, 1900);
  }

  function onShare() {
    var btn = $('shareBtn');
    if (!btn) return;
    var url = shareUrl();
    function done(ok) {
      btn.textContent = ok ? '✓' : '🔗';
      btn.classList.toggle('copied', !!ok);
      clearTimeout(btn._t);
      btn._t = setTimeout(function () { btn.textContent = '🔗'; btn.classList.remove('copied'); }, 1700);
      if (ok) toast(T('share.copied'));
    }
    function fallback() {
      try {
        var ta = document.createElement('textarea');
        ta.value = url; ta.setAttribute('readonly', '');
        ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        done(!!ok);
        if (!ok) window.prompt('URL', url);
      } catch (e) { window.prompt('URL', url); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { done(true); }, fallback);
    } else fallback();
  }

  /* ---------------- language ---------------- */
  function applyLang() {
    document.documentElement.setAttribute('data-lang', state.lang);
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      el.textContent = T(el.getAttribute('data-i18n'));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-ph]'), function (el) {
      el.setAttribute('placeholder', T(el.getAttribute('data-i18n-ph')));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-title]'), function (el) {
      el.setAttribute('title', T(el.getAttribute('data-i18n-title')));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-aria]'), function (el) {
      el.setAttribute('aria-label', T(el.getAttribute('data-i18n-aria')));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-set-lang]'), function (el) {
      el.classList.toggle('active', el.getAttribute('data-set-lang') === state.lang);
    });
    $('proToggle').textContent = state.pro ? (state.lang === 'en' ? 'PRO ON' : 'PRO 활성') : 'FREE';
    $('playBtn').setAttribute('aria-label', T(state.playing ? 'pause.label' : 'play.label'));
    updateProUi();
    renderCityStrip();
    renderSpots();
    renderCities();
    renderShowroom();
    renderLessons();
    renderStreak();
    renderAcademy();
    var hubHref = state.lang === 'en' ? 'golden-hour/en/' : 'golden-hour/';
    var embHref = state.lang === 'en' ? 'embed/?lang=en' : 'embed/';
    ['worldHubLink', 'footCities'].forEach(function (id) { var el = $(id); if (el) el.setAttribute('href', hubHref); });
    var fe = $('footEmbed'); if (fe) fe.setAttribute('href', embHref);
    updateLightUI();
    updateMeta();
  }

  /* ---------------- map ---------------- */
  function bootMap() {
    var point = analysisPoint();
    window.LSMap.init({
      lat: point.lat, lng: point.lng,
      zoom: state.probe ? 13.6 : 16.1, pitch: 55
    }).then(function () {
      state.ready = true;
      state.readyAt = Date.now();
      $('mapVeil').classList.add('hidden');
      window.LSMap.setSpots(allSpots(), {
        lang: state.lang,
        selected: state.probe ? null : state.spotId,
        onSelect: function (id) { selectSpot(id, true); }
      });
      updateLightUI();
    }).catch(function (err) {
      $('mapVeil').classList.remove('hidden');
      $('veilText').innerHTML = '<span class="err">' +
        (state.lang === 'en'
          ? 'The 3D map could not start. WebGL may be disabled in this browser. '
          : '3D 지도를 시작하지 못했습니다. 브라우저에서 WebGL이 꺼져 있을 수 있습니다. ') +
        '<br><button class="btn" type="button" onclick="location.reload()">' +
        (state.lang === 'en' ? 'Retry' : '다시 시도') + '</button></span>';
      console.warn('LumenSpot map error:', err);
    });
  }

  /* ---------------- interactions ---------------- */
  function bind() {
    // time slider
    var slider = $('timeSlider');
    slider.addEventListener('input', function () {
      state.minutes = Number(slider.value);
      state.lightMode = null; // the visitor picked an exact clock time
      stopPlay();
      updateLightUI();
    });
    slider.addEventListener('change', function () { syncUrl(); });

    $('datePicker').value = state.date;
    $('datePicker').addEventListener('change', function () {
      if (realIsoDate(this.value)) {
        state.date = this.value;
        state.dateMode = 'fixed';
        state.lightMode = null; // picking a date fixes the exact clock time across spots too
      } else {
        // A cleared or incomplete date falls back to the spot's own “today”, like the Today button.
        state.date = spotToday(currentSpot());
        state.dateMode = 'today';
      }
      this.value = state.date; // the field always shows the day the panel is using
      updateLightUI();
      syncUrl();
    });
    function shiftDay(n) {
      state.date = S.addDays(state.date, n);
      state.dateMode = 'fixed';
      state.lightMode = null; // same as picking a date: keep the exact hour when another spot opens
      $('datePicker').value = state.date;
      stopPlay();
      updateLightUI();
      syncUrl();
    }
    if ($('prevDay')) $('prevDay').addEventListener('click', function () { shiftDay(-1); });
    if ($('nextDay')) $('nextDay').addEventListener('click', function () { shiftDay(1); });
    $('todayBtn').addEventListener('click', function () {
      var tz = (currentSpot() || {}).tz;
      state.date = (tz && S.todayInTz(tz)) || todayIso();
      state.dateMode = 'today';
      $('datePicker').value = state.date;
      updateLightUI();
      syncUrl();
    });

    Array.prototype.forEach.call(document.querySelectorAll('[data-jump]'), function (btn) {
      btn.addEventListener('click', function () {
        var spot = currentSpot();
        var tz = (state.probe ? (spot.tz || defaultTz()) : (spot.tz || defaultTz()));
        var point = analysisPoint();
        var t = S.jumpTargets(point.lat, point.lng, state.date, tz);
        var key = btn.getAttribute('data-jump');
        var target = { am: t.am, noon: t.noon, pm: t.pm, blue: t.blue }[key];
        state.minutes = Math.max(300, Math.min(1320, target));
        state.lightMode = key; // another spot will open at its own version of this light phase
        slider.value = state.minutes;
        stopPlay();
        updateLightUI();
        syncUrl();
      });
    });

    $('playBtn').addEventListener('click', togglePlay);

    // categories
    Array.prototype.forEach.call(document.querySelectorAll('[data-cat]'), function (btn) {
      btn.addEventListener('click', function () {
        state.cat = btn.getAttribute('data-cat');
        Array.prototype.forEach.call(document.querySelectorAll('[data-cat]'), function (b) { b.classList.remove('active'); });
        btn.classList.add('active');
        var list = filteredSpots();
        var shown = list.some(function (s) { return s.id === state.spotId; });
        if (list.length && !shown) { selectSpot(list[0].id, true); return; }
        renderSpots();
      });
    });

    // search
    $('spotSearch').addEventListener('input', function () {
      state.q = this.value;
      renderSpots();
    });

    // language
    Array.prototype.forEach.call(document.querySelectorAll('[data-set-lang]'), function (btn) {
      btn.addEventListener('click', function () {
        state.lang = btn.getAttribute('data-set-lang');
        applyLang();
        syncUrl();
        if (state.ready) {
          window.LSMap.setSpots(allSpots(), {
            lang: state.lang, selected: state.probe ? null : state.spotId,
            onSelect: function (id) { selectSpot(id, true); }
          });
        }
      });
    });

    // pro
    $('proToggle').addEventListener('click', togglePro);
    Array.prototype.forEach.call(document.querySelectorAll('[data-pro-preview]'), function (b) {
      b.addEventListener('click', togglePro);
    });

    // save
    $('saveBtn').addEventListener('click', function () {
      if (state.probe) { addProbeAsSpot(); return; }
      var spot = currentSpot();
      var k = 'ls.save.' + spot.id;
      localStorage.setItem(k, localStorage.getItem(k) === '1' ? '0' : '1');
      if (state.city === 'saved') renderSpots();
      updateLightUI();
    });

    // share link (spot + date + light hour)
    if ($('shareBtn')) $('shareBtn').addEventListener('click', onShare);

    // night / sky mode
    var nightBtn = $('nightToggle');
    if (nightBtn) nightBtn.addEventListener('click', function () {
      state.night = !state.night;
      localStorage.setItem('ls.night', state.night ? '1' : '0');
      $('nightBox').hidden = !state.night;
      nightBtn.classList.toggle('active', state.night);
      nightBtn.setAttribute('aria-checked', state.night ? 'true' : 'false');
      if (state.night) updateNightUI();
    });

    // 7-day calendar share link + share card
    var calLinkBtn = $('calShareLink');
    if (calLinkBtn) calLinkBtn.addEventListener('click', function () {
      var url = shareUrl();
      window.LSGolden7.copyText(url).then(function (ok) { toast(T(ok ? 'cal.linkCopied' : 'share.copied')); });
    });
    var calCardBtn = $('calShareCard');
    if (calCardBtn) calCardBtn.addEventListener('click', function () {
      var G = window.LSGolden7;
      var cs = calCache.state;
      if (!G || !cs) return;
      try {
        var isProbe = !!state.probe;
        var cv = G.makeShareCard({
          title: calPlaceName() + (isProbe ? '' : (cityById(currentSpot().city) ? ' · ' + cityName(cityById(currentSpot().city)) : '')),
          subtitle: G.fmtRange(state.date, 7, state.lang),
          days: cs.days, scored: cs.scored, bestIdx: cs.bestIdx, lang: state.lang,
          footer: G.str(state.lang, cs.weatherOn ? 'noteWeather' : 'noteAstro')
        });
        var fname = 'lumenspot-' + (isProbe ? 'point' : (currentSpot().id || 'spot')) + '-' + state.date + '.png';
        G.downloadCanvas(cv, fname).then(function () { toast(T('cal.cardSaved')); }, function () { toast(T('cal.cardFail')); });
      } catch (e) { toast(T('cal.cardFail')); }
    });

    // mobile section menu
    var menuBtn = $('menuBtn'), topnav = document.querySelector('.topnav');
    if (menuBtn && topnav) {
      menuBtn.addEventListener('click', function () {
        var open = topnav.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      Array.prototype.forEach.call(topnav.querySelectorAll('a'), function (a) {
        a.addEventListener('click', function () {
          topnav.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    // probe
    $('probeClose').addEventListener('click', function () {
      state.probe = null;
      $('probe').classList.remove('show');
      updateLightUI();
    });
    $('probeAdd').addEventListener('click', addProbeAsSpot);
    $('probeJump').addEventListener('click', function () {
      if (!state.probe) return;
      window.LSMap.flyTo(state.probe.lat, state.probe.lng, { zoom: 16.4, pitch: 58 });
    });

    // locate
    $('locateBtn').addEventListener('click', function () {
      if (!navigator.geolocation) { toast(T('locate.fail')); return; }
      navigator.geolocation.getCurrentPosition(function (p) {
        state.probe = { lat: p.coords.latitude, lng: p.coords.longitude };
        window.LSMap.flyTo(state.probe.lat, state.probe.lng, { zoom: 16, pitch: 55 });
        updateLightUI();
      }, function () { toast(T('locate.fail')); /* permission denied — keep the current view */ }, { timeout: 8000 });
    });

    // votes
    Array.prototype.forEach.call(document.querySelectorAll('[data-vote]'), function (btn) {
      btn.addEventListener('click', function () {
        voteShowroom(Number(btn.getAttribute('data-vote')));
      });
    });

    // streak
    $('checkInBtn').addEventListener('click', checkIn);

    // academy
    var nowBtn = $('nowLessonBtn');
    if (nowBtn) {
      nowBtn.addEventListener('click', function () {
        var rec = academyRec();
        if (rec) openLessonModal(rec.lesson.id);
      });
    }
    var nowOpen = $('academyNowOpen');
    if (nowOpen) {
      nowOpen.addEventListener('click', function () {
        var rec = academyRec();
        if (rec) openLessonModal(rec.lesson.id);
      });
    }
    var mClose = $('modalClose');
    if (mClose) mClose.addEventListener('click', closeLessonModal);
    var modal = $('academyModal');
    if (modal) {
      modal.addEventListener('click', function (e) { if (e.target === modal) closeLessonModal(); });
    }

    // building shadows toggle
    function setBldVisible(v) {
      bldVisible = v;
      ['bldToggle', 'bldToggle2'].forEach(function (id) {
        var b = $(id);
        if (!b) return;
        b.classList.toggle('active', v);
        b.setAttribute('aria-pressed', v ? 'true' : 'false');
        b.setAttribute('aria-checked', v ? 'true' : 'false');
      });
      window.LSMap.setOverlay({ showBuildings: v });
      renderBldNote(window.LSMap.buildingStats ? window.LSMap.buildingStats() : null);
    }
    ['bldToggle', 'bldToggle2'].forEach(function (id) {
      var btn = $(id);
      if (btn) btn.addEventListener('click', function () { setBldVisible(!bldVisible); });
    });
    window.LSMap.onBuildings(function (st) { renderBldNote(st); });

    // map click probe
    window.LSMap.onMapClick(function (ll) {
      state.probe = { lat: ll.lat, lng: ll.lng };
      updateLightUI();
    });

    // keyboard: arrows move time
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeLessonModal();
      if (e.target && /input|textarea|select/i.test(e.target.tagName)) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        var d = e.key === 'ArrowRight' ? 5 : -5;
        state.minutes = Math.max(300, Math.min(1320, state.minutes + d));
        state.lightMode = null; // the visitor picked an exact clock time, same as the slider
        slider.value = state.minutes;
        updateLightUI();
        syncUrl();
        e.preventDefault();
      }
    });
  }

  function togglePro() {
    state.pro = !state.pro;
    localStorage.setItem('ls.pro', state.pro ? '1' : '0');
    updateProUi();
    renderSpots();
    updateLightUI();
  }

  function updateProUi() {
    $('proToggle').textContent = state.pro ? (state.lang === 'en' ? 'PRO ON' : 'PRO 활성') : 'FREE';
    $('proToggle').classList.toggle('active', state.pro);
    Array.prototype.forEach.call(document.querySelectorAll('[data-pro-preview]'), function (b) {
      var s = b.querySelector('span') || b;
      s.textContent = state.pro ? T('act.proOn') : T('act.pro');
    });
  }

  function addProbeAsSpot() {
    if (!state.probe) return;
    var list = userSpots();
    var n = list.length + 1;
    var spot = {
      id: 'user-' + Date.now(),
      city: state.city !== 'all' ? state.city : null,
      cat: 'local',
      ko: (state.lang === 'en' ? 'My spot ' : '내 스팟 ') + n,
      en: 'My spot ' + n,
      score: null,
      locked: false,
      user: true,
      lat: Number(state.probe.lat.toFixed(6)),
      lng: Number(state.probe.lng.toFixed(6)),
      tz: state.probe.tz || currentSpot().tz || defaultTz(),
      addrKo: '지도에서 추가한 지점', addrEn: 'Point added from the map',
      exif: ['—'],
      tipKo: '지도에서 직접 추가한 출사지입니다. 아래 시간 슬라이더로 빛을 확인하세요.',
      tipEn: 'A spot you added from the map. Move the time slider to read its light.',
      mapsUrl: 'https://maps.google.com/?q=' + state.probe.lat + ',' + state.probe.lng,
      color: '#f2a33c',
      height: 12, footprint: [18, 18]
    };
    list.push(spot);
    saveUserSpots(list);
    state.probe = null;
    $('probe').classList.remove('show');
    selectSpot(spot.id, false);
    if (state.ready) {
      window.LSMap.setSpots(allSpots(), {
        lang: state.lang, selected: spot.id,
        onSelect: function (id) { selectSpot(id, true); }
      });
    }
  }

  /* ---------------- play ---------------- */
  var playTimer = null;
  function togglePlay() { if (state.playing) stopPlay(); else startPlay(); }
  function startPlay() {
    state.playing = true;
    state.lightMode = null;
    $('playBtn').classList.add('on');
    $('playBtn').textContent = '❚❚';
    $('playBtn').setAttribute('aria-label', T('pause.label'));
    playTimer = setInterval(function () {
      state.minutes += 10;
      if (state.minutes > 1320) state.minutes = 300;
      $('timeSlider').value = state.minutes;
      updateLightUI();
    }, 110);
  }
  function stopPlay() {
    if (!state.playing) return;
    state.playing = false;
    clearInterval(playTimer);
    $('playBtn').classList.remove('on');
    $('playBtn').textContent = '▶';
    $('playBtn').setAttribute('aria-label', T('play.label'));
    syncUrl();
  }

  /* ---------------- cities section ---------------- */
  function renderCities() {
    var grid = $('cityGrid');
    if (!grid) return;
    grid.innerHTML = D.cities.map(function (c) {
      var spots = allSpots().filter(function (s) { return s.city === c.slug; });
      return '<div class="city-card">' +
        '<div class="row"><h3>' + escapeHtml(cityName(c)) + ' <span class="muted mono" style="font-size:10px;font-weight:400;">' +
        escapeHtml(state.lang === 'en' ? c.country : c.countryKo) + '</span></h3>' +
        '<span class="count">' + spots.length + '</span></div>' +
        '<p>' + escapeHtml(state.lang === 'en' ? c.blurbEn : c.blurbKo) + '</p>' +
        '<ul>' + spots.map(function (s) { return '<li>· ' + escapeHtml(spotName(s)) + '</li>'; }).join('') + '</ul>' +
        '<div class="mini-actions" style="margin-top:12px;">' +
        '<a class="btn btn-primary" href="?city=' + c.slug + (state.lang === 'en' ? '&lang=en' : '') + '#map">' + T('cities.open') + '</a>' +
        '<a class="btn btn-ghost" href="cities/' + c.slug + '.html' + (state.lang === 'en' ? '?lang=en' : '') + '">' + T('cities.guide') + '</a>' +
        '</div></div>';
    }).join('');
  }

  /* ---------------- showroom ---------------- */
  var SHOWROOM = [
    { id: 'sr1', ko: '경복궁 처마 끝 겨울빛', en: 'Winter light on the Gyeongbokgung eaves', author: '@uhyeok_snap · 23mm f/2', base: 88, bg: 'linear-gradient(135deg,#2b1d14,#c26d38)' },
    { id: 'sr2', ko: '남산 블루아워 네온', en: 'Namsan blue-hour neon', author: '@seoul_frame · 50mm f/1.8', base: 84, bg: 'linear-gradient(135deg,#0f172a,#3b82f6)' },
    { id: 'sr3', ko: '교토 새벽 첫 빛', en: 'First light in Kyoto', author: '@kyoto_walk · 35mm f/1.4', base: 92, bg: 'linear-gradient(135deg,#450a0a,#dc2626)' },
    { id: 'sr4', ko: 'DUMBO 일출 소실점', en: 'DUMBO sunrise vanishing point', author: '@nyc_street · 28mm f/4', base: 95, bg: 'linear-gradient(135deg,#1a1206,#b45309)' }
  ];
  var showPos = 0;

  function renderShowroom() {
    var entry = SHOWROOM[showPos % SHOWROOM.length];
    $('showroomFrame').style.background = entry.bg;
    $('showroomFrame').querySelector('.ttl').textContent = state.lang === 'en' ? entry.en : entry.ko;
    $('showroomFrame').querySelector('.lbl').textContent = state.lang === 'en' ? 'WEEKLY ENTRY' : '이번 주 출품';
    $('showroomTitle').textContent = state.lang === 'en' ? entry.en : entry.ko;
    $('showroomAuthor').textContent = entry.author;
    $('showroomIdx').textContent = (showPos % SHOWROOM.length + 1) + ' / ' + SHOWROOM.length;

    var board = SHOWROOM.map(function (s) {
      return { s: s, score: s.base + Number(localStorage.getItem('ls.vote.' + s.id) || 0) };
    }).sort(function (a, b) { return b.score - a.score; });

    $('board').innerHTML = board.map(function (row, i) {
      return '<div class="board-row"><span class="rank">' + (i + 1) + '</span>' +
        '<span class="info"><b>' + escapeHtml(state.lang === 'en' ? row.s.en : row.s.ko) + '</b>' +
        '<span>' + escapeHtml(row.s.author) + '</span></span>' +
        '<span class="pts">' + row.score + '</span></div>';
    }).join('');
  }

  function voteShowroom(points) {
    var entry = SHOWROOM[showPos % SHOWROOM.length];
    var k = 'ls.vote.' + entry.id;
    var prev = Number(localStorage.getItem(k) || 0);
    if (prev === points) return;
    localStorage.setItem(k, String(points));
    showPos = (showPos + 1) % SHOWROOM.length;
    renderShowroom();
  }

  /* ---------------- lessons & streak ---------------- */
  var LESSONS = [
    { id: 'l1', ko: '골든아워 역광 노출', en: 'Exposing backlight at golden hour', dKo: '하이라이트가 날아가지 않게 -0.7EV로 보정하고 그림자를 살립니다', dEn: 'Expose at -0.7EV so highlights hold and shadows keep detail' },
    { id: 'l2', ko: '태양 방위각으로 구도 잡기', en: 'Compose with the sun azimuth', dKo: '지도에서 태양 방향을 먼저 확인하고, 광선이 피사체 옆면을 스치는 각도를 찾습니다', dEn: 'Read the sun bearing on the map, then find the angle where light grazes the subject' },
    { id: 'l3', ko: '후지필름 필름 시뮬레이션', en: 'Film simulation recipes', dKo: '건축은 Classic Chrome, 일몰 스냅은 Nostalgic Neg 조합이 안정적입니다', dEn: 'Classic Chrome for architecture, Nostalgic Neg for sunset snaps' },
    { id: 'l4', ko: '그림자 길이로 시간 고르기', en: 'Pick the hour from shadow length', dKo: '그림자가 피사체 키의 1.5~2배일 때 가장 입체감이 좋습니다', dEn: 'Shadows around 1.5–2× the subject height give the strongest depth' },
    { id: 'l5', ko: '블루아워 20분 활용', en: 'Use the 20 blue-hour minutes', dKo: '일몰 직후 도시 조명과 하늘 밝기가 맞는 구간에 삼각대를 세웁니다', dEn: 'Right after sunset, set the tripod while city lights match the sky' }
  ];

  function renderLessons() {
    $('lessonList').innerHTML = LESSONS.map(function (l, i) {
      var done = localStorage.getItem('ls.lesson.' + l.id) === '1';
      return '<div class="lesson ' + (done ? 'done' : '') + '">' +
        '<span class="num">' + ('0' + (i + 1)).slice(-2) + '</span>' +
        '<span class="body"><b>' + escapeHtml(state.lang === 'en' ? l.en : l.ko) + '</b>' +
        '<span>' + escapeHtml(state.lang === 'en' ? l.dEn : l.dKo) + '</span></span>' +
        '<button class="btn ' + (done ? 'btn-primary' : '') + '" type="button" data-lesson="' + l.id + '" style="padding:5px 9px;font-size:11px;">' +
        (done ? '✓' : (state.lang === 'en' ? 'Read' : '학습')) + '</button></div>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('[data-lesson]'), function (btn) {
      btn.addEventListener('click', function () {
        var k = 'ls.lesson.' + btn.getAttribute('data-lesson');
        localStorage.setItem(k, localStorage.getItem(k) === '1' ? '0' : '1');
        renderLessons();
      });
    });
  }

  function streakData() {
    try { return JSON.parse(localStorage.getItem('ls.streak') || '{"last":null,"count":0}'); }
    catch (e) { return { last: null, count: 0 }; }
  }
  function renderStreak() {
    var s = streakData();
    $('streakNum').textContent = s.count || 0;
    var btn = $('checkInBtn');
    if (btn) {
      var done = s.last === todayIso();
      btn.classList.toggle('btn-primary', !done);
      btn.classList.toggle('btn-ghost', done);
      var label = btn.querySelector('span');
      if (label) label.textContent = done ? T('learn.checked') : T('learn.checkin');
    }
  }
  function checkIn() {
    var today = todayIso();
    var s = streakData();
    if (s.last === today) return;
    var y = new Date();
    y.setDate(y.getDate() - 1);
    var p = function (n) { return ('0' + n).slice(-2); };
    var yesterday = y.getFullYear() + '-' + p(y.getMonth() + 1) + '-' + p(y.getDate());
    s.count = s.last === yesterday ? (s.count || 0) + 1 : 1;
    s.last = today;
    localStorage.setItem('ls.streak', JSON.stringify(s));
    renderStreak();
  }

  /* ---------------- photography academy ---------------- */
  var AC = window.LSACADEMY;
  var academyState = { lessonId: null, lastRecId: null, userPicked: false };
  var bldVisible = true;

  function fmtM(m) { return m > 999 ? (m / 1000).toFixed(1) + 'km' : Math.round(m) + 'm'; }

  function renderBldNote(st) {
    var el = $('bldNote');
    if (!el) return;
    el.classList.remove('off');
    if (!bldVisible) {
      el.textContent = T('bld.off');
      el.classList.add('off');
      return;
    }
    if (!st || !st.count) {
      var alt = lastSun ? lastSun.pos.altitude : 0;
      // tiles can still be streaming in right after load — do not call that "no buildings"
      var warming = state.ready && Date.now() - state.readyAt < 7000;
      el.textContent = alt <= 0.6 ? T('academy.bldOff') : (warming ? T('bld.loading') : T('bld.none'));
      el.classList.add('off');
      return;
    }
    el.textContent = T('academy.bldOn').replace('{n}', st.count).replace('{m}', fmtM(st.max));
  }

  function loc(o) {
    if (o == null) return '';
    if (typeof o === 'string') return o;
    return state.lang === 'en' ? (o.en || o.ko || '') : (o.ko || o.en || '');
  }

  function acPhase() {
    if (!lastSun) return { alt: 0, phase: 'day', cat: (currentSpot() || {}).cat };
    var k = lastSun.key;
    var phase = k === 'day' ? 'day' : k === 'night' ? 'night'
      : (k === 'amGolden' || k === 'pmGolden') ? 'golden' : 'blue';
    return { alt: lastSun.pos.altitude, phase: phase, cat: (currentSpot() || {}).cat };
  }

  function academyRec() {
    if (!AC) return null;
    return AC.recommend(acPhase());
  }

  function kelvinDiagram(sun) {
    var k = Math.max(1900, Math.min(10000, sun.kelvin || 5500));
    var pct = (Math.log(k / 1900) / Math.log(10000 / 1900)) * 100;
    return '<figure class="ac-diagram">' +
      '<div class="kd-bar"><span class="kd-dot" style="left:' + pct.toFixed(1) + '%"></span></div>' +
      '<div class="kd-ticks mono"><span>1,900K</span><span>3,500K</span><span>5,500K</span><span>7,500K</span><span>10,000K</span></div>' +
      '<figcaption class="mono">' + (state.lang === 'en'
        ? 'This moment: ' + Math.round(sun.kelvin) + 'K at ' + sun.alt.toFixed(1) + '° altitude'
        : '지금 이 순간: ' + Math.round(sun.kelvin) + 'K · 태양 고도 ' + sun.alt.toFixed(1) + '°') + '</figcaption></figure>';
  }

  function altitudeDiagram(sun) {
    var bands = [
      { lo: 0, hi: 10, ko: '0–10°', en: '0–10°', ko2: '긴 그림자·실루엣', en2: 'Long shadows' },
      { lo: 10, hi: 30, ko: '10–30°', en: '10–30°', ko2: '질감·입체', en2: 'Texture and form' },
      { lo: 30, hi: 60, ko: '30–60°', en: '30–60°', ko2: '강한 대비', en2: 'Hard contrast' },
      { lo: 60, hi: 90, ko: '60°+', en: '60°+', ko2: '탑라이트', en2: 'Top light' }
    ];
    var alt = Math.max(0, Math.min(90, sun.alt));
    return '<figure class="ac-diagram">' +
      '<div class="ad-bands">' + bands.map(function (b) {
        var on = alt >= b.lo && (alt < b.hi || b.hi === 90);
        return '<div class="ad-band' + (on ? ' on' : '') + '"><b class="mono">' + loc(b) + '</b><span>' + (state.lang === 'en' ? b.en2 : b.ko2) + '</span></div>';
      }).join('') + '</div>' +
      '<figcaption class="mono">' + (state.lang === 'en'
        ? 'Sun altitude now: ' + sun.alt.toFixed(1) + '°'
        : '지금 태양 고도: ' + sun.alt.toFixed(1) + '°') + '</figcaption></figure>';
  }

  function shadowDiagram(sun) {
    var alt = Math.max(1, Math.min(85, sun.alt || 1));
    var h = 30;
    var len = h / Math.tan(alt * S.RAD);
    var shown = Math.min(len, 220);
    var scale = 250 / 220;               // px per metre
    var bw = 26 * scale, bh = h * scale;
    var sx = 46, ground = 108;
    var sl = shown * scale;
    var label = len > 999 ? (len / 1000).toFixed(1) + 'km' : Math.round(len) + 'm';
    return '<figure class="ac-diagram">' +
      '<svg viewBox="0 0 330 124" role="img" aria-label="building shadow diagram">' +
      '<line x1="0" y1="' + ground + '" x2="330" y2="' + ground + '" stroke="rgba(255,255,255,.25)" stroke-width="1"/>' +
      '<rect x="' + sx + '" y="' + (ground - bh) + '" width="' + bw + '" height="' + bh + '" fill="#f2a33c" opacity=".85"/>' +
      '<text x="' + (sx + bw / 2) + '" y="' + (ground - bh - 6) + '" text-anchor="middle" fill="#f2a33c" font-size="9" font-family="monospace">30m</text>' +
      '<line x1="' + (sx + bw) + '" y1="' + ground + '" x2="' + (sx + bw + sl) + '" y2="' + ground + '" stroke="#0a1230" stroke-width="7" stroke-linecap="round"/>' +
      '<line x1="' + (sx + bw + sl) + '" y1="' + ground + '" x2="' + (sx + bw + sl) + '" y2="' + (ground - 14) + '" stroke="#8fa7ff" stroke-width="1" stroke-dasharray="2 2"/>' +
      '<text x="' + Math.min(322, sx + bw + sl) + '" y="' + (ground - 18) + '" text-anchor="end" fill="#9fb4ff" font-size="9" font-family="monospace">' + label + '</text>' +
      '<line x1="' + (sx + bw) + '" y1="' + (ground - bh) + '" x2="' + (sx + bw + 70) + '" y2="' + (ground - bh - 42) + '" stroke="#ffcf87" stroke-width="1.4" stroke-dasharray="4 3"/>' +
      '<circle cx="' + (sx + bw + 74) + '" cy="' + (ground - bh - 45) + '" r="4" fill="#ffcf87"/>' +
      '<text x="' + (sx + bw + 84) + '" y="' + (ground - bh - 42) + '" fill="#ffcf87" font-size="9" font-family="monospace">' + alt.toFixed(0) + '°</text>' +
      '</svg>' +
      '<figcaption class="mono">' + (state.lang === 'en'
        ? 'A 30 m building casts ' + label + ' at ' + alt.toFixed(1) + '° — L = h ÷ tan(α)'
        : '높이 30m 건물이 고도 ' + alt.toFixed(1) + '°에서 ' + label + ' 그림자를 만듭니다 — L = h ÷ tan(α)') + '</figcaption></figure>';
  }

  function diagramHtml(kind, sun) {
    if (kind === 'kelvin') return kelvinDiagram(sun);
    if (kind === 'altitude') return altitudeDiagram(sun);
    if (kind === 'shadow') return shadowDiagram(sun);
    return '';
  }

  function lessonBodyHtml(l, opts) {
    opts = opts || {};
    var rec = academyRec();
    var sun = lastSun ? { alt: lastSun.pos.altitude, az: lastSun.pos.azimuth, kelvin: lastSun.spec.kelvin } : { alt: 0, az: 180, kelvin: 5500 };
    var h = '';
    h += '<div class="ac-head">';
    h += '<div class="ac-tags"><span>' + escapeHtml(loc(l.level)) + '</span><span>' + l.mins + T('academy.min') + '</span>';
    if (rec && rec.lesson.id === l.id) h += '<span class="now">' + T('academy.nowBadge') + '</span>';
    h += '</div>';
    h += '<h3>' + escapeHtml(loc(l.title)) + '</h3>';
    h += '<p class="ac-kicker">' + escapeHtml(loc(l.kicker)) + '</p></div>';
    h += '<div class="ac-goal"><b>' + T('academy.goal') + '</b><p>' + escapeHtml(loc(l.goal)) + '</p></div>';
    h += '<div class="ac-sec-title">' + T('academy.points') + '</div>';
    h += '<ul class="ac-points">' + l.points.map(function (p) { return '<li>' + escapeHtml(loc(p)) + '</li>'; }).join('') + '</ul>';
    if (l.table) {
      h += '<div class="ac-sec-title">' + T('academy.table') + '</div>';
      h += '<div class="ac-table-wrap"><table class="ac-table"><thead><tr>' +
        l.table.head.map(function (c) { return '<th>' + escapeHtml(loc(c)) + '</th>'; }).join('') +
        '</tr></thead><tbody>' +
        l.table.rows.map(function (r) {
          return '<tr>' + r.map(function (c) { return '<td>' + escapeHtml(loc(c)) + '</td>'; }).join('') + '</tr>';
        }).join('') +
        '</tbody></table></div>';
    }
    if (l.diagram) h += diagramHtml(l.diagram, sun);
    h += '<div class="ac-practice"><b>' + T('academy.practice') + '</b><p>' + escapeHtml(loc(l.practice)) + '</p></div>';
    h += '<div class="ac-actions"><button class="btn btn-primary" type="button" data-ac-jump="' + l.id + '">' + T('academy.jump') + '</button>';
    h += '</div>';
    return h;
  }

  function renderAcademy() {
    if (!AC || !$('academyNav')) return;
    var rec = academyRec();
    if (!academyState.lessonId) academyState.lessonId = rec ? rec.lesson.id : AC.lessons[0].id;
    if (rec) {
      $('academyNowTitle').textContent = loc(rec.lesson.title);
      $('academyNowReason').textContent = loc(rec.reason);
      var nlt = $('nowLessonTitle');
      if (nlt) nlt.textContent = loc(rec.lesson.title);
    }
    var nav = $('academyNav');
    nav.innerHTML = AC.chapters.map(function (ch) {
      var ls = AC.lessons.filter(function (l) { return l.chapter === ch.id; });
      return '<div class="ac-chapter">' +
        '<div class="ac-ch-head"><b>' + escapeHtml(loc(ch)) + '</b><span>' + escapeHtml(loc(ch.sub)) + '</span></div>' +
        ls.map(function (l, i) {
          var idx = AC.lessons.indexOf(l) + 1;
          var isRec = rec && rec.lesson.id === l.id;
          return '<button class="ac-item' + (l.id === academyState.lessonId ? ' active' : '') + (isRec ? ' is-now' : '') + '" type="button" data-lesson="' + l.id + '">' +
            '<span class="ac-num mono">' + ('0' + idx).slice(-2) + '</span>' +
            '<span class="ac-name">' + escapeHtml(loc(l.title)) + '</span>' +
            '</button>';
        }).join('') + '</div>';
    }).join('');
    Array.prototype.forEach.call(nav.querySelectorAll('[data-lesson]'), function (btn) {
      btn.addEventListener('click', function () {
        academyState.lessonId = btn.getAttribute('data-lesson');
        academyState.userPicked = true;
        renderAcademy();
      });
    });
    var lesson = AC.byId(academyState.lessonId) || AC.lessons[0];
    var body = $('academyBody');
    body.innerHTML = lessonBodyHtml(lesson);
    bindAcademyBody(body);
    if (window.LSMap && window.LSMap.buildingStats) renderBldNote(window.LSMap.buildingStats());
  }

  /** Cheap refresh: the light moved, so the recommended lesson changed. */
  var lastAcRender = 0;
  function updateNowLesson() {
    var rec = academyRec();
    if (!rec) return;
    var nlt = $('nowLessonTitle');
    if (nlt) nlt.textContent = loc(rec.lesson.title);
    var at = $('academyNowTitle');
    if (at) at.textContent = loc(rec.lesson.title);
    var ar = $('academyNowReason');
    if (ar) ar.textContent = loc(rec.reason);
    Array.prototype.forEach.call(document.querySelectorAll('#academyNav .ac-item'), function (el) {
      el.classList.toggle('is-now', el.getAttribute('data-lesson') === rec.lesson.id);
    });
    // The open lesson and its live diagram follow the light, but not more than
    // once a second so a slider drag does not rebuild the section continuously.
    var changed = academyState.lastRecId && academyState.lastRecId !== rec.lesson.id;
    academyState.lastRecId = rec.lesson.id;
    if (!academyState.userPicked) academyState.lessonId = rec.lesson.id;
    var now = Date.now();
    if (changed || now - lastAcRender > 1100) {
      lastAcRender = now;
      renderAcademy();
    }
  }

  function bindAcademyBody(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-ac-jump]'), function (btn) {
      btn.addEventListener('click', function () {
        var l = AC.byId(btn.getAttribute('data-ac-jump'));
        jumpToLessonLight(l);
      });
    });
  }

  function jumpToLessonLight(l) {
    if (!l) return;
    var point = analysisPoint();
    var tz = point.tz || defaultTz();
    var t = S.jumpTargets(point.lat, point.lng, state.date, tz);
    var cur = acPhase().phase;
    var target = t.pm;
    if (l.phases.indexOf(cur) >= 0) {
      target = state.minutes;
    } else if (l.phases.indexOf('blue') >= 0 && l.phases.indexOf('golden') < 0) {
      target = t.blue;
    } else if (l.phases.indexOf('night') >= 0 && l.phases.indexOf('golden') < 0) {
      target = Math.min(1320, t.blue + 45);
    } else if (l.phases.indexOf('golden') >= 0 && l.phases.indexOf('blue') < 0) {
      target = t.pm;
    } else if (l.phases.indexOf('day') >= 0) {
      target = t.noon;
    }
    state.minutes = Math.max(300, Math.min(1320, Math.round(target)));
    state.lightMode = null;
    $('timeSlider').value = state.minutes;
    stopPlay();
    updateLightUI();
    syncUrl();
    closeLessonModal();
    var stage = document.getElementById('map-stage');
    if (stage) stage.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function openLessonModal(id) {
    if (!AC) return;
    var l = AC.byId(id) || AC.lessons[0];
    academyState.lessonId = l.id;
    var modal = $('academyModal');
    if (!modal) return;
    $('modalKicker').textContent = (state.lang === 'en' ? 'ACADEMY · ' : 'ACADEMY · ') + l.mins + T('academy.min');
    var body = $('modalBody');
    body.innerHTML = lessonBodyHtml(l);
    bindAcademyBody(body);
    modal.hidden = false;
    modal.classList.add('show');
    document.body.classList.add('modal-open');
  }

  function closeLessonModal() {
    var modal = $('academyModal');
    if (!modal || modal.hidden) return;
    modal.classList.remove('show');
    modal.hidden = true;
    document.body.classList.remove('modal-open');
  }

  /* ---------------- 7-day golden-hour calendar ---------------- */
  var calCache = { key: '', rendered: false, state: null, timer: null };

  function calPlaceName() {
    if (state.probe) return state.probe.name || (state.probe.lat.toFixed(2) + ', ' + state.probe.lng.toFixed(2));
    return spotName(currentSpot());
  }
  function calendarKey() {
    var p = analysisPoint();
    return [p.lat.toFixed(4), p.lng.toFixed(4), p.tz || defaultTz(), state.date, state.lang].join('|');
  }
  function scheduleCalendar() {
    if (!window.LSGolden7 || !$('calBody')) return;
    var key = calendarKey();
    if (calCache.rendered && key === calCache.key) return;
    clearTimeout(calCache.timer);
    calCache.timer = setTimeout(renderCalendar, 60);
  }
  function renderCalendar() {
    var G = window.LSGolden7;
    if (!G || !$('calBody')) return;
    var p = analysisPoint();
    var tz = p.tz || defaultTz();
    var key = calendarKey();
    var days = G.computeDays(p.lat, p.lng, tz, state.date, 7);
    var res = G.scoreDays(days, null);
    calCache.key = key; calCache.rendered = true;
    calCache.state = { days: days, scored: res.scored, bestIdx: res.bestIdx, weatherOn: false };
    $('calHead').innerHTML = G.headHtml(state.lang);
    $('calBody').innerHTML = G.rowsHtml(days, res.scored, state.lang, res.bestIdx);
    $('calPlace').textContent = calPlaceName();
    $('calRange').textContent = G.fmtRange(state.date, 7, state.lang) + ' · ' + tz;
    $('calNote').textContent = G.str(state.lang, 'noteLoading');
    G.fetchWeatherDays(p.lat, p.lng, tz, days).then(function (wxMap) {
      if (calCache.key !== key) return;
      var hit = days.some(function (d) { return wxMap[d.date]; });
      if (!hit) throw new Error('no weather for these dates');
      var r = G.scoreDays(days, wxMap);
      calCache.state.scored = r.scored; calCache.state.bestIdx = r.bestIdx; calCache.state.weatherOn = true;
      $('calBody').innerHTML = G.rowsHtml(days, r.scored, state.lang, r.bestIdx);
      $('calNote').textContent = G.str(state.lang, 'noteWeather');
    }).catch(function () {
      if (calCache.key !== key) return;
      $('calNote').textContent = G.str(state.lang, 'noteAstro');
    });
  }

  /* ---------------- night / moon ---------------- */
  var moonCache = { key: '', val: null };

  function moonTimesLocal(lat, lng, tz, dateStr) {
    var key = lat.toFixed(3) + ',' + lng.toFixed(3) + ',' + tz + ',' + dateStr;
    if (moonCache.key === key) return moonCache.val;
    var SC = window.SunCalc;
    var RAD = Math.PI / 180;
    var hc = 0.133 * RAD;
    var t0 = S.zonedToUtc(dateStr, 0, tz).getTime();
    var prevT = t0;
    var prevAlt = SC.getMoonPosition(new Date(t0), lat, lng).altitude - hc;
    var rise = null, set = null;
    for (var h = 1; h <= 24; h++) {
      var tm = t0 + h * 3600000;
      var alt = SC.getMoonPosition(new Date(tm), lat, lng).altitude - hc;
      if (rise == null && prevAlt <= 0 && alt > 0) rise = prevT + (tm - prevT) * (-prevAlt) / ((alt - prevAlt) || 1);
      if (set == null && prevAlt >= 0 && alt < 0) set = prevT + (tm - prevT) * prevAlt / ((prevAlt - alt) || 1);
      prevT = tm; prevAlt = alt;
    }
    function toMin(ms) { return ms == null ? null : S.minutesInTz(new Date(ms), tz); }
    var out = { rise: toMin(rise), set: toMin(set) };
    moonCache = { key: key, val: out };
    return out;
  }

  function moonPhaseKey(phase) {
    var x = ((phase % 1) + 1) % 1;
    var idx = Math.floor(x * 8 + 0.5) % 8;
    return ['new', 'waxCres', 'firstQ', 'waxGib', 'full', 'wanGib', 'lastQ', 'wanCres'][idx];
  }

  function moonGlyphSvg(f, phase) {
    var r = 16, cx = 20, cy = 20;
    f = Math.max(0, Math.min(1, f || 0));
    var out = '<svg viewBox="0 0 40 40" width="42" height="42" aria-hidden="true">' +
      '<circle cx="20" cy="20" r="' + r + '" fill="#151b2c" stroke="rgba(255,255,255,0.18)" stroke-width="1.2"/>';
    if (f > 0.995) {
      out += '<circle cx="20" cy="20" r="' + r + '" fill="#ffcf87"/>';
    } else if (f > 0.005) {
      var waxing = phase <= 0.5;
      var rx = Math.abs(2 * f - 1) * r;
      var limbSweep = waxing ? 1 : 0;
      var termSweep = (f >= 0.5) ? (waxing ? 1 : 0) : (waxing ? 0 : 1);
      var d = 'M' + cx + ' ' + (cy - r) +
        ' A ' + r + ' ' + r + ' 0 0 ' + limbSweep + ' ' + cx + ' ' + (cy + r) +
        ' A ' + rx.toFixed(2) + ' ' + r + ' 0 0 ' + termSweep + ' ' + cx + ' ' + (cy - r) + ' Z';
      out += '<path d="' + d + '" fill="#ffcf87"/>';
    }
    out += '</svg>';
    return out;
  }

  function nextMoonPhases(lat, lng, tz, dateStr) {
    var SC = window.SunCalc;
    var full = null, fresh = null;
    for (var i = 0; i <= 45; i++) {
      var ds = S.addDays(dateStr, i);
      var mi = SC.getMoonIllumination(S.zonedToUtc(ds, 720, tz));
      var df = Math.abs(mi.phase - 0.5);
      if (!full || df < full.d) full = { d: df, date: ds };
      var dn = Math.min(mi.phase, 1 - mi.phase);
      if (!fresh || dn < fresh.d) fresh = { d: dn, date: ds };
    }
    return { full: full.date, fresh: fresh.date };
  }

  function fmtMoonDate(ds, tz) {
    var inst = S.zonedToUtc(ds, 720, tz);
    try {
      return new Intl.DateTimeFormat(state.lang === 'en' ? 'en-GB' : 'ko-KR', { timeZone: tz, month: 'short', day: 'numeric' }).format(inst);
    } catch (e) { return ds.slice(5); }
  }

  function darkWindowFor(p, tz, dateStr) {
    var w = S.windows(p.lat, p.lng, dateStr, tz);
    if (w.polar) return { none: true };
    var night = w.times.night;
    var tw = S.windows(p.lat, p.lng, S.addDays(dateStr, 1), tz);
    var morning = tw.polar ? null : tw.times.nightEnd;
    if (night == null || morning == null) return { none: true };
    var dur = (1440 - night) + morning;
    if (!(dur > 0) || dur > 1440) return { none: true };
    return { none: false, start: night, end: morning, dur: dur };
  }

  function updateNightUI() {
    if (!$('nightBox') || !window.SunCalc) return;
    var p = analysisPoint();
    var tz = p.tz || defaultTz();
    var SC = window.SunCalc;
    var inst = S.zonedToUtc(state.date, state.minutes, tz);
    var mp = SC.getMoonPosition(inst, p.lat, p.lng);
    var mi = SC.getMoonIllumination(inst);
    var alt = mp.altitude * 180 / Math.PI;
    var az = ((mp.azimuth * 180 / Math.PI) + 180 + 360) % 360;
    var glyph = $('moonGlyph');
    if (glyph) glyph.innerHTML = moonGlyphSvg(mi.fraction, mi.phase);
    $('moonPhaseName').textContent = T('night.phase.' + moonPhaseKey(mi.phase));
    $('moonIllum').textContent = T('night.illum').replace('{p}', Math.round(mi.fraction * 100));
    $('moonAlt').textContent = (alt >= 0 ? '+' : '') + alt.toFixed(1) + '°';
    $('moonAz').textContent = Math.round(az) + '°\u00A0' + S.compassLabel(az, state.lang);
    var mt = moonTimesLocal(p.lat, p.lng, tz, state.date);
    $('moonRise').textContent = mt.rise == null ? '—' : S.fmtClock(mt.rise);
    $('moonSet').textContent = mt.set == null ? '—' : S.fmtClock(mt.set);

    var dw = darkWindowFor(p, tz, state.date);
    var verdict = $('nightVerdict');
    if (dw.none) {
      $('nightDark').textContent = T('night.noDark');
      verdict.textContent = T('night.vPolar');
      verdict.className = 'night-verdict poor';
    } else {
      $('nightDark').textContent = S.fmtClock(dw.start) + ' – ' + S.fmtClock(dw.end) + ' (' + fmtDur(dw.dur) + ')';
      var up = 0;
      for (var i = 1; i <= 3; i++) {
        var m = dw.start + dw.dur * (i / 4);
        var mInst = S.zonedToUtc(state.date, m, tz);
        var malt = SC.getMoonPosition(mInst, p.lat, p.lng).altitude * 180 / Math.PI;
        if (malt > 0) up++;
      }
      var brightness = (up / 3) * mi.fraction;
      var lvl = 'good', key = 'night.vGood';
      if (dw.dur < 90 || brightness >= 0.6) { lvl = 'poor'; key = 'night.vPoor'; }
      else if (brightness >= 0.25 || dw.dur < 180) { lvl = 'fair'; key = 'night.vFair'; }
      verdict.textContent = T(key);
      verdict.className = 'night-verdict ' + lvl;
    }
    var np = nextMoonPhases(p.lat, p.lng, tz, state.date);
    $('nightNextMoon').textContent = fmtMoonDate(np.full, tz) + ' · ' + fmtMoonDate(np.fresh, tz);
    var link = $('lightPollutionLink');
    if (link) link.href = 'https://www.lightpollutionmap.info/#zoom=9.00&lat=' + p.lat.toFixed(4) + '&lon=' + p.lng.toFixed(4);
  }

  /* ---------------- boot ---------------- */
  function parseUrl() {
    var q = new URLSearchParams(location.search);
    if (q.get('lang') === 'en') state.lang = 'en';
    if (q.get('saved') === '1') state.city = 'saved';
    else if (q.get('city') && cityById(q.get('city'))) state.city = q.get('city');
    if (q.get('spot') && spotById(q.get('spot'))) state.spotId = q.get('spot');
    if (state.city !== 'all' && state.city !== 'saved') {
      var first = D.spots.filter(function (s) { return s.city === state.city; })[0];
      if (first && !q.get('spot')) state.spotId = first.id;
    }
    var linkFixed = false;
    // ?lat=&lng=&tz=&name= — a place outside the curated spots (opened from a golden-hour city page)
    if (q.get('lat') != null && q.get('lng') != null) {
      var latN = parseFloat(q.get('lat')), lngN = parseFloat(q.get('lng'));
      if (isFinite(latN) && isFinite(lngN) && Math.abs(latN) <= 90 && Math.abs(lngN) <= 180) {
        var ptz = q.get('tz') || defaultTz();
        if (!validTz(ptz)) { ptz = defaultTz(); linkFixed = true; }
        state.probe = { lat: latN, lng: lngN, tz: ptz, name: String(q.get('name') || '').slice(0, 80), deep: true };
        state.city = 'all';
        state.spotId = D.spots[0].id;
      } else {
        linkFixed = true;
      }
    }
    var s = spotById(state.spotId);
    // A link can name a city filter and a spot from another city (?city=seoul&spot=towerbridge).
    // Let the spot win so the list and the light panel show the same place.
    if (s && !s.user && state.city !== 'all' && state.city !== 'saved' && s.city && s.city !== state.city) {
      state.city = s.city;
      linkFixed = true;
    }
    if (q.get('date') && realIsoDate(q.get('date'))) {
      state.date = q.get('date');
      state.dateMode = 'fixed';
    } else {
      if (q.get('date')) linkFixed = true; // not a real day (2026-02-31, 2026-13-40): use the spot's today
      if (state.probe && state.probe.deep) {
        var tdp = S.todayInTz(state.probe.tz);
        if (tdp) state.date = tdp;
      } else if (s && s.tz) {
        // "today" is the spot's own calendar day, not the visitor's
        var td = S.todayInTz(s.tz);
        if (td) state.date = td;
      }
    }
    if (q.get('t')) {
      var m = q.get('t').match(/^(\d{1,2}):(\d{2})$/);
      if (m) {
        state.minutes = Math.max(300, Math.min(1320, Number(m[1]) * 60 + Number(m[2])));
        state.lightMode = null;
      }
    }
    if (state.lightMode) {
      // default to the place's own evening golden hour
      var pp = analysisPoint();
      var t = S.jumpTargets(pp.lat, pp.lng, state.date, pp.tz || 'Asia/Seoul');
      state.minutes = Math.max(300, Math.min(1320, t.pm));
    }
    if (linkFixed) syncUrl(); // keep the address bar equal to the state we actually opened
  }

  function init() {
    parseUrl();
    state.pro = localStorage.getItem('ls.pro') === '1';
    $('proToggle').classList.toggle('active', state.pro);
    bind();
    applyLang();
    bootMap();
    // keep the hero honest about today's date
    $('datePicker').value = state.date;
    $('timeSlider').value = state.minutes;
    if (state.night) {
      if ($('nightBox')) $('nightBox').hidden = false;
      if ($('nightToggle')) {
        $('nightToggle').classList.add('active');
        $('nightToggle').setAttribute('aria-checked', 'true');
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
