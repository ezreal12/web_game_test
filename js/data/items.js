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
