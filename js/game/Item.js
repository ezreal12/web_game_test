import { ITEM_DATA } from '../data/items.js';

export class Item {
    constructor(type, tier = 1) {
        this.type = type;   // 'sword' | 'shield' | 'potion' | 'spellbook'
        this.tier = tier;   // 1 ~ 5
        this.stats = Item.getStats(type, tier);
    }

    static merge(a, b) {
        if (a.type !== b.type || a.tier !== b.tier) {
            return null;
        }
        if (a.tier >= 5) {
            return null; // 최대 티어는 합치지 못함
        }
        return new Item(a.type, a.tier + 1);
    }

    static getStats(type, tier) {
        const itemData = ITEM_DATA[type];
        if (!itemData || !itemData.tiers[tier]) {
            console.warn(`Unknown item: ${type} tier ${tier}`);
            return {};
        }
        return itemData.tiers[tier];
    }

    getName() {
        return ITEM_DATA[this.type]?.name || 'Unknown';
    }

    getIcon() {
        return ITEM_DATA[this.type]?.icon || 'unknown';
    }
}
