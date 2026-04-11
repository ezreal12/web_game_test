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
