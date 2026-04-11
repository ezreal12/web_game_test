/**
 * Team C: 화면 흔들림 효과
 */

export class ScreenShake {
    constructor() {
        this.intensity = 0;
        this.duration = 0;
        this.offsetX = 0;
        this.offsetY = 0;
    }

    trigger(intensity = 5, duration = 0.3) {
        this.intensity = intensity;
        this.duration = duration;
    }

    update(dt) {
        if (this.duration <= 0) {
            this.offsetX = 0;
            this.offsetY = 0;
            return;
        }

        this.duration -= dt;
        this.offsetX = (Math.random() - 0.5) * this.intensity * 2;
        this.offsetY = (Math.random() - 0.5) * this.intensity * 2;
        this.intensity *= 0.95;
    }

    apply(ctx) {
        ctx.translate(this.offsetX, this.offsetY);
    }

    restore(ctx) {
        ctx.translate(-this.offsetX, -this.offsetY);
    }

    isActive() {
        return this.duration > 0;
    }
}
