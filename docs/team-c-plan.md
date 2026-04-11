# Team C: UI/UX, 사운드 & 시스템

## 담당 영역
HUD, 메뉴 화면, 사운드 시스템, 세이브/로드, 모바일 대응, 최종 폴리싱

---

## 1. HUD 시스템 (js/ui/HUD.js)

### 표시 요소

#### 상단 바
```
┌──────────────────────────────────────────┐
│ ❤️ HP [████████░░] 80/100  │ 🏰 3층  │ 💰 150G  │ ⭐ Lv.5 │
└──────────────────────────────────────────┘
```

#### 영웅 스탯 패널 (던전 뷰 좌상단)
```
┌─────────────┐
│ ⚔️ ATK: 25   │
│ 🛡️ DEF: 12   │
│ 📖 MAG: 8    │
│ 🧪 물약: 3개  │
└─────────────┘
```

#### 전투 로그 (던전 뷰 하단)
```
┌──────────────────────────┐
│ 영웅이 슬라임에게 15 데미지! │
│ 슬라임이 영웅에게 3 데미지!  │
│ 영웅이 슬라임을 처치!       │
└──────────────────────────┘
```

### 구현
```javascript
export class HUD {
    constructor(renderer) {
        this.renderer = renderer;
        this.combatLog = [];
        this.maxLogLines = 4;
        this.notifications = []; // 팝업 알림
    }

    update(dt) {
        // 알림 페이드아웃 처리
        this.notifications = this.notifications.filter(n => {
            n.life -= dt;
            return n.life > 0;
        });
    }

    render(ctx, gameState) {
        this.drawTopBar(ctx, gameState);
        this.drawHeroStats(ctx, gameState.hero);
        this.drawCombatLog(ctx);
        this.drawNotifications(ctx);
    }

    // HP 바 그리기
    drawHpBar(ctx, x, y, width, height, current, max) {
        const ratio = current / max;
        // 배경
        ctx.fillStyle = CONFIG.COLORS.HP_BG;
        ctx.fillRect(x, y, width, height);
        // HP (비율에 따라 색상 변화)
        ctx.fillStyle = ratio > 0.5 ? '#4ecca3' :
                        ratio > 0.2 ? '#ffa502' : '#e74c3c';
        ctx.fillRect(x, y, width * ratio, height);
        // 테두리
        ctx.strokeStyle = '#fff';
        ctx.strokeRect(x, y, width, height);
        // 텍스트
        ctx.fillStyle = '#fff';
        ctx.font = `${height - 2}px monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(`${current}/${max}`, x + width/2, y + height - 3);
    }

    // 알림 추가 (레벨업, 층 클리어 등)
    addNotification(text, color = '#ffd700') {
        this.notifications.push({
            text,
            color,
            life: 2.0,  // 2초간 표시
            y: 0,
        });
    }

    // 전투 로그 추가
    addLog(text) {
        this.combatLog.push(text);
        if (this.combatLog.length > this.maxLogLines) {
            this.combatLog.shift();
        }
    }
}
```

---

## 2. 메뉴 시스템 (js/ui/MenuScreen.js)

### 화면 종류

#### 타이틀 화면
```
╔═══════════════════════════╗
║                           ║
║     ⚔️ 머지 던전 ⚔️       ║
║     MERGE DUNGEON         ║
║                           ║
║    [ 새 게임 시작 ]        ║
║    [ 이어하기 ]            ║
║                           ║
║     Best: 15층             ║
╚═══════════════════════════╝
```

#### 게임오버 화면
```
╔═══════════════════════════╗
║                           ║
║       GAME OVER           ║
║                           ║
║    도달 층: 8층            ║
║    처치 몬스터: 23마리     ║
║    최고 아이템: ⚔️4성      ║
║                           ║
║    [ 다시 시작 ]           ║
║    [ 타이틀로 ]            ║
╚═══════════════════════════╝
```

#### 일시정지 화면
```
╔═══════════════════════════╗
║       ⏸️ 일시정지          ║
║                           ║
║    [ 계속하기 ]            ║
║    [ 저장하기 ]            ║
║    [ 🔊 사운드 ON/OFF ]   ║
║    [ 타이틀로 ]            ║
╚═══════════════════════════╝
```

### 구현
```javascript
export class MenuScreen {
    constructor(renderer) {
        this.renderer = renderer;
        this.currentScreen = 'title'; // 'title' | 'gameover' | 'pause' | null
        this.buttons = [];
        this.selectedButton = 0;
    }

    show(screen, data = {}) {
        this.currentScreen = screen;
        this.data = data;
        this.buildButtons(screen);
    }

    hide() {
        this.currentScreen = null;
        this.buttons = [];
    }

    buildButtons(screen) {
        this.buttons = [];
        if (screen === 'title') {
            this.buttons.push({ text: '새 게임 시작', action: 'new_game' });
            if (this.hasSaveData()) {
                this.buttons.push({ text: '이어하기', action: 'continue' });
            }
        } else if (screen === 'gameover') {
            this.buttons.push({ text: '다시 시작', action: 'restart' });
            this.buttons.push({ text: '타이틀로', action: 'to_title' });
        } else if (screen === 'pause') {
            this.buttons.push({ text: '계속하기', action: 'resume' });
            this.buttons.push({ text: '저장하기', action: 'save' });
            this.buttons.push({ text: '타이틀로', action: 'to_title' });
        }
    }

    // 클릭/터치 처리
    handleClick(x, y) {
        for (const btn of this.buttons) {
            if (this.isInsideButton(x, y, btn)) {
                return btn.action;
            }
        }
        return null;
    }

    render(ctx) {
        if (!this.currentScreen) return;

        // 반투명 오버레이
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        // 제목 & 버튼 렌더링
        // ...
    }
}
```

---

## 3. 사운드 시스템 (js/utils/audio.js)

### Web Audio API 기반 효과음 생성
빌드 도구 없이 외부 파일 없이, 코드로 직접 효과음을 생성합니다.

```javascript
export class AudioManager {
    constructor() {
        this.ctx = null; // AudioContext (유저 인터랙션 후 생성)
        this.enabled = true;
        this.volume = 0.5;
    }

    init() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }

    // 효과음: 머지
    playMerge() {
        if (!this.enabled || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.frequency.setValueAtTime(400, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(this.volume * 0.3, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.2);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);
    }

    // 효과음: 공격
    playAttack() {
        if (!this.enabled || !this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.frequency.setValueAtTime(200, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, this.ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(this.volume * 0.3, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.15);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.15);
    }

    // 효과음: 피격
    playHit() {
        if (!this.enabled || !this.ctx) return;
        // 노이즈 기반 타격음
        const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * 0.1, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (data.length * 0.3));
        }
        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buffer;
        source.connect(gain);
        gain.connect(this.ctx.destination);
        gain.gain.value = this.volume * 0.4;
        source.start();
    }

    // 효과음: 몬스터 처치
    playKill() { ... }

    // 효과음: 레벨업
    playLevelUp() { ... }

    // 효과음: 게임오버
    playGameOver() { ... }

    // 효과음: 버튼 클릭
    playClick() { ... }

    toggle() {
        this.enabled = !this.enabled;
    }
}
```

---

## 4. 세이브/로드 시스템 (js/utils/storage.js)

### 저장 데이터 구조
```javascript
const SAVE_KEY = 'merge_dungeon_save';

export class Storage {
    // 게임 상태를 JSON으로 직렬화하여 저장
    static save(gameState) {
        const data = {
            version: 1,
            timestamp: Date.now(),
            hero: {
                level: gameState.hero.level,
                exp: gameState.hero.exp,
                currentHp: gameState.hero.currentHp,
                baseHp: gameState.hero.baseHp,
                baseAtk: gameState.hero.baseAtk,
                baseDef: gameState.hero.baseDef,
                equipment: {
                    weapon: Storage.serializeItem(gameState.hero.equipment.weapon),
                    armor: Storage.serializeItem(gameState.hero.equipment.armor),
                    accessory: Storage.serializeItem(gameState.hero.equipment.accessory),
                },
                potions: gameState.hero.potions.map(p => Storage.serializeItem(p)),
            },
            dungeon: {
                currentFloor: gameState.dungeon.currentFloor,
                currentRoomIndex: gameState.dungeon.currentRoomIndex,
            },
            grid: gameState.mergeGrid.grid.map(row =>
                row.map(cell => cell ? Storage.serializeItem(cell) : null)
            ),
            stats: {
                totalKills: gameState.totalKills,
                bestFloor: gameState.bestFloor,
                playTime: gameState.playTime,
            }
        };

        try {
            localStorage.setItem(SAVE_KEY, JSON.stringify(data));
            return true;
        } catch (e) {
            console.error('저장 실패:', e);
            return false;
        }
    }

    static load() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) return null;
            return JSON.parse(raw);
        } catch (e) {
            console.error('로드 실패:', e);
            return null;
        }
    }

    static hasSave() {
        return localStorage.getItem(SAVE_KEY) !== null;
    }

    static deleteSave() {
        localStorage.removeItem(SAVE_KEY);
    }

    static serializeItem(item) {
        if (!item) return null;
        return { type: item.type, tier: item.tier };
    }

    // 최고 기록 관리
    static getBestFloor() {
        const data = this.load();
        return data?.stats?.bestFloor || 0;
    }
}
```

### 자동 저장
- 층 클리어 시 자동 저장
- 게임오버 시 최고 기록만 저장 후 세이브 삭제

---

## 5. 모바일 대응

### 터치 이벤트 처리
```javascript
// 머지 그리드 터치 지원은 Team A가 구현
// Team C는 전체 게임 터치 인터랙션 담당

export function setupMobileSupport() {
    // 더블탭 줌 방지
    document.addEventListener('dblclick', (e) => e.preventDefault());

    // 스크롤 방지
    document.body.style.overflow = 'hidden';
    document.body.style.touchAction = 'none';

    // 뷰포트 설정 (index.html의 meta 태그와 연동)
    // <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
}
```

### 반응형 레이아웃
```css
/* 모바일: 세로 배치 */
@media (max-width: 768px) {
    .game-container {
        flex-direction: column;
    }
    .merge-panel {
        flex: none;
        height: 45vh;
    }
    .dungeon-panel {
        flex: none;
        height: 45vh;
    }
    .top-bar {
        height: 10vh;
        font-size: 12px;
    }
}

/* 태블릿: 비율 조정 */
@media (min-width: 769px) and (max-width: 1024px) {
    .merge-panel { flex: 2; }
    .dungeon-panel { flex: 3; }
}
```

---

## 6. 화면 이펙트

### 화면 흔들림 (Screen Shake)
```javascript
export class ScreenShake {
    constructor() {
        this.intensity = 0;
        this.duration = 0;
        this.offsetX = 0;
        this.offsetY = 0;
    }

    trigger(intensity = 5, duration = 0.3) {
        this.intensity = intensity;
        this.duration = duration;
    }

    update(dt) {
        if (this.duration <= 0) {
            this.offsetX = 0;
            this.offsetY = 0;
            return;
        }
        this.duration -= dt;
        this.offsetX = (Math.random() - 0.5) * this.intensity * 2;
        this.offsetY = (Math.random() - 0.5) * this.intensity * 2;
        this.intensity *= 0.95;
    }

    apply(ctx) {
        ctx.translate(this.offsetX, this.offsetY);
    }
}
```

---

## 7. 일시정지 & 키보드 단축키

```javascript
// 키보드 이벤트
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' || e.key === 'p') {
        game.togglePause();
    }
    if (e.key === 's' && e.ctrlKey) {
        e.preventDefault();
        Storage.save(game.getState());
    }
});
```

---

## 8. 담당 파일 목록

| 파일 | 설명 | 우선순위 |
|------|------|----------|
| `js/ui/HUD.js` | 체력바, 스탯, 층수 표시 | Phase 2 |
| `js/ui/MenuScreen.js` | 타이틀/게임오버/일시정지 화면 | Phase 6 |
| `js/utils/audio.js` | 사운드 매니저 | Phase 6 |
| `js/utils/storage.js` | 세이브/로드 | Phase 5 |

---

## 9. 다른 팀과의 인터페이스

### ← Team A로부터 필요
- `Renderer` 클래스 — HUD, 메뉴 렌더링 기반
- `ParticleSystem` — 이펙트 연동
- `Game.getState()` — 세이브용 게임 상태
- `Game.setState()` — 로드용 상태 복원

### ← Team B로부터 필요
- `Hero` 상태 (HP, 스탯, 장비, 레벨) → HUD 표시
- `Combat.log` → 전투 로그 표시
- `Dungeon.currentFloor` → 층수 표시
- 전투 이벤트 (공격, 피격, 승리, 패배) → 사운드 재생 & 화면 흔들림

### → Team A에 제공
- 게임 시작/재시작/로드 이벤트
- `ScreenShake` — 던전 캔버스에 적용

### → Team B에 제공
- 게임 일시정지/재개 상태
- 사운드 트리거 함수 (`audio.playAttack()` 등)

---

## 10. 개발 타임라인 (Team C 관점)

1. **Phase 2와 동시**: HUD 기본 구현 (HP바, 스탯 표시)
2. **Phase 4와 동시**: 전투 로그, 데미지 팝업, 화면 흔들림
3. **Phase 5**: 세이브/로드 시스템
4. **Phase 6**: 메뉴 화면, 사운드, 모바일 대응, 최종 폴리싱
