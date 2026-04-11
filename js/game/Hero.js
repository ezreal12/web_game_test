/**
 * Team B: 영웅 클래스
 * 영웅 스탯, 장비, 경험치, 물약 관리
 */

import { CONFIG } from '../data/config.js';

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
