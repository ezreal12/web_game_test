/**
 * Team C: 세이브/로드 시스템
 * localStorage를 사용하여 게임 상태 관리
 */

const SAVE_KEY = 'merge_dungeon_save';

export class Storage {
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

    static getBestFloor() {
        const data = this.load();
        return data?.stats?.bestFloor || 0;
    }
}
