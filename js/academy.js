/*!
 * LumenSpot Academy — practical light & camera lessons.
 * Structured like a course (chapters → lessons), each lesson carried by the
 * live sun maths so the theory is shown on the map instead of described.
 * Every string is { ko, en } so the app's language toggle covers the academy.
 */
(function (global) {
  'use strict';

  var CH = [
    { id: 'light', ko: '빛의 기초', en: 'Light fundamentals', sub: { ko: '색온도·태양 고도·시간 창', en: 'Colour temperature, altitude, windows' } },
    { id: 'direction', ko: '광선의 방향', en: 'Direction of light', sub: { ko: '순광·측광·역광·그림자', en: 'Front, side, back, shadow' } },
    { id: 'settings', ko: '카메라 세팅', en: 'Camera settings', sub: { ko: '노출·삼각관계·필터', en: 'Exposure, triangle, filters' } },
    { id: 'field', ko: '실전', en: 'In the field', sub: { ko: '출사 3분 체크리스트', en: 'The three-minute check' } }
  ];

  function row() { return Array.prototype.slice.call(arguments); }
  function L(ko, en) { return { ko: ko, en: en }; }

  var LESSONS = [
    /* ---------------- chapter 1: light ---------------- */
    {
      id: 'color-temperature', chapter: 'light', mins: 4, level: L('기초', 'Basics'),
      title: L('색온도: 1,900K에서 10,000K까지', 'Colour temperature: 1,900K to 10,000K'),
      kicker: L('골든아워의 주황은 사고가 아니라 태양 고도의 결과입니다.', 'The amber of golden hour is not a filter — it is geometry.'),
      goal: L('지금 이 순간의 켈빈 값을 읽고, 카메라 화이트밸런스를 "의도적으로" 고정할 수 있다.',
        'Read the kelvin number for the moment you are standing in, and lock white balance on purpose.'),
      points: [
        L('태양이 지평선에 가까울수록 빛이 대기를 비스듬히 길게 지나갑니다. 짧은 파장(파랑)은 산란으로 빠지고 긴 파장(주황·빨강)만 남습니다. 지평선 0°에서 약 2,000K, 10°에서 약 3,000K, 정오에는 약 5,500K입니다.',
          'Near the horizon, sunlight crosses far more atmosphere. Short wavelengths scatter away and the long ones survive: about 2,000K at 0°, 3,000K at 10°, and 5,500K at noon.'),
        L('지도 우측의 색온도 값이 바로 그 순간의 태양색입니다. 카메라 WB를 Daylight(5,500K)로 고정하면 골든아워의 주황이 그대로 남습니다. Auto는 그 주황을 "오류"로 보고 지워버립니다.',
          'The colour-temperature readout on the light panel is that moment in kelvin. Lock the camera at Daylight (5,500K) and the amber survives. Auto white balance reads the amber as a mistake and removes it.'),
        L('반대로 블루아워(7,000~10,000K)에서 WB를 4,000K로 낮추면 파랑이 더 짙어집니다. 틀린 설정이 아니라 강조하는 설정입니다.',
          'In blue hour (7,000–10,000K), pulling WB down to about 4,000K deepens the blue. Not wrong — deliberate.'),
        L('RAW면 나중에 되돌릴 수 있고, JPEG이면 지금 고정해야 합니다. 현장에서 30초를 아끼려고 RAW+JPEG로 찍는 것이 가장 실용적입니다.',
          'RAW can be undone later; JPEG has to be right now. Shooting RAW+JPEG is the practical compromise.')
      ],
      table: {
        head: [L('상황', 'Situation'), L('태양 고도', 'Sun altitude'), L('색온도', 'Colour temp'), L('권장 WB', 'Set WB to')],
        rows: [
          row(L('골든아워 초반', 'Early golden hour'), L('-1° ~ +3°', '-1° to +3°'), L('2,000~2,800K', '2,000–2,800K'), L('5,500K (Daylight)', '5,500K (Daylight)')),
          row(L('골든아워 후반', 'Late golden hour'), L('+3° ~ +8°', '+3° to +8°'), L('2,800~3,600K', '2,800–3,600K'), L('5,500K', '5,500K')),
          row(L('한낮', 'Midday'), L('40° 이상', 'above 40°'), L('5,500~5,800K', '5,500–5,800K'), L('5,500K', '5,500K')),
          row(L('블루아워', 'Blue hour'), L('-6° ~ -1°', '-6° to -1°'), L('7,000~10,000K', '7,000–10,000K'), L('4,000~5,500K', '4,000–5,500K')),
          row(L('야간 도시', 'City at night'), L('지평선 아래', 'below horizon'), L('2,700~3,200K', '2,700–3,200K'), L('3,200~3,800K', '3,200–3,800K'))
        ]
      },
      practice: L('오늘 저녁 골든아워에 같은 장면을 Auto와 Daylight로 한 장씩 찍어 나란히 비교하세요. 차이가 곧 색온도의 힘입니다.',
        'This evening, shoot the same frame once on Auto and once on Daylight. The gap between them is what colour temperature does.'),
      diagram: 'kelvin',
      phases: ['golden']
    },
    {
      id: 'sun-altitude', chapter: 'light', mins: 5, level: L('기초', 'Basics'),
      title: L('태양 고도 10도가 바꾸는 것', 'What ten degrees of sun altitude changes'),
      kicker: L('빛의 색보다 먼저 봐야 할 숫자는 고도입니다.', 'Before colour, read the altitude number.'),
      goal: L('고도 구간별로 빛이 어떻게 다르게 보이는지 알고, 그 구간에 맞는 사진을 고를 수 있다.',
        'Know how the light behaves in each altitude band, and pick the picture that band is good at.'),
      points: [
        L('0°~10° — 빛이 대기를 가장 길게 지납니다. 그림자는 피사체 키의 5.7배에서 무한대로 늘어나고, 지면의 요철과 건물이 만드는 그늘이 화면을 나눕니다. 실루엣과 긴 그림자 사진의 시간입니다.',
          '0–10° — the longest atmospheric path. Shadows stretch from 5.7× the subject height to infinity, and every kerb and wall throws a shade. Time for silhouettes and long shadows.'),
        L('10°~30° — 입체와 질감의 황금 구간. 그림자가 1.7~5.7배로 충분히 길어 형태를 설명하면서도, 색은 아직 따뜻합니다.',
          '10–30° — the sweet band for form and texture. Shadows run 1.7–5.7× the height, long enough to explain shape, with the colour still warm.'),
        L('30°~60° — 대비가 강하고 색이 중립입니다. 건축 파사드처럼 정면의 디테일을 살릴 때 좋고, 인물에게는 눈 밑 그늘이 생깁니다.',
          '30–60° — strong contrast, neutral colour. Good for a facade shot straight on; unkind to faces, where eye sockets go dark.'),
        L('60° 이상 — 탑라이트. 지면은 밝고 수직면은 어두워지며, 숲이나 골목에서는 얼룩진 빛이 됩니다. 이때는 그늘로 들어가 반사광으로 찍는 편이 낫습니다.',
          'Above 60° — top light. Ground is bright, walls fall dark, and woodland turns dappled. Better to step into shade and shoot on reflected light.')
      ],
      practice: L('같은 피사체를 고도 5°·25°·55° 세 번에 찍고 그림자 길이를 비교하세요. 앱의 그림자 수치와 눈으로 본 길이가 맞는지 확인하면 감이 생깁니다.',
        'Shoot one subject at 5°, 25° and 55°. Compare the shadow lengths against the number the app prints — that is how the intuition forms.'),
      diagram: 'altitude',
      phases: ['day']
    },
    {
      id: 'three-hours', chapter: 'light', mins: 4, level: L('기초', 'Basics'),
      title: L('골든·매직·블루아워 시간 창 읽기', 'Reading the golden, magic and blue windows'),
      kicker: L('"골든아워"는 한 시간이 아닙니다. 위도와 계절이 길이를 정합니다.',
        '"Golden hour" is not an hour. Latitude and season decide its length.'),
      goal: L('앱이 계산한 시간 창을 읽고, 도착 시각과 촬영 순서를 정할 수 있다.',
        'Read the windows the app computes and turn them into an arrival time and a shooting order.'),
      points: [
        L('이 앱은 태양 고도 +6°에서 지평선(일몰, 약 -0.8°)까지를 골든아워로, 해가 진 뒤 -6°까지를 블루아워로 계산합니다. 서울 12월 골든아워는 40분 안팎, 6월은 37분 안팎입니다. 태양이 지평선에 비스듬히 내려앉는 고위도일수록 길어지고, 적도처럼 수직으로 지는 곳은 짧습니다.',
          'This app computes the golden hour from +6° down to the horizon (sunset is about -0.8°) and blue hour from sunset down to -6°. In Seoul the golden window runs about 40 minutes in December and 37 in June; it lengthens at high latitudes, where the sun sets at a slant, and shortens near the equator, where it drops straight down.'),
        L('매직아워는 그 안팎에서 태양이 +2°~-2°에 있는 10~20분입니다. 색이 가장 강하고 그림자가 가장 긴 구간이라, 한 장만 찍는다면 여기입니다.',
          'The magic hour is the 10–20 minutes around sunset when the sun sits between +2° and -2°. The strongest colour and the longest shadows — if you take one frame, take it here.'),
        L('블루아워는 일몰(약 -0.8°)부터 -6°까지, 약 30분입니다. 하늘의 파랑과 도시 조명의 밝기가 균형을 이루는 순간이 가장 좋습니다. 해가 진 직후 5~10분이 보통 최고점입니다.',
          'Blue hour runs from sunset (about -0.8°) down to -6°, roughly 30 minutes, and the balance point is when sky blue matches the city lights — usually 5–10 minutes after sunset.'),
        L('촬영은 항상 "창이 열리기 20분 전 도착"이 정답입니다. 지도의 점프 버튼(아침 골든·정오·저녁 골든·블루아워)은 그 출사지의 실제 시각으로 이동합니다.',
          'Always arrive 20 minutes before the window opens. The jump buttons on the map (morning golden, noon, evening golden, blue hour) move to that spot’s real local time.'),
        L('일출·일몰의 방위각은 계절에 따라 크게 달라집니다. 같은 장소라도 12월과 6월의 해는 다른 골목으로 들어옵니다. 날짜를 바꿔 태양 궤적을 확인하세요.',
          'Sunrise and sunset bearings swing with the seasons. The same street gets its light through a different gap in December and June — change the date and watch the sun path arc.')
      ],
      practice: L('내일 아침 창의 시작과 끝을 지도에서 확인하고, 20분 전 도착 시각을 캘린더에 적으세요.',
        'Check tomorrow morning’s window start and end on the map, then put a "arrive 20 minutes early" time in your calendar.'),
      phases: ['golden', 'blue']
    },

    /* ---------------- chapter 2: direction ---------------- */
    {
      id: 'front-light', chapter: 'direction', mins: 3, level: L('기초', 'Basics'),
      title: L('순광: 색은 진하고 입체는 평평하다', 'Front light: rich colour, flat form'),
      kicker: L('태양이 등 뒤에 있으면 실패는 없지만 감동도 적습니다.', 'Sun at your back: nothing goes wrong, little goes deep.'),
      goal: L('순광의 장단점을 알고, 평면적인 빛을 패턴과 색으로 보완할 수 있다.',
        'Know what front light gives and takes, and make up for the flatness with pattern and colour.'),
      points: [
        L('태양이 카메라 뒤에 있으면 피사체 정면이 고르게 밝습니다. 색 재현이 정확하고 노출 실패가 적어 기록 사진에 강합니다.',
          'With the sun behind you the subject is evenly lit: accurate colour, forgiving exposure, excellent for record shots.'),
        L('대신 그림자가 피사체 뒤로 숨고, 하이라이트와 섀도 경계가 사라져 입체감이 줄어듭니다. "밝지만 심심한" 사진이 됩니다.',
          'But shadows hide behind the subject and the light-to-shade edge flattens. Bright, and a little dull.'),
        L('보완법은 두 가지입니다. ① 그림자를 만드는 피사체(난간, 나뭇가지, 창살)를 프레임에 넣어 패턴을 만든다. ② 태양 고도가 낮을 때 순광을 쓰면 색이 진해지므로 색 자체를 주제로 삼는다.',
          'Two fixes: put a shadow-caster (railing, branch, lattice) into the frame for pattern, or use front light only when the sun is low so colour itself becomes the subject.'),
        L('낮 12시의 순광은 가장 나쁜 조합입니다. 강한 대비에 색은 중립이고 그림자도 짧습니다. 이 시간에는 그늘로 들어가세요.',
          'Midday front light is the worst pairing: harsh contrast, neutral colour, short shadows. At that hour, step into shade.')
      ],
      practice: L('순광으로 한 장 찍고, 옆으로 세 걸음 이동해 측광으로 한 장. 같은 피사체의 인상이 어떻게 바뀌는지 비교하세요.',
        'One frame in front light, three steps sideways for one in side light. Compare how the same subject reads.'),
      phases: ['day']
    },
    {
      id: 'side-light', chapter: 'direction', mins: 4, level: L('중급', 'Intermediate'),
      title: L('측광 30~45도: 질감과 형태의 빛', 'Side light at 30–45°: texture and form'),
      kicker: L('사진이 갑자기 "3D"로 보이는 각도입니다.', 'The angle where a photograph starts to look three-dimensional.'),
      goal: L('태양 방위각에 맞춰 내 위치와 피사체 방향을 잡을 수 있다.',
        'Position yourself and the subject against the sun’s bearing.'),
      points: [
        L('태양이 피사체의 옆 30~45°에 있으면 밝은 면과 어두운 면이 함께 보입니다. 이 경계가 형태를 설명하고, 표면의 요철이 그림자로 드러납니다.',
          'At 30–45° off the subject’s side, both the lit and the shaded face are visible. That edge explains the form, and surface relief shows up as micro-shadow.'),
        L('건축에서는 이것이 가장 좋은 빛입니다. 창문의 깊이, 벽돌의 결, 처마의 그림자가 살아납니다.',
          'For architecture it is the best light there is: window depth, brick texture and the shadow under an eave all survive.'),
        L('인물에서는 얼굴 한쪽이 어두워집니다. 반사판, 흰 벽, 또는 밝은 바닥으로 어두운 쪽을 1~1.5스톱만 채우면 자연스럽습니다.',
          'On a face, one side goes dark. Bounce 1–1.5 stops back with a reflector, a white wall or a pale pavement and it reads natural.'),
        L('지도에서 태양 방위각을 확인하고, 그 방향에 수직으로 서면 자동으로 측광이 됩니다. 방위각 90° 차이를 45°로 줄이면 더 부드러워집니다.',
          'Read the sun bearing on the map and stand perpendicular to it: that is side light. Halving the angle to 45° softens it.')
      ],
      practice: L('지도에서 태양 방위를 보고 건물 모서리를 기준으로 45° 위치를 찾아 촬영하세요. 같은 건물을 정면(순광)과 비교하면 차이가 분명합니다.',
        'Use the map bearing to find the 45° spot off a building corner, then compare it with the straight-on (front-lit) frame of the same wall.'),
      phases: ['golden', 'day']
    },
    {
      id: 'back-light', chapter: 'direction', mins: 4, level: L('중급', 'Intermediate'),
      title: L('역광과 실루엣: 하이라이트를 지켜라', 'Backlight and silhouette: protect the highlights'),
      kicker: L('실루엣은 노출 실수가 아니라 노출 선택입니다.', 'A silhouette is a chosen exposure, not a missed one.'),
      goal: L('역광에서 노출을 스스로 결정하고, 실루엣과 디테일 중 무엇을 남길지 고를 수 있다.',
        'Decide the exposure yourself in backlight, and choose between silhouette and detail.'),
      points: [
        L('태양이 피사체 뒤에 있으면 배경이 피사체보다 3~5스톱 밝습니다. 카메라 평균 측광은 이 차이를 반으로 나눠 양쪽을 다 망칩니다.',
          'With the sun behind the subject the background is 3–5 stops brighter. Average metering splits the difference and ruins both ends.'),
        L('실루엣을 원하면 배경(하늘) 기준으로 노출하고 -0.7~-1.3EV를 더 내립니다. 피사체는 검게, 윤곽은 선명하게 남습니다.',
          'For a silhouette, meter for the sky and go a further -0.7 to -1.3EV. The subject goes black and the outline stays razor sharp.'),
        L('디테일을 살리려면 하이라이트가 히스토그램 오른쪽 끝에 닿되 넘지 않게 찍고, 후보정에서 그림자를 올립니다. RAW 필수입니다.',
          'To keep detail, put the highlights at the right edge of the histogram without clipping, then lift the shadows later. That needs RAW.'),
        L('린 라이트(머리카락·어깨 테두리의 빛)는 골든아워 역광의 최대 장점입니다. 태양을 피사체 뒤 15~30cm 옆으로 두면 테두리가 가장 밝게 산다.',
          'Rim light — the bright edge on hair or shoulder — is the real prize of golden-hour backlight. Nudge the sun 15–30 cm to the side of the subject and the rim lights up.'),
        L('플레어는 조리개를 조이거나 태양을 프레임 밖으로 살짝 밀어 조절합니다. 후드를 쓰고, 보호 필터는 역광에서 고스트를 늘립니다.',
          'Control flare by stopping down or nudging the sun just outside the frame. Use a hood, and remember a protective filter adds ghosting in backlight.')
      ],
      practice: L('골든아워에 태양을 등지고 서서, 배경 노출과 피사체 노출로 각각 한 장씩. 히스토그램을 보며 차이를 확인하세요.',
        'At golden hour, face away from the sun and take one frame metered on the sky, one metered on the subject. Watch the histogram shift.'),
      phases: ['golden', 'blue']
    },
    {
      id: 'building-shadow', chapter: 'direction', mins: 6, level: L('중급', 'Intermediate'),
      title: L('건물 그림자로 촬영 시각 계산하기', 'Timing a shot with building shadows'),
      kicker: L('그림자 길이 = 건물 높이 ÷ tan(태양 고도). 지도에서 바로 보입니다.',
        'Shadow length = building height ÷ tan(sun altitude). The map shows it directly.'),
      goal: L('건물 높이와 태양 고도로 그늘의 위치와 길이를 계산해, 빛과 그늘을 설계해서 찍을 수 있다.',
        'Use building height and sun altitude to place the shade, and design light and shadow before you shoot.'),
      points: [
        L('기본 공식은 하나입니다. 그림자 길이 L = h ÷ tan(α). 고도 45°면 높이와 같고, 30°면 1.73배, 15°면 3.73배, 5°면 11.4배입니다.',
          'One formula does the work: L = h ÷ tan(α). At 45° the shadow equals the height; at 30° it is 1.73×, at 15° 3.73×, at 5° 11.4×.'),
        L('방향은 태양 방위각의 정반대입니다. 태양이 240°(남서)에 있으면 그림자는 60°(북동)로 뻗습니다. 지도의 건물 그림자 레이어가 이걸 그대로 그립니다.',
          'The direction is the exact opposite of the sun’s bearing: sun at 240° (south-west) casts towards 60° (north-east). The building-shadow layer draws it exactly so.'),
        L('골목 폭 W가 그늘지려면 태양 고도가 atan(h/W)보다 낮아야 합니다. 폭 12m 골목, 높이 24m 건물이면 atan(2) ≈ 63°보다 낮을 때부터 그늘이 생깁니다.',
          'A street of width W stays in shade while the sun is below atan(h/W). For a 12 m alley beside a 24 m building, that is everything under about 63°.'),
        L('역으로, 밝은 빛이 필요한 시간대를 계산할 수도 있습니다. 정오 무렵 고도가 높으면 좁은 골목도 빛이 들어오고, 오후 3시가 넘으면 다시 그늘이 됩니다.',
          'Run it backwards to find your light window: a narrow alley catches sun near noon when the altitude is high, and drops back into shade mid-afternoon.'),
        L('이 앱의 그림자는 건물 발자국과 실제 높이(벡터 타일의 height/render_height)를 써서 만들고, 겹치는 부분은 하나로 합쳐 그립니다. 지형과 나무는 반영하지 않습니다.',
          'These shadows are built from each building’s real footprint and height from the vector tiles, unioned so overlapping shade does not double-darken. Terrain and trees are not included.')
      ],
      practice: L('건물 그림자 레이어를 켜고 지금 가장 긴 그림자를 찾으세요. 그 그림자 끝에 서서 찍으면 오늘의 "빛과 그늘 경계" 사진이 됩니다.',
        'Turn on the building-shadow layer and find today’s longest shadow. Stand at its tip: that is the light-and-shade edge picture of the day.'),
      diagram: 'shadow',
      phases: ['golden', 'day']
    },

    /* ---------------- chapter 3: settings ---------------- */
    {
      id: 'exposure', chapter: 'settings', mins: 4, level: L('기초', 'Basics'),
      title: L('노출과 히스토그램', 'Exposure and the histogram'),
      kicker: L('화면이 아니라 히스토그램을 보고 찍습니다.', 'Expose by the histogram, not by the screen.'),
      goal: L('히스토그램으로 하이라이트를 지키면서 노출을 결정할 수 있다.',
        'Set exposure from the histogram while keeping the highlights intact.'),
      points: [
        L('히스토그램 오른쪽 끝에 데이터가 닿되 넘치지 않게 찍는 것이 기본입니다(ETTR). 하이라이트가 한 번 날아가면 RAW에서도 복구되지 않습니다.',
          'Keep the data touching, but not crossing, the right edge — expose to the right. Once a highlight clips, even RAW will not bring it back.'),
        L('골든아워 역광은 -0.7~-1.7EV가 출발점입니다. 화면에서 하늘이 하얗게 보이면 이미 늦었습니다.',
          'Backlit golden hour usually wants -0.7 to -1.7EV. If the sky looks white on the screen, it is already gone.'),
        L('확실하지 않으면 ±1EV 브라케팅 3장이 가장 빠릅니다. 삼각대가 있으면 5장까지 찍어두면 후보정에서 고르기 좋습니다.',
          'When unsure, bracket three frames at ±1EV. On a tripod, five gives you more to choose from later.'),
        L('스팟 측광은 하늘의 밝은 부분에, 평균 측광은 전체가 고를 때 씁니다. 측광 모드를 바꾸는 것만으로 결과가 달라집니다.',
          'Spot-meter the bright part of the sky; use average metering when the frame is even. Changing the metering mode alone changes the result.')
      ],
      practice: L('같은 장면을 +1·0·-1EV로 찍고 히스토그램을 비교하세요. 세 장 중 어느 것이 하늘을 살렸는지 보입니다.',
        'Shoot +1, 0 and -1EV of one scene and compare the histograms. You will see which one kept the sky.'),
      phases: ['day', 'golden']
    },
    {
      id: 'exposure-triangle', chapter: 'settings', mins: 5, level: L('기초', 'Basics'),
      title: L('조리개·셔터·ISO 삼각관계', 'Aperture, shutter, ISO'),
      kicker: L('셋 중 하나를 정하면 나머지 둘의 답이 좁혀집니다.', 'Fix one and the other two narrow themselves.'),
      goal: L('상황별로 무엇을 먼저 고정할지 판단하고 세팅을 정할 수 있다.',
        'Decide which value to fix first, and set the rest from there.'),
      points: [
        L('조리개는 심도, 셔터는 움직임, ISO는 노이즈를 결정합니다. 풍경은 f/8~f/11에서 시작하고, 인물은 f/1.8~f/2.8로 배경을 지웁니다.',
          'Aperture sets depth of field, shutter sets motion, ISO sets noise. Landscapes start at f/8–f/11; portraits open to f/1.8–f/2.8 to erase the background.'),
        L('손으로 들고 찍을 때 셔터 하한은 1/초점거리입니다. 50mm면 1/50s, 200mm면 1/200s. 사람이 걸으면 1/250s 이상이 안전합니다.',
          'Handheld, the shutter floor is 1/focal length: 1/50s at 50mm, 1/200s at 200mm. Anyone walking needs 1/250s or faster.'),
        L('ISO는 베이스(100~200)가 가장 깨끗합니다. 삼각대가 있으면 ISO 100으로 내리고 셔터를 늘리세요. 삼각대가 없으면 ISO를 올리는 쪽이 흔들린 사진보다 낫습니다.',
          'Base ISO (100–200) is cleanest. On a tripod, drop to ISO 100 and lengthen the shutter. Without one, raising ISO beats a blurred frame.'),
        L('별 사진은 500룰: 500 ÷ 초점거리 = 최대 노출 시간. 24mm면 약 20초입니다.',
          'For stars, the 500 rule: 500 ÷ focal length gives the longest exposure. About 20 seconds at 24mm.')
      ],
      table: {
        head: [L('상황', 'Situation'), L('조리개', 'Aperture'), L('셔터', 'Shutter'), L('ISO', 'ISO')],
        rows: [
          row(L('궁궐·사찰 건축', 'Palace / temple'), 'f/8', L('1/250s', '1/250s'), '160'),
          row(L('도심 골든아워 스냅', 'City golden hour'), 'f/4', L('1/500s', '1/500s'), '200'),
          row(L('바다·노을', 'Sea / sunset'), 'f/11', L('1/125s', '1/125s'), '100'),
          row(L('블루아워 스카이라인', 'Blue-hour skyline'), 'f/8', L('2~8s', '2–8s'), '100'),
          row(L('실루엣', 'Silhouette'), 'f/8', L('1/1000s', '1/1000s'), '100'),
          row(L('야경 핸드헬드', 'Night, handheld'), 'f/1.8', L('1/30s', '1/30s'), '3200'),
          row(L('별', 'Stars'), 'f/2.8', L('15~20s', '15–20s'), '3200'),
          row(L('폭포·물 흐림', 'Silky water'), 'f/11', L('1/4~2s', '1/4–2s'), '100')
        ]
      },
      practice: L('한 장소에서 조리개만 f/2.8·f/5.6·f/11로 바꿔 3장. 심도가 어떻게 달라지는지 확인하세요.',
        'One place, three frames at f/2.8, f/5.6 and f/11. Watch the depth of field move.'),
      phases: ['day', 'golden', 'blue', 'night']
    },
    {
      id: 'filters', chapter: 'settings', mins: 4, level: L('중급', 'Intermediate'),
      title: L('CPL·ND 필터와 삼각대', 'CPL, ND and the tripod'),
      kicker: L('필터는 빛을 바꾸는 유일한 물리 장치입니다.', 'A filter is the only thing that changes the light physically.'),
      goal: L('CPL과 ND를 언제 얼마나 쓸지 정하고, 장노출을 안정적으로 찍을 수 있다.',
        'Decide when and how much CPL and ND to use, and shoot long exposures reliably.'),
      points: [
        L('CPL은 태양과 90°일 때 가장 강합니다. 하늘의 파랑과 표면 반사를 동시에 살리며, 초광각에서는 하늘 얼룩이 생기므로 24mm 이하에서는 절반만 돌립니다.',
          'A polariser is strongest at 90° to the sun. It deepens sky and kills surface reflection at once; on ultra-wides it patches the sky, so turn it only halfway below 24mm.'),
        L('ND8(3스톱)은 낮의 물 흐림, ND1000(10스톱)은 한낮 30초 장노출에 씁니다. 노출 시간은 2^스톱 배로 늘어납니다.',
          'ND8 (3 stops) for silky water by day; ND1000 (10 stops) for 30-second exposures at noon. Exposure simply doubles per stop.'),
        L('장노출은 삼각대 + 2초 타이머 + 손떨림 보정 OFF가 정답입니다. 삼각대 위에서 손떨림 보정을 켜면 오히려 흔들립니다.',
          'Long exposure wants a tripod, the 2-second timer, and stabilisation OFF. On a tripod, stabilisation can add blur.'),
        L('블루아워는 밝기가 급하게 떨어집니다. 5분마다 한 스톱씩 어두워지므로, 노출을 고정하지 말고 매 컷 확인하며 올리세요.',
          'Blue hour falls fast — about a stop every five minutes. Do not lock the exposure; check and raise it frame by frame.')
      ],
      practice: L('블루아워에 삼각대를 세우고 8초 노출로 5장. 조명이 켜지는 순간과 하늘 밝기가 맞는 컷을 찾으세요.',
        'In blue hour, tripod down, five frames at 8 seconds. Find the one where the lights and the sky match.'),
      phases: ['blue', 'night']
    },
    {
      id: 'presets', chapter: 'settings', mins: 5, level: L('중급', 'Intermediate'),
      title: L('출사지 유형별 추천 세팅', 'Presets by spot type'),
      kicker: L('출사지의 성격이 세팅을 정합니다.', 'The kind of place decides the settings.'),
      goal: L('내가 갈 출사지 유형을 보고 시작 세팅을 바로 고를 수 있다.',
        'Look at the kind of spot you are visiting and pick a starting setup immediately.'),
      points: [
        L('전통·건축(궁궐, 사찰, 한옥) — 처마와 기와의 반복이 주제입니다. f/8, 1/250s, ISO 160, WB 5,500K, 24~35mm. 수직을 살리려면 한 발 물러서서 상향을 줄이세요.',
          'Heritage and architecture (palace, temple, hanok) — repeating eaves and tiles. f/8, 1/250s, ISO 160, WB 5,500K, 24–35mm. Step back to keep verticals vertical.'),
        L('도시·야경 — 골든아워에는 f/4로 인물과 배경을 함께, 블루아워에는 f/8 + 삼각대 + 2~8초. 도시 조명이 켜진 직후 5분이 승부처입니다.',
          'City and night — f/4 at golden hour for subject and background together; f/8 on a tripod at 2–8 seconds in blue hour. The five minutes after the lights come on decide it.'),
        L('바다·자연 — f/11, ISO 100, CPL. 노을은 해가 지평선에 닿기 10분 전부터 색이 가장 강합니다. 파도는 1/4s에서 30s 사이에서 질감이 갈립니다.',
          'Sea and nature — f/11, ISO 100, CPL. Sunset colour peaks in the ten minutes before the sun touches the horizon; wave texture splits between 1/4s and 30s.'),
        L('동네 스냅 — f/2.8, 1/500s, ISO 200, 35mm. 골목의 그림자 경계를 배경으로 쓰면 평범한 장소도 사진이 됩니다.',
          'Neighbourhood snap — f/2.8, 1/500s, ISO 200, 35mm. Use the shade edge in an alley as your background and an ordinary street becomes a picture.')
      ],
      table: {
        head: [L('유형', 'Type'), L('시작 세팅', 'Start with'), L('주의', 'Watch out')],
        rows: [
          row(L('전통·건축', 'Heritage'), L('f/8 · 1/250s · ISO 160 · 24~35mm', 'f/8 · 1/250s · ISO 160 · 24–35mm'), L('수직 보정, 처마 그림자', 'Verticals, eave shadow')),
          row(L('도시·야경', 'City / night'), L('골든 f/4 → 블루 f/8 · 2~8s', 'golden f/4 → blue f/8 · 2–8s'), L('조명 켜지는 5분', 'The five minutes of lights')),
          row(L('바다·자연', 'Sea / nature'), L('f/11 · ISO 100 · CPL', 'f/11 · ISO 100 · CPL'), L('수평, 파도 질감', 'Horizon, wave texture')),
          row(L('동네 스냅', 'Local'), L('f/2.8 · 1/500s · ISO 200 · 35mm', 'f/2.8 · 1/500s · ISO 200 · 35mm'), L('배경 정리', 'Tidy the background'))
        ]
      },
      practice: L('지도에서 오늘 갈 출사지를 고르고, 위 표의 시작 세팅으로 30분만 찍어보세요. 그다음 한 값씩 바꿔 비교합니다.',
        'Pick today’s spot on the map, shoot 30 minutes on the table’s starting setup, then change one value at a time.'),
      phases: ['day', 'golden', 'blue']
    },

    /* ---------------- chapter 4: field ---------------- */
    {
      id: 'checklist', chapter: 'field', mins: 3, level: L('기초', 'Basics'),
      title: L('촬영 전 3분 체크리스트', 'The three-minute pre-shoot check'),
      kicker: L('좋은 사진의 절반은 도착한 뒤 3분 안에 결정됩니다.', 'Half of a good photograph is decided in the first three minutes.'),
      goal: L('현장에서 순서대로 확인하는 습관을 만들 수 있다.',
        'Build a habit of checking the same things in the same order on site.'),
      points: [
        L('① 지도에서 태양 방위각과 고도를 확인하고, 빛이 들어오는 쪽을 먼저 본다.',
          '1. Read the sun bearing and altitude on the map, then look towards where the light comes from.'),
        L('② 그림자 방향으로 자리를 잡는다. 그림자가 길면 피사체를 그 끝에, 짧으면 벽에 붙인다.',
          '2. Place yourself by the shadow direction: subject at the tip when shadows are long, against the wall when they are short.'),
        L('③ 히스토그램을 확인하고 하이라이트를 지킨다. WB를 고정한다.',
          '3. Check the histogram, hold the highlights, lock white balance.'),
        L('④ 삼각대·필터·타이머를 점검한다. 장노출이면 손떨림 보정 OFF.',
          '4. Tripod, filter, timer. Stabilisation off for long exposures.'),
        L('⑤ 노출을 3단계로 바꿔 3장. ⑥ 한 장을 앱의 출사 기록에 남긴다.',
          '5. Three frames, three exposures. 6. Log one frame in the shooting streak.')
      ],
      practice: L('오늘 출사에서 이 순서를 그대로 따라보고, 어느 단계에서 시간이 가장 많이 걸렸는지 적어두세요. 다음 출사에서 줄이면 됩니다.',
        'Follow the order exactly on your next shoot and note which step ate the most time. Cut that one next time.'),
      phases: ['day', 'golden', 'blue', 'night']
    }
  ];

  var BY_ID = {};
  LESSONS.forEach(function (l) { BY_ID[l.id] = l; });

  /** Pick the lesson that matches the light the user is looking at right now. */
  function recommend(ctx) {
    ctx = ctx || {};
    var alt = typeof ctx.alt === 'number' ? ctx.alt : 0;
    var phase = ctx.phase || (alt > 6 ? 'day' : alt > -1 ? 'golden' : alt > -6 ? 'blue' : 'night');
    var id, reason;
    if (phase === 'night' || alt <= -6) {
      id = 'exposure-triangle';
      reason = L('해가 진 뒤입니다. 삼각대와 긴 셔터, 그리고 ISO로 노출을 만드는 시간입니다.',
        'The sun is gone. Tripod, long shutter and ISO do the work now.');
    } else if (phase === 'blue' || alt <= -1) {
      id = 'filters';
      reason = L('블루아워, 태양 고도 ' + alt.toFixed(1) + '° 부근의 파랑 구간입니다. 삼각대와 2~8초 노출로 도시 조명을 담을 때입니다.',
        'Blue hour, the sun ' + Math.abs(alt).toFixed(1) + '° below the horizon. Tripod and 2–8 second exposures for the city lights.');
    } else if (alt <= 6) {
      id = ctx.cat === 'city' ? 'back-light' : 'three-hours';
      reason = L('태양 고도 ' + alt.toFixed(1) + '°, 골든아워 창 안입니다. 색이 가장 강한 10~20분이 지금입니다.',
        'Sun at ' + alt.toFixed(1) + '°, inside the golden window. These are the 10–20 minutes of strongest colour.');
    } else if (alt <= 45) {
      id = 'side-light';
      reason = L('태양 고도 ' + alt.toFixed(1) + '°. 그림자가 길어 형태를 설명하는 측광 구간입니다.',
        'Sun at ' + alt.toFixed(1) + '°. Long shadows and side light that explain form.');
    } else if (alt <= 62) {
      id = 'exposure';
      reason = L('태양 고도 ' + alt.toFixed(1) + '°. 대비가 강한 시간입니다. 히스토그램으로 하이라이트를 지키세요.',
        'Sun at ' + alt.toFixed(1) + '°. Contrast is strong — hold the highlights with the histogram.');
    } else {
      id = 'sun-altitude';
      reason = L('태양 고도 ' + alt.toFixed(1) + '°, 거의 머리 위입니다. 탑라이트라 그늘과 반사광이 낫습니다.',
        'Sun at ' + alt.toFixed(1) + '°, almost overhead. Top light — shade and bounce light work better.');
    }
    var lesson = BY_ID[id] || LESSONS[0];
    return { lesson: lesson, reason: reason, phase: phase };
  }

  global.LSACADEMY = {
    chapters: CH,
    lessons: LESSONS,
    byId: function (id) { return BY_ID[id] || null; },
    recommend: recommend
  };
})(window);
