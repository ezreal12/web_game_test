/**
 * Team C: 메뉴 시스템
 * 타이틀, 게임오버, 일시정지 화면
 */

import { Storage } from '../utils/storage.js';

export class MenuScreen {
    constructor(renderer) {
        this.renderer = renderer;
        this.currentScreen = null;
        this.buttons = [];
        this.selectedButton = 0;
        this.data = {};
    }

    show(screen, data = {}) {
        this.currentScreen = screen;
        this.data = data;
        this.buildButtons(screen);
        this.selectedButton = 0;
    }

    hide() {
        this.currentScreen = null;
        this.buttons = [];
    }

    buildButtons(screen) {
        this.buttons = [];
        if (screen === 'title') {
            this.buttons.push({ text: '새 게임 시작', action: 'new_game' });
            if (Storage.hasSave()) {
                this.buttons.push({ text: '이어하기', action: 'continue' });
            }
        } else if (screen === 'gameover') {
            this.buttons.push({ text: '다시 시작', action: 'restart' });
            this.buttons.push({ text: '타이틀로', action: 'to_title' });
        } else if (screen === 'pause') {
            this.buttons.push({ text: '계속하기', action: 'resume' });
            this.buttons.push({ text: '저장하기', action: 'save' });
            this.buttons.push({ text: '타이틀로', action: 'to_title' });
        }
    }

    handleClick(x, y) {
        for (const btn of this.buttons) {
            if (this.isInsideButton(x, y, btn)) {
                return btn.action;
            }
        }
        return null;
    }

    isInsideButton(x, y, btn) {
        const ctx = this.renderer.ctx;
        const centerX = ctx.canvas.width / 2;
        const buttonStartY = ctx.canvas.height / 2 - this.buttons.length * 20;
        const index = this.buttons.indexOf(btn);
        const buttonY = buttonStartY + index * 50;

        const buttonWidth = 150;
        const buttonHeight = 40;

        return x >= centerX - buttonWidth / 2 &&
               x <= centerX + buttonWidth / 2 &&
               y >= buttonY &&
               y <= buttonY + buttonHeight;
    }

    render(ctx) {
        if (!this.currentScreen) return;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        if (this.currentScreen === 'title') {
            this.drawTitleScreen(ctx);
        } else if (this.currentScreen === 'gameover') {
            this.drawGameOverScreen(ctx);
        } else if (this.currentScreen === 'pause') {
            this.drawPauseScreen(ctx);
        }
    }

    drawTitleScreen(ctx) {
        const centerX = ctx.canvas.width / 2;
        const centerY = ctx.canvas.height / 2;

        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 32px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('⚔️ 머지 던전 ⚔️', centerX, centerY - 80);

        ctx.fillStyle = '#aaa';
        ctx.font = 'bold 20px monospace';
        ctx.fillText('MERGE DUNGEON', centerX, centerY - 50);

        this.drawButtons(ctx, centerY - 20);

        const bestFloor = Storage.getBestFloor();
        ctx.fillStyle = '#4ecca3';
        ctx.font = '16px monospace';
        ctx.fillText(`Best: ${bestFloor}층`, centerX, centerY + 80);
    }

    drawGameOverScreen(ctx) {
        const centerX = ctx.canvas.width / 2;
        const centerY = ctx.canvas.height / 2;

        ctx.fillStyle = '#e74c3c';
        ctx.font = 'bold 40px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('GAME OVER', centerX, centerY - 80);

        ctx.fillStyle = '#fff';
        ctx.font = '14px monospace';
        let yPos = centerY - 30;

        const floor = this.data.floor || 0;
        const kills = this.data.kills || 0;
        const bestItem = this.data.bestItem || 'N/A';

        ctx.fillText(`도달 층: ${floor}층`, centerX, yPos);
        yPos += 30;
        ctx.fillText(`처치 몬스터: ${kills}마리`, centerX, yPos);
        yPos += 30;
        ctx.fillText(`최고 아이템: ${bestItem}`, centerX, yPos);

        this.drawButtons(ctx, centerY + 40);
    }

    drawPauseScreen(ctx) {
        const centerX = ctx.canvas.width / 2;
        const centerY = ctx.canvas.height / 2;

        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 32px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('⏸️ 일시정지', centerX, centerY - 80);

        this.drawButtons(ctx, centerY - 20);
    }

    drawButtons(ctx, startY) {
        const centerX = ctx.canvas.width / 2;
        const buttonWidth = 150;
        const buttonHeight = 40;
        const spacing = 50;

        for (let i = 0; i < this.buttons.length; i++) {
            const btn = this.buttons[i];
            const buttonX = centerX - buttonWidth / 2;
            const buttonY = startY + i * spacing;

            const isSelected = i === this.selectedButton;

            ctx.fillStyle = isSelected ? '#4ecca3' : '#333';
            ctx.fillRect(buttonX, buttonY, buttonWidth, buttonHeight);

            ctx.strokeStyle = isSelected ? '#fff' : '#666';
            ctx.lineWidth = 2;
            ctx.strokeRect(buttonX, buttonY, buttonWidth, buttonHeight);

            ctx.fillStyle = isSelected ? '#000' : '#fff';
            ctx.font = '14px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(btn.text, centerX, buttonY + buttonHeight / 2 + 5);
        }
    }

    handleKeyDown(key) {
        if (!this.currentScreen) return null;

        if (key === 'ArrowUp') {
            this.selectedButton = (this.selectedButton - 1 + this.buttons.length) % this.buttons.length;
        } else if (key === 'ArrowDown') {
            this.selectedButton = (this.selectedButton + 1) % this.buttons.length;
        } else if (key === 'Enter') {
            return this.buttons[this.selectedButton]?.action || null;
        }
        return null;
    }
}
