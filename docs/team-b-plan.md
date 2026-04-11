# Team B: 영웅, 던전 & 전투 시스템

## 담당 영역
영웅 캐릭터, 장비 시스템, 던전 생성, 몬스터, 전투 로직, 전투 연출

---

## 1. 영웅 시스템 (js/game/Hero.js)

### Hero 클래스
```javascript
export class Hero {
    constructor() {
        this.baseHp = CONFIG.BALANCE.BASE_HERO_HP;
        this.baseAtk = CONFIG.BALANCE.BASE_HERO_ATK;
        this.baseDef = CONFIG.BALANCE.BASE_HERO_DEF;
        this.currentHp = this.baseHp;
        this.level = 1;
        this.exp = 0;

        // 장비 슬롯
        this.equipment = {
            weapon: null,     // Item (sword)
            armor: null,      // Item (shield)
            accessory: null,  // Item (spellbook)
        };

        // 인벤토리 (물약)
        this.potions = [];

        // 상태
        this.state = 'idle'; // 'idle' | 'walking' | 'fighting' | 'dead'
        this.x = 0;
        this.y = 0;
    }

    // 총 스탯 계산 (기본 + 장비)
    get totalAtk() {
        const weaponAtk = this.equipment.weapon?.stats.atk || 0;
        const magicAtk = this.equipment.accessory?.stats.magic || 0;
        return this.baseAtk + weaponAtk + magicAtk;
    }

    get totalDef() {
        const shieldDef = this.equipment.armor?.stats.def || 0;
        return this.baseDef + shieldDef;
    }

    get maxHp() {
        return this.baseHp + (this.level - 1) * 20;
    }

    // 장비 자동 장착 (더 좋은 아이템이면 교체)
    tryEquip(item) {
        if (item.type === 'sword') {
            if (!this.equipment.weapon || item.tier > this.equipment.weapon.tier) {
                this.equipment.weapon = item;
                return true;
            }
        } else if (item.type === 'shield') {
            if (!this.equipment.armor || item.tier > this.equipment.armor.tier) {
                this.equipment.armor = item;
                return true;
            }
        } else if (item.type === 'spellbook') {
            if (!this.equipment.accessory || item.tier > this.equipment.accessory.tier) {
                this.equipment.accessory = item;
                return true;
            }
        } else if (item.type === 'potion') {
            this.potions.push(item);
            return true;
        }
        return false;
    }

    // HP 회복 (물약 사용)
    usePotion() {
        if (this.potions.length === 0) return false;
        // 가장 약한 물약부터 사용
        this.potions.sort((a, b) => a.tier - b.tier);
        const potion = this.potions.shift();
        this.currentHp = Math.min(this.maxHp, this.currentHp + potion.stats.heal);
        return true;
    }

    // 경험치 & 레벨업
    gainExp(amount) {
        this.exp += amount;
        const needed = this.level * 100;
        if (this.exp >= needed) {
            this.exp -= needed;
            this.level++;
            this.baseAtk += 2;
            this.baseDef += 1;
            this.baseHp += 20;
            this.currentHp = this.maxHp; // 레벨업 시 전체 회복
            return true; // 레벨업 발생
        }
        return false;
    }

    // 데미지 받기
    takeDamage(amount) {
        const actualDamage = Math.max(1, amount - this.totalDef);
        this.currentHp -= actualDamage;
        if (this.currentHp <= 0) {
            this.currentHp = 0;
            this.state = 'dead';
        }
        return actualDamage;
    }
}
```

### 영웅 렌더링
- 16x16 픽셀아트 캐릭터 (Canvas로 직접 그리기)
- 상태별 애니메이션 프레임:
  - `idle`: 2프레임 (숨쉬기 모션)
  - `walking`: 4프레임 (걷기)
  - `fighting`: 3프레임 (공격 모션)
  - `dead`: 1프레임 (쓰러짐)
- 장착 아이템에 따라 외형 변화 (무기 표시 등)

---

## 2. 던전 시스템 (js/game/Dungeon.js)

### 던전 구조
```javascript
export class Dungeon {
    constructor() {
        this.currentFloor = 1;
        this.rooms = [];          // 현재 층의 방 목록
        this.currentRoomIndex = 0;
        this.state = 'exploring'; // 'exploring' | 'combat' | 'boss' | 'clear'
    }

    // 층 생성
    generateFloor(floorNumber) {
        this.currentFloor = floorNumber;
        const roomCount = 3 + Math.floor(floorNumber / 3); // 층↑ → 방↑
        this.rooms = [];

        for (let i = 0; i < roomCount; i++) {
            const isBoss = (i === roomCount - 1) && (floorNumber % 5 === 0);
            this.rooms.push({
                type: isBoss ? 'boss' : 'monster',
                monster: this.generateMonster(floorNumber, isBoss),
                cleared: false,
            });
        }
        this.currentRoomIndex = 0;
    }

    // 몬스터 생성
    generateMonster(floor, isBoss) {
        const scale = Math.pow(CONFIG.BALANCE.MONSTER_SCALE_PER_FLOOR, floor - 1);
        const template = this.pickMonsterTemplate(floor);

        const monster = new Monster(
            template.name,
            Math.floor(template.hp * scale * (isBoss ? CONFIG.BALANCE.BOSS_MULTIPLIER : 1)),
            Math.floor(template.atk * scale * (isBoss ? CONFIG.BALANCE.BOSS_MULTIPLIER : 1)),
            Math.floor(template.def * scale * (isBoss ? 2 : 1)),
            template.drops,
            isBoss
        );
        return monster;
    }

    // 현재 방 진행
    advanceRoom() {
        this.currentRoomIndex++;
        if (this.currentRoomIndex >= this.rooms.length) {
            this.state = 'clear';
            return null; // 층 클리어!
        }
        return this.rooms[this.currentRoomIndex];
    }
}
```

### 던전 렌더링 (던전 캔버스 오른쪽)
- 사이드뷰 스타일 (횡스크롤 형태)
- 배경: 어두운 동굴 느낌 (층마다 테마 변화)
  - 1~5층: 석굴 (회색)
  - 6~10층: 지하 숲 (초록)
  - 11~15층: 용암 동굴 (빨강)
  - 16~20층: 얼음 동굴 (파랑)
  - 21층+: 심연 (보라)
- 영웅이 왼쪽→오른쪽으로 이동
- 몬스터 등장 시 멈추고 전투 돌입

---

## 3. 몬스터 시스템 (js/game/Monster.js + js/data/monsters.js)

### Monster 클래스
```javascript
export class Monster {
    constructor(name, hp, atk, def, drops, isBoss = false) {
        this.name = name;
        this.maxHp = hp;
        this.currentHp = hp;
        this.atk = atk;
        this.def = def;
        this.drops = drops;   // [{type, tierMin, tierMax, chance}]
        this.isBoss = isBoss;

        this.state = 'idle';  // 'idle' | 'attacking' | 'hurt' | 'dead'
    }

    takeDamage(amount) {
        const actual = Math.max(1, amount - this.def);
        this.currentHp -= actual;
        if (this.currentHp <= 0) {
            this.currentHp = 0;
            this.state = 'dead';
        }
        return actual;
    }

    // 전리품 생성
    generateDrops() {
        const items = [];
        for (const drop of this.drops) {
            if (Math.random() < drop.chance) {
                const tier = drop.tierMin + Math.floor(
                    Math.random() * (drop.tierMax - drop.tierMin + 1)
                );
                items.push(new Item(drop.type, tier));
            }
        }
        return items;
    }
}
```

### 몬스터 데이터 (js/data/monsters.js)
```javascript
export const MONSTER_TEMPLATES = [
    // --- 1~5층: 석굴 ---
    {
        name: '슬라임',
        hp: 20, atk: 5, def: 1,
        floors: [1, 5],
        drops: [
            { type: 'sword', tierMin: 1, tierMax: 1, chance: 0.5 },
            { type: 'potion', tierMin: 1, tierMax: 1, chance: 0.3 },
        ]
    },
    {
        name: '박쥐',
        hp: 15, atk: 8, def: 0,
        floors: [1, 5],
        drops: [
            { type: 'spellbook', tierMin: 1, tierMax: 1, chance: 0.4 },
            { type: 'potion', tierMin: 1, tierMax: 1, chance: 0.3 },
        ]
    },
    {
        name: '고블린',
        hp: 30, atk: 7, def: 3,
        floors: [3, 8],
        drops: [
            { type: 'sword', tierMin: 1, tierMax: 2, chance: 0.5 },
            { type: 'shield', tierMin: 1, tierMax: 1, chance: 0.4 },
        ]
    },
    // --- 5층 보스 ---
    {
        name: '거대 슬라임 킹',
        hp: 100, atk: 12, def: 5,
        floors: [5, 5],
        isBoss: true,
        drops: [
            { type: 'sword', tierMin: 2, tierMax: 3, chance: 1.0 },
            { type: 'shield', tierMin: 2, tierMax: 2, chance: 0.8 },
            { type: 'potion', tierMin: 2, tierMax: 2, chance: 1.0 },
        ]
    },
    // --- 6~10층: 지하 숲 ---
    {
        name: '독버섯',
        hp: 40, atk: 12, def: 3,
        floors: [6, 10],
        drops: [
            { type: 'potion', tierMin: 1, tierMax: 2, chance: 0.6 },
            { type: 'spellbook', tierMin: 1, tierMax: 2, chance: 0.4 },
        ]
    },
    {
        name: '트레언트',
        hp: 60, atk: 10, def: 8,
        floors: [6, 10],
        drops: [
            { type: 'shield', tierMin: 1, tierMax: 2, chance: 0.6 },
            { type: 'sword', tierMin: 1, tierMax: 2, chance: 0.3 },
        ]
    },
    // --- 10층 보스 ---
    {
        name: '숲의 수호자',
        hp: 250, atk: 20, def: 10,
        floors: [10, 10],
        isBoss: true,
        drops: [
            { type: 'sword', tierMin: 3, tierMax: 3, chance: 1.0 },
            { type: 'shield', tierMin: 2, tierMax: 3, chance: 0.9 },
            { type: 'spellbook', tierMin: 2, tierMax: 3, chance: 0.8 },
        ]
    },
    // --- 11~15층: 용암 동굴 ---
    {
        name: '화염 도마뱀',
        hp: 70, atk: 22, def: 5,
        floors: [11, 15],
        drops: [
            { type: 'sword', tierMin: 2, tierMax: 3, chance: 0.5 },
            { type: 'spellbook', tierMin: 2, tierMax: 3, chance: 0.4 },
        ]
    },
    {
        name: '골렘',
        hp: 120, atk: 15, def: 15,
        floors: [11, 15],
        drops: [
            { type: 'shield', tierMin: 2, tierMax: 3, chance: 0.7 },
            { type: 'potion', tierMin: 2, tierMax: 3, chance: 0.5 },
        ]
    },
    // --- 15층 보스 ---
    {
        name: '용암 드래곤',
        hp: 600, atk: 35, def: 18,
        floors: [15, 15],
        isBoss: true,
        drops: [
            { type: 'sword', tierMin: 3, tierMax: 4, chance: 1.0 },
            { type: 'shield', tierMin: 3, tierMax: 4, chance: 1.0 },
            { type: 'spellbook', tierMin: 3, tierMax: 4, chance: 0.9 },
        ]
    },
];
```

### 몬스터 렌더링
- 각 몬스터 타입별 Canvas 픽셀아트 draw 함수
- 보스는 일반 몬스터의 2배 크기
- 상태별 간단 애니메이션 (idle 흔들림, 피격 시 깜빡임, 사망 시 페이드아웃)

---

## 4. 전투 시스템 (js/game/Combat.js)

### 전투 흐름
```
몬스터 조우 → 전투 시작 → (영웅 공격 → 몬스터 공격) 반복 → 승리/패배
```

### Combat 클래스
```javascript
export class Combat {
    constructor() {
        this.isActive = false;
        this.hero = null;
        this.monster = null;
        this.turnTimer = 0;
        this.turnInterval = 1.0; // 1초마다 턴 진행
        this.log = [];           // 전투 로그
        this.phase = 'idle';     // 'idle' | 'hero_attack' | 'monster_attack' | 'result'
    }

    start(hero, monster) {
        this.isActive = true;
        this.hero = hero;
        this.monster = monster;
        this.turnTimer = 0;
        this.log = [];
        this.phase = 'hero_attack';
        hero.state = 'fighting';
        monster.state = 'idle';
    }

    update(dt) {
        if (!this.isActive) return null;

        this.turnTimer += dt;
        if (this.turnTimer < this.turnInterval) return null;
        this.turnTimer = 0;

        if (this.phase === 'hero_attack') {
            // 영웅 공격
            const damage = this.monster.takeDamage(this.hero.totalAtk);
            this.log.push(`영웅이 ${this.monster.name}에게 ${damage} 데미지!`);

            if (this.monster.currentHp <= 0) {
                return this.victory();
            }
            this.phase = 'monster_attack';

        } else if (this.phase === 'monster_attack') {
            // 몬스터 공격
            const damage = this.hero.takeDamage(this.monster.atk);
            this.log.push(`${this.monster.name}이(가) 영웅에게 ${damage} 데미지!`);

            // HP 30% 이하면 자동 물약 사용
            if (this.hero.currentHp < this.hero.maxHp * 0.3) {
                if (this.hero.usePotion()) {
                    this.log.push('물약 사용! HP 회복!');
                }
            }

            if (this.hero.currentHp <= 0) {
                return this.defeat();
            }
            this.phase = 'hero_attack';
        }

        return null;
    }

    victory() {
        this.isActive = false;
        this.hero.state = 'idle';

        // 전리품 생성
        const drops = this.monster.generateDrops();

        // 경험치 획득
        const exp = this.monster.maxHp + this.monster.atk * 2;
        const leveledUp = this.hero.gainExp(exp);

        return {
            result: 'victory',
            drops: drops,
            exp: exp,
            leveledUp: leveledUp,
        };
    }

    defeat() {
        this.isActive = false;
        return {
            result: 'defeat',
        };
    }
}
```

### 전투 연출
- **영웅 공격 모션**: 앞으로 돌진 → 무기 휘두름 → 원위치
- **몬스터 피격**: 빨간 깜빡임 + 데미지 숫자 팝업
- **몬스터 공격 모션**: 앞으로 돌진 → 타격 → 원위치
- **영웅 피격**: 빨간 깜빡임 + 화면 살짝 흔들림
- **승리**: 몬스터 폭발 파티클 + 아이템 드롭 애니메이션
- **패배**: 화면 어두워짐 + "Game Over" 텍스트

### 데미지 팝업 시스템
```javascript
// 전투 중 데미지 숫자가 위로 떠오르며 사라짐
class DamagePopup {
    constructor(x, y, amount, color) {
        this.x = x;
        this.y = y;
        this.amount = amount;
        this.color = color; // 영웅 데미지: 빨강, 몬스터 데미지: 흰색
        this.life = 1.0;
        this.vy = -60; // 위로 떠오름
    }

    update(dt) {
        this.y += this.vy * dt;
        this.life -= dt * 1.5;
        return this.life > 0;
    }
}
```

---

## 5. 자동 탐험 로직

### 탐험 흐름
```javascript
// Game.js에서의 던전 업데이트 로직 (Team A의 Game.js와 통합)
updateDungeon(dt) {
    if (this.dungeon.state === 'exploring') {
        // 영웅 이동 (오른쪽으로)
        this.hero.x += 60 * dt; // 초당 60px 이동
        this.hero.state = 'walking';

        // 다음 방에 도달?
        const nextRoom = this.dungeon.rooms[this.dungeon.currentRoomIndex];
        if (this.hero.x >= nextRoom.x) {
            // 몬스터 조우!
            this.dungeon.state = 'combat';
            this.combat.start(this.hero, nextRoom.monster);
        }
    }

    if (this.dungeon.state === 'combat') {
        const result = this.combat.update(dt);
        if (result) {
            if (result.result === 'victory') {
                // 전리품을 머지 그리드에 추가
                for (const item of result.drops) {
                    this.mergeGrid.addItem(item);
                }
                // 다음 방으로
                const nextRoom = this.dungeon.advanceRoom();
                if (!nextRoom) {
                    // 층 클리어! 다음 층 생성
                    this.dungeon.generateFloor(this.dungeon.currentFloor + 1);
                    this.hero.x = 0;
                }
                this.dungeon.state = 'exploring';
            } else {
                // 패배 → 게임오버
                this.state = 'gameover';
            }
        }
    }
}
```

---

## 6. 담당 파일 목록

| 파일 | 설명 | 우선순위 |
|------|------|----------|
| `js/game/Hero.js` | 영웅 클래스 | Phase 2 |
| `js/game/Monster.js` | 몬스터 클래스 | Phase 3 |
| `js/game/Dungeon.js` | 던전 생성 & 관리 | Phase 3 |
| `js/game/Combat.js` | 전투 시스템 | Phase 4 |
| `js/data/monsters.js` | 몬스터 데이터 | Phase 3 |

---

## 7. 다른 팀과의 인터페이스

### → Team A에 제공
- `Combat` 전투 결과 → `MergeGrid.addItem()` 호출
- `Hero.tryEquip()` — 머지 결과물 자동 장착

### → Team C에 제공
- `Hero` 상태 (HP, 스탯, 레벨) → HUD 표시
- `Combat.log` — 전투 로그 텍스트
- `Dungeon.currentFloor` — 층수 표시
- 전투 결과 이벤트 → 사운드 트리거

### ← Team A로부터 필요
- `MergeGrid.onMerge` 콜백 연결 → 머지 결과 아이템으로 `Hero.tryEquip()` 호출
- `Item` 클래스 사용
- `Renderer` 클래스 사용
- `CONFIG` 상수 사용

### ← Team C로부터 필요
- 게임 시작/재시작 시 Hero, Dungeon 초기화 호출
- 세이브 데이터에서 Hero, Dungeon 상태 복원
