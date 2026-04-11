import { CONFIG } from '../data/config.js';
import { Renderer } from '../render/Renderer.js';
import { MergeGrid } from './MergeGrid.js';
import { ParticleSystem } from '../render/Particles.js';
import { Item } from './Item.js';

export class Game {
    constructor() {
        this.state = 'initializing'; // 'initializing' | 'playing' | 'paused' | 'gameover'
        this.mergeRenderer = null;
        this.dungeonRenderer = null;
        this.mergeGrid = null;
        this.particleSystem = null;

        // 게임 상태
        this.currentFloor = 1;
        this.totalKills = 0;
        this.bestFloor = 0;
        this.playTime = 0;

        // Team B와의 인터페이스
        this.hero = null;      // Hero 인스턴스 (Team B에서 제공)
        this.dungeon = null;   // Dungeon 인스턴스 (Team B에서 제공)
        this.combat = null;    // Combat 인스턴스 (Team B에서 제공)

        // Team C와의 인터페이스
        this.hud = null;       // HUD 인스턴스 (Team C에서 제공)
        this.menuScreen = null; // MenuScreen 인스턴스 (Team C에서 제공)
        this.audioManager = null; // AudioManager 인스턴스 (Team C에서 제공)
    }

    async init() {
        try {
            // 렌더러 초기화
            this.mergeRenderer = new Renderer('merge-canvas');
            this.dungeonRenderer = new Renderer('dungeon-canvas');

            // 머지 그리드 초기화
            this.mergeGrid = new MergeGrid(this.mergeRenderer);
            this.mergeGrid.onMerge = (item, row, col) => this.onMergeOccurred(item, row, col);

            // 파티클 시스템 초기화
            this.particleSystem = new ParticleSystem();

            // 테스트용 샘플 아이템 추가
            this.mergeGrid.addItem(new Item('sword', 1));
            this.mergeGrid.addItem(new Item('shield', 1));
            this.mergeGrid.addItem(new Item('potion', 1));
            this.mergeGrid.addItem(new Item('spellbook', 1));

            this.state = 'playing';
            console.log('Game initialized successfully');
        } catch (error) {
            console.error('Failed to initialize game:', error);
            throw error;
        }
    }

    update(dt) {
        if (this.state !== 'playing') return;

        this.playTime += dt;
        this.particleSystem.update(dt);

        // Team B의 업데이트 (향후 구현)
        // if (this.dungeon) this.updateDungeon(dt);
        // if (this.combat) this.updateCombat(dt);
        // if (this.hero) this.updateHero(dt);

        // Team C의 업데이트 (향후 구현)
        // if (this.hud) this.hud.update(dt);
    }

    render() {
        // 머지 패널 렌더링
        this.mergeGrid.render();
        this.particleSystem.render(this.mergeRenderer.ctx);

        // 던전 패널 렌더링 (임시: 빈 캔버스)
        this.dungeonRenderer.clear(CONFIG.COLORS.BG);
        this.dungeonRenderer.drawText('Dungeon (Team B)', 10, 10, 14, CONFIG.COLORS.TEXT);

        // Team B 렌더링 (향후 구현)
        // if (this.hero) this.renderHero();
        // if (this.dungeon) this.renderDungeon();
        // if (this.combat) this.renderCombat();

        // Team C 렌더링 (향후 구현)
        // if (this.hud) this.hud.render(this.dungeonRenderer.ctx, { hero: this.hero, dungeon: this.dungeon });
        // if (this.menuScreen) this.menuScreen.render(this.dungeonRenderer.ctx);
    }

    onMergeOccurred(newItem, row, col) {
        // 파티클 이펙트
        const pos = this.mergeGrid.gridToPixel(row, col);
        const screenPos = {
            x: pos.x + this.mergeRenderer.canvas.getBoundingClientRect().left,
            y: pos.y + this.mergeRenderer.canvas.getBoundingClientRect().top
        };
        this.particleSystem.emit(pos.x, pos.y, 'merge', 20);

        // Team B의 Hero 장비 업데이트 (향후 구현)
        // if (this.hero) this.hero.tryEquip(newItem);

        // Team C의 사운드 (향후 구현)
        // if (this.audioManager) this.audioManager.playMerge();

        console.log(`Item merged: ${newItem.type} tier ${newItem.tier}`);
    }

    togglePause() {
        if (this.state === 'playing') {
            this.state = 'paused';
        } else if (this.state === 'paused') {
            this.state = 'playing';
        }
    }

    gameOver() {
        this.state = 'gameover';
        this.bestFloor = Math.max(this.bestFloor, this.currentFloor);
    }

    restart() {
        this.state = 'initializing';
        this.currentFloor = 1;
        this.totalKills = 0;
        this.playTime = 0;
        this.mergeGrid.grid = Array(5).fill(null).map(() => Array(5).fill(null));
        this.particleSystem.clear();
        return this.init();
    }

    getState() {
        return {
            version: 1,
            timestamp: Date.now(),
            state: this.state,
            currentFloor: this.currentFloor,
            totalKills: this.totalKills,
            bestFloor: this.bestFloor,
            playTime: this.playTime,
            grid: this.mergeGrid.getGridState(),
            // Team B 상태 (향후)
            // hero: { ... },
            // dungeon: { ... },
            // Team C 상태 (향후)
            // hud: { ... },
        };
    }

    setState(saveData) {
        if (!saveData) return;

        this.state = saveData.state || 'playing';
        this.currentFloor = saveData.currentFloor || 1;
        this.totalKills = saveData.totalKills || 0;
        this.bestFloor = saveData.bestFloor || 0;
        this.playTime = saveData.playTime || 0;

        if (saveData.grid) {
            this.mergeGrid.setGridState(saveData.grid);
        }

        // Team B 상태 복원 (향후)
        // Team C 상태 복원 (향후)
    }
}
