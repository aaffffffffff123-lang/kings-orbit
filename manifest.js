/* Planet manifest — loaded first. Worlds with a surface file of their own, and what the atlas knows of them.
 * Release layout: every file sits next to index.html. Bump BUILD whenever any file changes. */
// Older cached launchers still load this manifest before the ordered game scripts.
if (!window.GameLocale) {
  const locale = document.createElement('script');
  locale.src = 'game-i18n.js?v=79dd7a3383';
  locale.async = false;
  document.head.appendChild(locale);
}
window.KO = Object.assign(window.KO || {}, {
  SweepGeneration: 2, // worlds marked `since: 2` were not there when an older sweep passed
  BUILD: '0.8.0.0',
  BUNDLED: false,
  SurfaceFiles: {
    eden: 'eden.js',
    p0006: 'p0006.js',
    p0011: 'p0011.js',
    p0012: 'p0012.js',
    p0007: 'p0007.js',
    p0018: 'p0018.js',
    p0019: 'p0019.js',
    p0009: 'p0009.js',
    p0002: 'p0002.js',
    // not one world but many: every settled world that shares its builder
    settled: 'settled.js',
  },
  SurfaceMeta: {
    eden: {
      id: 'eden',
      name: '에덴',
      shortName: 'EDEN',
      description: '정원 도시 · 황금 왕좌와 태양왕의 머리가 남아 있습니다.',
      rulerName: '태양왕 아우렐',
      trophyNote: '에덴의 일곱 번째 왕. 왕관은 여전히 머리에 붙어 있다.',
      species: 'eden',
      inhabited: true,
    },
    p0006: {
      id: 'p0006',
      name: 'MYCEL',
      shortName: 'MYCEL',
      description: '균사 군락 · 포자낭을 터뜨려 생명체와 잔해를 날려 보낼 수 있습니다.',
      rulerName: '균사 여왕',
      trophyNote: '군락에서 떨어진 머리. 작은 눈들이 안쪽에 여러 개 남아 있다.',
      species: 'mycel',
      inhabited: true,
    },
    p0011: {
      id: 'p0011',
      name: 'CINDER',
      shortName: 'CINDER',
      description: '주조 도시 · 압력조를 터뜨리면 주변 시설까지 폭발에 휩쓸립니다.',
      rulerName: '용광로 군주',
      trophyNote: '냉각 장치를 꺼도, 얼굴 안쪽에서 열이 새어 나온다.',
      species: 'cinder',
      inhabited: true,
    },
    p0012: {
      id: 'p0012',
      name: 'NACRE',
      shortName: 'NACRE',
      description: '결정 도시 · 공명탑을 부수면 이웃 결정이 연쇄 파열합니다.',
      rulerName: '수정 섭정',
      trophyNote: '소리는 멎었지만, 결정 내부의 빛은 남아 있다.',
      species: 'nacre',
      inhabited: true,
    },
    // Listed like any other world on the atlas. Nothing here says what it is.
    p0007: {
      id: 'p0007',
      shortName: '에덴 08',
      rulerName: '눈',
      trophyNote: '분류 불명. 살아 있음.',
      living: true,
      inhabited: false,
    },
    p0018: {
      id: 'p0018',
      name: 'ALBA',
      shortName: 'ALBA',
      description: '구름 위의 도시 · 한가운데 보좌에 신이 앉아 있습니다.',
      rulerName: '신',
      trophyNote: '빛을 걷어 내니 얼굴이 없었다.',
      species: 'saved',
      inhabited: true,
      heaven: true,
    },
    // Its people are not alive. The scanner counts none of them.
    p0019: {
      id: 'p0019',
      name: 'DIS',
      shortName: 'DIS',
      description: '아홉 층으로 꺼진 구덩이 · 맨 밑 얼음에 루시퍼가 가슴까지 박혀 있습니다.',
      rulerName: '루시퍼',
      trophyNote: '여섯 개의 눈에서 아직도 눈물이 흐른다.',
      species: 'damned',
      inhabited: false,
      hell: true,
    },
    // People left. What came out of the ice to the warmth did not.
    p0009: {
      id: 'p0009',
      name: 'THAW',
      shortName: 'THAW',
      description: '버려진 테라포밍 기지 · 온실 돔마다 호박색 벌레가 가득합니다.',
      rulerName: '대기 처리기 코어',
      trophyNote: '꺼진 뒤에도 진행률 63%를 띄우고 있다.',
      species: 'bugs',
      inhabited: false,
      thaw: true,
    },
    // Nothing on it but cats. They cannot be harmed, only stroked.
    p0002: {
      id: 'p0002',
      name: 'PURR',
      description: '고양이만 우글우글한 작은 행성 · 쓰다듬기만 됩니다.',
      glimpse: '작은 행성 · 하얀 점으로 뒤덮여 있습니다.', // all there is to say before anybody has been down
      species: 'cat',
      cats: 48791,
      inhabited: false,
      gentle: true,
      since: 2,
    },
  },
});
