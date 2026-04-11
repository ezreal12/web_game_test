export class SpriteSheet {
    // 티어별 색상: 1성(회색), 2성(초록), 3성(파랑), 4성(보라), 5성(주황)
    static getTierColor(tier) {
        const colors = ['#888888', '#4ecca3', '#48ccff', '#a855f7', '#ff8844'];
        return colors[Math.max(0, Math.min(4, tier - 1))];
    }

    static drawSword(ctx, x, y, size, tier) {
        const color = SpriteSheet.getTierColor(tier);
        ctx.fillStyle = color;
        // 칼날
        ctx.fillRect(x + size * 0.45, y + size * 0.1, size * 0.1, size * 0.5);
        // 가드
        ctx.fillRect(x + size * 0.3, y + size * 0.55, size * 0.4, size * 0.08);
        // 손잡이
        ctx.fillRect(x + size * 0.43, y + size * 0.6, size * 0.14, size * 0.25);
    }

    static drawShield(ctx, x, y, size, tier) {
        const color = SpriteSheet.getTierColor(tier);
        ctx.fillStyle = color;
        // 방패 형태 (둥근 직사각형)
        ctx.beginPath();
        ctx.moveTo(x + size * 0.25, y + size * 0.15);
        ctx.lineTo(x + size * 0.75, y + size * 0.15);
        ctx.quadraticCurveTo(x + size * 0.85, y + size * 0.5, x + size * 0.5, y + size * 0.8);
        ctx.quadraticCurveTo(x + size * 0.15, y + size * 0.5, x + size * 0.25, y + size * 0.15);
        ctx.fill();

        // 중앙 장식
        ctx.fillStyle = '#fff';
        ctx.fillRect(x + size * 0.4, y + size * 0.3, size * 0.2, size * 0.3);
    }

    static drawPotion(ctx, x, y, size, tier) {
        const color = SpriteSheet.getTierColor(tier);
        ctx.fillStyle = color;
        // 병 몸통
        ctx.fillRect(x + size * 0.35, y + size * 0.3, size * 0.3, size * 0.35);
        // 병 목
        ctx.fillRect(x + size * 0.42, y + size * 0.15, size * 0.16, size * 0.15);
        // 병 뚜껑
        ctx.fillStyle = '#ffa500';
        ctx.fillRect(x + size * 0.4, y + size * 0.1, size * 0.2, size * 0.1);
        // 액체 (반짝임)
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.5;
        ctx.fillRect(x + size * 0.38, y + size * 0.45, size * 0.24, size * 0.15);
        ctx.globalAlpha = 1.0;
    }

    static drawSpellbook(ctx, x, y, size, tier) {
        const color = SpriteSheet.getTierColor(tier);
        ctx.fillStyle = color;
        // 책 표지
        ctx.fillRect(x + size * 0.25, y + size * 0.2, size * 0.5, size * 0.6);
        // 책 중앙 라인
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x + size * 0.5, y + size * 0.2);
        ctx.lineTo(x + size * 0.5, y + size * 0.8);
        ctx.stroke();
        // 책 내용 (점들)
        ctx.fillStyle = '#fff';
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 2; j++) {
                ctx.fillRect(
                    x + size * (0.3 + j * 0.2),
                    y + size * (0.35 + i * 0.15),
                    size * 0.08,
                    size * 0.08
                );
            }
        }
    }

    static drawItem(ctx, x, y, size, itemType, tier) {
        switch (itemType) {
            case 'sword':
                return SpriteSheet.drawSword(ctx, x, y, size, tier);
            case 'shield':
                return SpriteSheet.drawShield(ctx, x, y, size, tier);
            case 'potion':
                return SpriteSheet.drawPotion(ctx, x, y, size, tier);
            case 'spellbook':
                return SpriteSheet.drawSpellbook(ctx, x, y, size, tier);
            default:
                // 기본 사각형
                ctx.fillStyle = SpriteSheet.getTierColor(tier);
                ctx.fillRect(x, y, size, size);
        }
    }
}
