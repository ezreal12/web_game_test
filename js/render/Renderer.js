export class Renderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) {
            throw new Error(`Canvas with id '${canvasId}' not found`);
        }
        this.ctx = this.canvas.getContext('2d');
        this.resize();

        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = this.canvas.clientWidth;
        this.canvas.height = this.canvas.clientHeight;
        this.setPixelArt(true);
    }

    clear(color = null) {
        if (color) {
            this.ctx.fillStyle = color;
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        } else {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }

    // 픽셀아트 스타일 렌더링 (이미지 스무딩 OFF)
    setPixelArt(enabled) {
        this.ctx.imageSmoothingEnabled = !enabled;
    }

    drawRect(x, y, w, h, color, fill = true) {
        this.ctx.fillStyle = color;
        if (fill) {
            this.ctx.fillRect(x, y, w, h);
        } else {
            this.ctx.strokeStyle = color;
            this.ctx.strokeRect(x, y, w, h);
        }
    }

    drawCircle(x, y, radius, color, fill = true) {
        this.ctx.fillStyle = color;
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        if (fill) {
            this.ctx.fill();
        } else {
            this.ctx.stroke();
        }
    }

    drawText(text, x, y, size, color, align = 'left') {
        this.ctx.fillStyle = color;
        this.ctx.font = `${size}px monospace`;
        this.ctx.textAlign = align;
        this.ctx.textBaseline = 'top';
        this.ctx.fillText(text, x, y);
    }

    drawSprite(spriteData, x, y, scale = 1) {
        // spriteData: { draw: (ctx, x, y, scale) => void }
        if (spriteData && spriteData.draw) {
            spriteData.draw(this.ctx, x, y, scale);
        }
    }

    save() {
        this.ctx.save();
    }

    restore() {
        this.ctx.restore();
    }

    translate(x, y) {
        this.ctx.translate(x, y);
    }

    rotate(angle) {
        this.ctx.rotate(angle);
    }

    scale(x, y) {
        this.ctx.scale(x, y);
    }

    setAlpha(alpha) {
        this.ctx.globalAlpha = alpha;
    }

    resetAlpha() {
        this.ctx.globalAlpha = 1.0;
    }
}
