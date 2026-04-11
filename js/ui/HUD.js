/**
 * Team C: HUD 시스템
 * 체력바, 스탯, 층수, 전투 로그 표시
 */

import { CONFIG } from '../data/config.js';

export class HUD {
    constructor(renderer) {
        this.renderer = renderer;
        this.combatLog = [];
        this.maxLogLines = 4;
        this.notifications = [];
    }

    update(dt) {
        this.notifications = this.notifications.filter(n => {
            n.life -= dt;
            return n.life > 0;
        });
    }

    render(ctx, gameState) {
        if (!gameState) return;
        this.drawTopBar(ctx, gameState);
        this.drawHeroStats(ctx, gameState.hero);
        this.drawCombatLog(ctx);
        this.drawNotifications(ctx);
    }

    drawTopBar(ctx, gameState) {
        const barHeight = 30;
        const padding = 10;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(0, 0, ctx.canvas.width, barHeight);

        const hpX = padding;
        const hpY = padding / 2;
        const hpWidth = 150;
        const hpHeight = barHeight - padding;

        ctx.fillStyle = CONFIG.COLORS.TEXT;
        ctx.font = '12px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('❤️ HP', hpX, hpY + hpHeight - 3);

        this.drawHpBar(ctx, hpX + 35, hpY + 2, hpWidth, hpHeight - 4,
            gameState.hero.currentHp, gameState.hero.maxHp);

        const floorX = hpX + hpWidth + 50;
        ctx.fillStyle = CONFIG.COLORS.TEXT;
        ctx.textAlign = 'left';
        ctx.fillText(`🏰 ${gameState.dungeon.currentFloor}층`, floorX, hpY + hpHeight - 3);

        const goldX = floorX + 80;
        ctx.fillText('💰 Gold', goldX, hpY + hpHeight - 3);

        const levelX = goldX + 80;
        ctx.fillText(`⭐ Lv.${gameState.hero.level}`, levelX, hpY + hpHeight - 3);
    }

    drawHpBar(ctx, x, y, width, height, current, max) {
        const ratio = Math.max(0, Math.min(1, current / max));

        ctx.fillStyle = CONFIG.COLORS.HP_BG || '#555';
        ctx.fillRect(x, y, width, height);

        ctx.fillStyle = ratio > 0.5 ? '#4ecca3' :
                        ratio > 0.2 ? '#ffa502' : '#e74c3c';
        ctx.fillRect(x, y, width * ratio, height);

        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, width, height);

        ctx.fillStyle = '#fff';
        ctx.font = `${height - 2}px monospace`;
        ctx.textAlign = 'center';
        ctx.fillText(`${Math.ceil(current)}/${max}`, x + width / 2, y + height - 3);
    }

    drawHeroStats(ctx, hero) {
        const panelX = 10;
        const panelY = 45;
        const panelWidth = 120;
        const panelHeight = 90;
        const padding = 5;
        const lineHeight = 16;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(panelX, panelY, panelWidth, panelHeight);

        ctx.strokeStyle = CONFIG.COLORS.MERGE_HIGHLIGHT || '#4ecca3';
        ctx.lineWidth = 1;
        ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);

        ctx.fillStyle = CONFIG.COLORS.TEXT;
        ctx.font = '11px monospace';
        ctx.textAlign = 'left';

        let yPos = panelY + padding + lineHeight;

        ctx.fillText(`⚔️ ATK: ${hero.totalAtk}`, panelX + padding, yPos);
        yPos += lineHeight;

        ctx.fillText(`🛡️ DEF: ${hero.totalDef}`, panelX + padding, yPos);
        yPos += lineHeight;

        const magicAtk = hero.equipment.accessory?.stats.magic || 0;
        ctx.fillText(`📖 MAG: ${magicAtk}`, panelX + padding, yPos);
        yPos += lineHeight;

        ctx.fillText(`🧪 ${hero.potions.length}개`, panelX + padding, yPos);
    }

    drawCombatLog(ctx) {
        if (this.combatLog.length === 0) return;

        const panelX = ctx.canvas.width - 250;
        const panelY = ctx.canvas.height - 100;
        const panelWidth = 240;
        const panelHeight = 90;
        const padding = 5;
        const lineHeight = 14;

        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(panelX, panelY, panelWidth, panelHeight);

        ctx.strokeStyle = CONFIG.COLORS.MERGE_HIGHLIGHT || '#4ecca3';
        ctx.lineWidth = 1;
        ctx.strokeRect(panelX, panelY, panelWidth, panelHeight);

        ctx.fillStyle = CONFIG.COLORS.TEXT;
        ctx.font = '10px monospace';
        ctx.textAlign = 'left';

        let yPos = panelY + padding + lineHeight;
        for (let i = 0; i < Math.min(this.combatLog.length, this.maxLogLines); i++) {
            const log = this.combatLog[this.combatLog.length - 1 - i];
            ctx.fillText(log, panelX + padding, yPos);
            yPos += lineHeight;
        }
    }

    drawNotifications(ctx) {
        ctx.font = '14px monospace';
        ctx.textAlign = 'center';

        for (const notif of this.notifications) {
            const alpha = Math.max(0, notif.life / 2.0);
            ctx.globalAlpha = alpha;

            ctx.fillStyle = notif.color;
            const x = ctx.canvas.width / 2;
            const y = 150 + notif.y;
            ctx.fillText(notif.text, x, y);

            notif.y -= 30 * (1 - alpha);
            ctx.globalAlpha = 1;
        }
    }

    addNotification(text, color = '#ffd700') {
        this.notifications.push({
            text,
            color,
            life: 2.0,
            y: 0,
        });
    }

    addLog(text) {
        this.combatLog.push(text);
        if (this.combatLog.length > this.maxLogLines) {
            this.combatLog.shift();
        }
    }
}
