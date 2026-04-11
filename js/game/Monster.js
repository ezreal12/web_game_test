/**
 * Team B: 몬스터 클래스
 * 몬스터 스탯, 데미지, 드롭 로직
 */

import { Item } from './Item.js';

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
