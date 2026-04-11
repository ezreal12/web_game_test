# Team A: 코어 시스템 & 머지 그리드

## 담당 영역
게임의 기초 구조, 렌더링 엔진, 머지 그리드 시스템, 아이템 데이터

---

## 1. 프로젝트 기초 세팅

### index.html
- Canvas 요소 2개: 머지 그리드용(`#merge-canvas`), 던전용(`#dungeon-canvas`)
- 화면 레이아웃: 왼쪽 50% 머지, 오른쪽 50% 던전
- ES6 module 로딩 (`<script type="module" src="js/main.js">`)

### css/style.css
```css
/* 기본 레이아웃 */
body { margin: 0; background: #1a1a2e; color: #eee; font-family: monospace; }
.game-container { display: flex; width: 100vw; height: 100vh; }
.merge-panel { flex: 1; position: relative; }
.dungeon-panel { flex: 1; position: relative; }
canvas { width: 100%; height: 100%; }

/* 모바일 대응 */
@media (max-width: 768px) {
  .game-container { flex-direction: column; }
}
```

### js/main.js — 게임 루프
```javascript
import { Game } from './game/Game.js';

const game = new Game();

let lastTime = 0;
function gameLoop(timestamp) {
    const deltaTime = (timestamp - lastTime) / 1000; // 초 단위
    lastTime = timestamp;

    game.update(deltaTime);
    game.render();

    requestAnimationFrame(gameLoop);
}

game.init().then(() => {
    requestAnimationFrame(gameLoop);
});
```

---

## 2. 렌더링 엔진 (js/render/Renderer.js)

### 핵심 기능
- Canvas 2D context 관리
- 좌표 시스템 (그리드 좌표 ↔ 픽셀 좌표 변환)
- 기본 드로잉 함수: `drawRect`, `drawCircle`, `drawText`, `drawSprite`
- 카메라/뷰포트 (던전 스크롤용)

### 구현 세부사항
```javascript
export class Renderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = this.canvas.clientWidth;
        this.canvas.height = this.canvas.clientHeight;
    }

    clear() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // 픽셀아트 스타일 렌더링 (이미지 스무딩 OFF)
    setPixelArt(enabled) {
        this.ctx.imageSmoothingEnabled = !enabled;
    }

    drawRect(x, y, w, h, color) { ... }
    drawText(text, x, y, size, color) { ... }
    drawSprite(spriteData, x, y, scale) { ... }
}
```

---

## 3. 파티클 시스템 (js/render/Particles.js)

### 파티클 타입
- **머지 이펙트**: 두 아이템 합성 시 별 모양 파티클 폭발
- **레벨업 이펙트**: 반짝이는 상승 파티클
- **드롭 이펙트**: 아이템 떨어질 때 먼지 파티클

### 구현
```javascript
export class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    emit(x, y, type, count = 10) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x, y,
                vx: (Math.random() - 0.5) * 200,
                vy: (Math.random() - 0.5) * 200,
                life: 1.0,        // 1.0 → 0.0으로 감소
                decay: 0.5 + Math.random() * 1.5,
                color: this.getColor(type),
                size: 2 + Math.random() * 4
            });
        }
    }

    update(dt) {
        this.particles = this.particles.filter(p => {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.life -= p.decay * dt;
            return p.life > 0;
        });
    }

    render(ctx) { ... }
}
```

---

## 4. 머지 그리드 (js/game/MergeGrid.js)

### 그리드 스펙
- **크기**: 5x5 (25칸)
- **셀 크기**: Canvas 크기에 맞춰 동적 계산
- **빈 칸**: `null`
- **아이템 있는 칸**: `Item` 객체

### 핵심 로직

#### 드래그 & 드롭
```javascript
export class MergeGrid {
    constructor(renderer) {
        this.grid = Array(5).fill(null).map(() => Array(5).fill(null));
        this.renderer = renderer;
        this.dragging = null;      // 현재 드래그 중인 아이템
        this.dragFrom = null;      // 원래 위치 {row, col}

        this.setupInput();
    }

    setupInput() {
        const canvas = this.renderer.canvas;
        // 마우스 이벤트
        canvas.addEventListener('mousedown', (e) => this.onPointerDown(e));
        canvas.addEventListener('mousemove', (e) => this.onPointerMove(e));
        canvas.addEventListener('mouseup', (e) => this.onPointerUp(e));
        // 터치 이벤트 (모바일)
        canvas.addEventListener('touchstart', (e) => this.onPointerDown(e.touches[0]));
        canvas.addEventListener('touchmove', (e) => this.onPointerMove(e.touches[0]));
        canvas.addEventListener('touchend', (e) => this.onPointerUp(e));
    }

    // 픽셀 좌표 → 그리드 좌표
    pixelToGrid(px, py) { ... }
    // 그리드 좌표 → 픽셀 좌표 (중앙점)
    gridToPixel(row, col) { ... }
}
```

#### 머지 판정
```javascript
    tryMerge(fromRow, fromCol, toRow, toCol) {
        const itemA = this.grid[fromRow][fromCol];
        const itemB = this.grid[toRow][toCol];

        if (!itemA || !itemB) return false;
        if (itemA.type !== itemB.type) return false;
        if (itemA.tier !== itemB.tier) return false;
        if (itemA.tier >= 5) return false; // 최대 티어

        // 머지 성공!
        const newItem = Item.merge(itemA, itemB);
        this.grid[toRow][toCol] = newItem;
        this.grid[fromRow][fromCol] = null;

        // 이펙트
        this.onMerge?.(newItem, toRow, toCol);
        return true;
    }
```

#### 아이템 추가 (전리품 드롭 시)
```javascript
    addItem(item) {
        // 빈 칸 중 랜덤한 곳에 배치
        const emptyCells = [];
        for (let r = 0; r < 5; r++)
            for (let c = 0; c < 5; c++)
                if (!this.grid[r][c]) emptyCells.push({r, c});

        if (emptyCells.length === 0) return false; // 그리드 가득참!
        const cell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        this.grid[cell.r][cell.c] = item;
        return true;
    }
```

### 렌더링
- 5x5 그리드 라인 (어두운 색)
- 각 셀의 아이템 아이콘 (Canvas로 직접 그린 픽셀아트)
- 드래그 중인 아이템은 마우스/터치 위치에 표시
- 머지 가능한 대상 셀 하이라이트 (초록 테두리)
- 그리드 가득 찼을 때 경고 표시

---

## 5. 아이템 시스템 (js/game/Item.js + js/data/items.js)

### Item 클래스
```javascript
export class Item {
    constructor(type, tier = 1) {
        this.type = type;   // 'sword' | 'shield' | 'potion' | 'spellbook'
        this.tier = tier;   // 1 ~ 5
        this.stats = Item.getStats(type, tier);
    }

    static merge(a, b) {
        return new Item(a.type, a.tier + 1);
    }

    static getStats(type, tier) {
        return ITEM_DATA[type].tiers[tier];
    }
}
```

### 아이템 데이터 (js/data/items.js)
```javascript
export const ITEM_DATA = {
    sword: {
        name: '검',
        icon: 'sword',  // 렌더링 키
        tiers: {
            1: { atk: 3 },
            2: { atk: 8 },
            3: { atk: 20 },
            4: { atk: 50 },
            5: { atk: 120 }
        }
    },
    shield: {
        name: '방패',
        icon: 'shield',
        tiers: {
            1: { def: 2 },
            2: { def: 6 },
            3: { def: 15 },
            4: { def: 40 },
            5: { def: 100 }
        }
    },
    potion: {
        name: '물약',
        icon: 'potion',
        tiers: {
            1: { heal: 10 },
            2: { heal: 30 },
            3: { heal: 80 },
            4: { heal: 200 },
            5: { heal: 500 }
        }
    },
    spellbook: {
        name: '마법서',
        icon: 'spellbook',
        tiers: {
            1: { magic: 5 },
            2: { magic: 12 },
            3: { magic: 30 },
            4: { magic: 70 },
            5: { magic: 150 }
        }
    }
};
```

### 아이콘 렌더링 (js/render/SpriteSheet.js)
- Canvas API로 직접 픽셀아트 아이콘을 그림
- 각 아이템 타입별 draw 함수
- 티어에 따라 색상 변화:
  - 1성: 회색
  - 2성: 초록
  - 3성: 파랑
  - 4성: 보라
  - 5성: 주황(전설)

```javascript
export class SpriteSheet {
    static drawSword(ctx, x, y, size, tier) {
        const colors = ['#888', '#4a4', '#48f', '#a4f', '#fa4'];
        ctx.fillStyle = colors[tier - 1];
        // 검 모양 픽셀아트
        ctx.fillRect(x + size*0.45, y + size*0.1, size*0.1, size*0.5); // 칼날
        ctx.fillRect(x + size*0.3, y + size*0.55, size*0.4, size*0.08); // 가드
        ctx.fillRect(x + size*0.43, y + size*0.6, size*0.14, size*0.25); // 손잡이
    }
    // drawShield, drawPotion, drawSpellbook 도 유사하게 구현
}
```

---

## 6. 게임 설정 (js/data/config.js)

```javascript
export const CONFIG = {
    GRID_SIZE: 5,
    MAX_TIER: 5,
    CELL_PADDING: 4,

    // 색상 테마
    COLORS: {
        BG: '#1a1a2e',
        GRID_BG: '#16213e',
        GRID_LINE: '#0f3460',
        CELL_EMPTY: '#1a1a3e',
        CELL_HOVER: '#2a2a5e',
        MERGE_HIGHLIGHT: '#4ecca3',
        TEXT: '#e8e8e8',
        GOLD: '#ffd700',
        HP_BAR: '#e74c3c',
        HP_BG: '#555',
    },

    // 게임 밸런스
    BALANCE: {
        BASE_HERO_HP: 100,
        BASE_HERO_ATK: 5,
        BASE_HERO_DEF: 2,
        MONSTER_SCALE_PER_FLOOR: 1.15,  // 층당 15% 강해짐
        BOSS_MULTIPLIER: 3,              // 보스는 일반 몬스터 x3
        ITEMS_PER_KILL: 1,               // 몬스터당 드롭 수
        BOSS_ITEMS: 3,                   // 보스 드롭 수
    }
};
```

---

## 7. 담당 파일 목록

| 파일 | 설명 | 우선순위 |
|------|------|----------|
| `index.html` | HTML 구조 | Phase 1 |
| `css/style.css` | 전체 스타일 | Phase 1 |
| `js/main.js` | 게임 루프 & 초기화 | Phase 1 |
| `js/game/Game.js` | 게임 상태 관리 (다른 팀과 협업) | Phase 1 |
| `js/game/MergeGrid.js` | 머지 그리드 전체 | Phase 1 |
| `js/game/Item.js` | 아이템 클래스 | Phase 1 |
| `js/render/Renderer.js` | 렌더링 엔진 | Phase 1 |
| `js/render/SpriteSheet.js` | 스프라이트 드로잉 | Phase 1 |
| `js/render/Particles.js` | 파티클 시스템 | Phase 1 |
| `js/data/items.js` | 아이템 데이터 | Phase 1 |
| `js/data/config.js` | 게임 설정 상수 | Phase 1 |

---

## 8. 다른 팀과의 인터페이스

### → Team B에 제공
- `MergeGrid.addItem(item)` — 전투 후 드롭 아이템을 그리드에 추가
- `MergeGrid.onMerge` 콜백 — 머지 발생 시 Team B의 Hero 장비 업데이트
- `Item` 클래스 — 아이템 생성/참조용
- `CONFIG.BALANCE` — 밸런스 상수

### → Team C에 제공
- `Renderer` 클래스 — UI 렌더링 기반
- `ParticleSystem` — UI 이펙트용
- `Game.getState()` — 현재 게임 상태 (세이브/로드용)

### ← Team B로부터 필요
- 전투 결과 (승리 시 드롭 아이템 목록)
- 영웅 장비 슬롯 정보 (최강 아이템 자동 장착 로직)

### ← Team C로부터 필요
- 게임 시작/재시작 이벤트
- 세이브 데이터 로드 시 그리드 상태 복원
