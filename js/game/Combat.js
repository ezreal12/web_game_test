/**
 * Team B: 전투 시스템
 * 턴제 전투 로직 (영웅 vs 몬스터)
 */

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
