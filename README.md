# Merge Dungeon (머지 던전)

브라우저에서 실행하는 머지(합성) 퍼즐 + 던전 RPG 프로토타입입니다. 5×5 그리드에서 같은 종류·같은 등급의 아이템을 합쳐 더 높은 등급으로 만들고, 왼쪽(머지)과 오른쪽(던전) 두 패널로 나뉜 화면에서 동작합니다.

Last updated: 2026-12-20

## 주요 기능

- **5×5 머지 그리드** (`js/game/MergeGrid.js`): 마우스 또는 터치로 아이템을 드래그해 빈 칸으로 이동하거나, 같은 종류·같은 등급(`tier`)의 아이템과 합칩니다.
- **아이템 4종** (`js/data/items.js`): `sword`(검), `shield`(방패), `potion`(물약), `spellbook`(마법서). 각 아이템은 1~5 등급을 가지며 등급별 스탯이 정의되어 있습니다.
- **등급 상승** (`js/game/Item.js`): 같은 종류·같은 등급이고 5등급 미만이면 한 단계 높은 등급의 아이템이 됩니다. 5등급이 최대입니다.
- **캔버스 렌더링**: `js/render/Renderer.js`(픽셀아트 스타일, 이미지 스무딩 OFF), `js/render/SpriteSheet.js`, `js/render/Particles.js`(머지 시 파티클 이펙트).
- **반응형 레이아웃** (`css/style.css`): 데스크톱은 좌우 2패널, 768px 이하에서는 상하 배치로 전환됩니다.
- **게임 루프**: `js/main.js`가 `requestAnimationFrame` 기반으로 `Game.update` / `Game.render`를 호출합니다.

### 현재 연결 상태

`js/game/Game.js`의 `init()`에서 실제로 연결되는 것은 머지 그리드, 렌더러, 파티클 시스템과 샘플 아이템 4개(`sword`, `shield`, `potion`, `spellbook` 각 1등급)입니다. 던전 패널은 현재 `Dungeon (Team B)` 텍스트만 표시합니다.

아래 모듈은 저장소에 구현되어 있지만 `Game.js`에 아직 연결되어 있지 않습니다.

- 영웅·던전·전투: `js/game/Hero.js`, `js/game/Dungeon.js`, `js/game/Combat.js`, `js/game/Monster.js`, `js/data/monsters.js`
- UI·메뉴·사운드·저장: `js/ui/HUD.js`, `js/ui/MenuScreen.js`, `js/utils/audio.js`, `js/utils/storage.js`(`localStorage` 키 `merge_dungeon_save`), `js/utils/mobile.js`, `js/effects/ScreenShake.js`

## 사용법

1. `index.html`을 브라우저에서 엽니다. ES module(`<script type="module" src="js/main.js">`)을 사용하므로 파일을 직접 여는 대신 정적 HTTP 서버로 저장소 루트를 제공해 접속합니다.
2. 왼쪽 머지 그리드에 표시된 샘플 아이템을 드래그해 빈 칸으로 옮기거나, 같은 종류·등급의 아이템 위에 놓아 합칩니다.
3. 합치기에 성공하면 파티클 이펙트가 발생하고 두 아이템이 한 단계 높은 등급의 아이템 하나로 바뀝니다.

별도의 패키지 매니저 설정(`package.json`)이나 빌드 단계는 없습니다.

## 저장소 구조

```text
.
├── index.html              # 진입 HTML (merge-canvas, dungeon-canvas)
├── css/
│   └── style.css           # 레이아웃 및 모바일/태블릿 미디어 쿼리
├── js/
│   ├── main.js             # 게임 루프 진입점
│   ├── data/               # config, 아이템, 몬스터 템플릿 데이터
│   ├── game/               # Game, MergeGrid, Item, Hero, Dungeon, Combat, Monster
│   ├── render/             # Renderer, SpriteSheet, Particles
│   ├── effects/            # ScreenShake
│   ├── ui/                 # HUD, MenuScreen
│   └── utils/              # audio, mobile, storage
└── docs/
    ├── team-a-plan.md      # 코어/머지 그리드 구현 계획
    ├── team-b-plan.md      # 영웅/던전/전투 구현 계획
    └── team-c-plan.md      # UI/사운드/저장/모바일 구현 계획
```

## 요구사항 및 주의사항

- Canvas 2D, ES Modules, 마우스 및 터치 이벤트를 지원하는 브라우저 환경이 필요합니다.
- 외부 런타임 의존성은 없으며, 별도 설치·빌드 과정이 없습니다.
- `docs/team-*-plan.md`는 팀별 구현 계획 문서이며, 현재 코드 연결 상태는 위 "현재 연결 상태" 절을 기준으로 합니다.
- 저장은 `js/utils/storage.js`의 `localStorage` 기반 모듈로 구현되어 있으나 현재 게임 흐름에는 연결되어 있지 않습니다.
