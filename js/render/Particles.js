export class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    emit(x, y, type, count = 10) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 200,
                vy: (Math.random() - 0.5) * 200,
                life: 1.0,        // 1.0 → 0.0으로 감소
                decay: 0.5 + Math.random() * 1.5,
                color: this.getColor(type),
                size: 2 + Math.random() * 4,
                type: type
            });
        }
    }

    getColor(type) {
        switch (type) {
            case 'merge':
                return '#4ecca3';  // 초록 (머지)
            case 'levelup':
                return '#ffd700';  // 금색 (레벨업)
            case 'drop':
                return '#888888';  // 회색 (드롭)
            case 'hit':
                return '#e74c3c';  // 빨강 (피격)
            default:
                return '#ffffff';
        }
    }

    update(dt) {
        this.particles = this.particles.filter(p => {
            p.x += p.vx * dt;
            p.y += p.vy * dt;
            p.vy += 100 * dt; // 중력
            p.life -= p.decay * dt;
            return p.life > 0;
        });
    }

    render(ctx) {
        ctx.save();
        for (const p of this.particles) {
            ctx.fillStyle = p.color;
            ctx.globalAlpha = p.life * 0.8;
            ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        }
        ctx.globalAlpha = 1.0;
        ctx.restore();
    }

    clear() {
        this.particles = [];
    }
}
