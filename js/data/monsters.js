/**
 * Team B: 몬스터 데이터
 * 층별 몬스터 템플릿 정의
 */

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
