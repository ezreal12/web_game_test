import { CONFIG } from '../data/config.js';
import { SpriteSheet } from '../render/SpriteSheet.js';
import { Item } from './Item.js';

export class MergeGrid {
    constructor(renderer) {
        this.grid = Array(5).fill(null).map(() => Array(5).fill(null));
        this.renderer = renderer;
        this.dragging = null;      // 현재 드래그 중인 아이템 {item, row, col}
        this.dragFrom = null;      // 원래 위치 {row, col}
        this.dragCurrentPos = null; // 현재 드래그 위치 {x, y}
        this.highlightCell = null; // 머지 가능한 셀 {row, col}

        this.cellSize = 0;
        this.offsetX = 0;
        this.offsetY = 0;

        this.onMerge = null; // 콜백: (newItem, row, col) => void

        this.setupInput();
        this.calculateLayout();
        window.addEventListener('resize', () => this.calculateLayout());
    }

    calculateLayout() {
        const padding = CONFIG.CELL_PADDING;
        const gridSize = CONFIG.GRID_SIZE;

        const availableWidth = this.renderer.canvas.width - padding * 2;
        const availableHeight = this.renderer.canvas.height - padding * 2;

        this.cellSize = Math.min(
            Math.floor(availableWidth / gridSize),
            Math.floor(availableHeight / gridSize)
        );

        const gridWidth = this.cellSize * gridSize;
        const gridHeight = this.cellSize * gridSize;

        this.offsetX = (this.renderer.canvas.width - gridWidth) / 2;
        this.offsetY = (this.renderer.canvas.height - gridHeight) / 2;
    }

    setupInput() {
        const canvas = this.renderer.canvas;
        canvas.addEventListener('mousedown', (e) => this.onPointerDown(e));
        canvas.addEventListener('mousemove', (e) => this.onPointerMove(e));
        canvas.addEventListener('mouseup', (e) => this.onPointerUp(e));
        canvas.addEventListener('mouseleave', (e) => this.onPointerUp(e));

        // 터치 이벤트 (모바일)
        canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (e.touches.length > 0) this.onPointerDown(e.touches[0]);
        });
        canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (e.touches.length > 0) this.onPointerMove(e.touches[0]);
        });
        canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.onPointerUp(e);
        });
    }

    pixelToGrid(px, py) {
        const col = Math.floor((px - this.offsetX) / this.cellSize);
        const row = Math.floor((py - this.offsetY) / this.cellSize);

        if (row < 0 || row >= CONFIG.GRID_SIZE || col < 0 || col >= CONFIG.GRID_SIZE) {
            return null;
        }
        return { row, col };
    }

    gridToPixel(row, col) {
        const x = this.offsetX + col * this.cellSize + this.cellSize / 2;
        const y = this.offsetY + row * this.cellSize + this.cellSize / 2;
        return { x, y };
    }

    onPointerDown(event) {
        const rect = this.renderer.canvas.getBoundingClientRect();
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;

        const cell = this.pixelToGrid(px, py);
        if (!cell) return;

        const item = this.grid[cell.row][cell.col];
        if (item) {
            this.dragging = { item, row: cell.row, col: cell.col };
            this.dragFrom = { row: cell.row, col: cell.col };
            this.dragCurrentPos = { x: px, y: py };
        }
    }

    onPointerMove(event) {
        if (!this.dragging) return;

        const rect = this.renderer.canvas.getBoundingClientRect();
        const px = event.clientX - rect.left;
        const py = event.clientY - rect.top;

        this.dragCurrentPos = { x: px, y: py };

        const cell = this.pixelToGrid(px, py);
        if (cell) {
            const otherItem = this.grid[cell.row][cell.col];
            if (otherItem && this.canMerge(this.dragging.item, otherItem)) {
                this.highlightCell = cell;
            } else {
                this.highlightCell = null;
            }
        } else {
            this.highlightCell = null;
        }
    }

    onPointerUp(event) {
        if (!this.dragging || !this.dragCurrentPos) {
            this.dragging = null;
            this.dragFrom = null;
            this.dragCurrentPos = null;
            this.highlightCell = null;
            return;
        }

        const rect = this.renderer.canvas.getBoundingClientRect();
        const px = this.dragCurrentPos.x;
        const py = this.dragCurrentPos.y;

        const cell = this.pixelToGrid(px, py);

        if (cell) {
            if (cell.row === this.dragFrom.row && cell.col === this.dragFrom.col) {
                // 제자리 드롭 - 무시
            } else {
                const itemB = this.grid[cell.row][cell.col];
                if (itemB) {
                    // 머지 시도
                    this.tryMerge(this.dragFrom.row, this.dragFrom.col, cell.row, cell.col);
                } else {
                    // 빈 칸으로 이동
                    this.moveItem(this.dragFrom.row, this.dragFrom.col, cell.row, cell.col);
                }
            }
        }

        this.dragging = null;
        this.dragFrom = null;
        this.dragCurrentPos = null;
        this.highlightCell = null;
    }

    canMerge(itemA, itemB) {
        return itemA && itemB &&
               itemA.type === itemB.type &&
               itemA.tier === itemB.tier &&
               itemA.tier < 5;
    }

    tryMerge(fromRow, fromCol, toRow, toCol) {
        const itemA = this.grid[fromRow][fromCol];
        const itemB = this.grid[toRow][toCol];

        if (!this.canMerge(itemA, itemB)) {
            return false;
        }

        // 머지 성공!
        const newItem = Item.merge(itemA, itemB);
        if (!newItem) return false;

        this.grid[toRow][toCol] = newItem;
        this.grid[fromRow][fromCol] = null;

        // 콜백
        if (this.onMerge) {
            this.onMerge(newItem, toRow, toCol);
        }

        return true;
    }

    moveItem(fromRow, fromCol, toRow, toCol) {
        const item = this.grid[fromRow][fromCol];
        if (!item) return false;

        this.grid[toRow][toCol] = item;
        this.grid[fromRow][fromCol] = null;
        return true;
    }

    addItem(item) {
        const emptyCells = [];
        for (let r = 0; r < CONFIG.GRID_SIZE; r++) {
            for (let c = 0; c < CONFIG.GRID_SIZE; c++) {
                if (!this.grid[r][c]) {
                    emptyCells.push({ r, c });
                }
            }
        }

        if (emptyCells.length === 0) {
            return false; // 그리드 가득 참
        }

        const cell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
        this.grid[cell.r][cell.c] = item;
        return true;
    }

    render() {
        const padding = CONFIG.CELL_PADDING;

        // 배경
        this.renderer.clear(CONFIG.COLORS.GRID_BG);

        // 그리드 선
        this.renderer.ctx.strokeStyle = CONFIG.COLORS.GRID_LINE;
        this.renderer.ctx.lineWidth = 1;

        for (let i = 0; i <= CONFIG.GRID_SIZE; i++) {
            const pos = this.offsetX + i * this.cellSize;
            this.renderer.ctx.beginPath();
            this.renderer.ctx.moveTo(pos, this.offsetY);
            this.renderer.ctx.lineTo(pos, this.offsetY + CONFIG.GRID_SIZE * this.cellSize);
            this.renderer.ctx.stroke();

            const pos2 = this.offsetY + i * this.cellSize;
            this.renderer.ctx.beginPath();
            this.renderer.ctx.moveTo(this.offsetX, pos2);
            this.renderer.ctx.lineTo(this.offsetX + CONFIG.GRID_SIZE * this.cellSize, pos2);
            this.renderer.ctx.stroke();
        }

        // 셀 렌더링
        for (let r = 0; r < CONFIG.GRID_SIZE; r++) {
            for (let c = 0; c < CONFIG.GRID_SIZE; c++) {
                const x = this.offsetX + c * this.cellSize + padding;
                const y = this.offsetY + r * this.cellSize + padding;
                const size = this.cellSize - padding * 2;

                // 셀 배경
                const isMergeTarget = this.highlightCell && this.highlightCell.row === r && this.highlightCell.col === c;
                if (isMergeTarget) {
                    this.renderer.ctx.fillStyle = CONFIG.COLORS.MERGE_HIGHLIGHT;
                    this.renderer.ctx.fillRect(x - 2, y - 2, size + 4, size + 4);
                }

                this.renderer.ctx.fillStyle = CONFIG.COLORS.CELL_EMPTY;
                this.renderer.ctx.fillRect(x, y, size, size);

                // 아이템 렌더링 (드래그 중이 아닌 경우만)
                const item = this.grid[r][c];
                if (item && !(this.dragFrom && this.dragFrom.row === r && this.dragFrom.col === c)) {
                    SpriteSheet.drawItem(this.renderer.ctx, x, y, size, item.type, item.tier);

                    // 티어 표시
                    this.renderer.ctx.fillStyle = '#fff';
                    this.renderer.ctx.font = `${Math.floor(size * 0.3)}px monospace`;
                    this.renderer.ctx.textAlign = 'right';
                    this.renderer.ctx.fillText(`Lv.${item.tier}`, x + size - 2, y + 2);
                }
            }
        }

        // 드래그 중인 아이템
        if (this.dragging && this.dragCurrentPos) {
            const itemSize = this.cellSize - CONFIG.CELL_PADDING * 2;
            const x = this.dragCurrentPos.x - itemSize / 2;
            const y = this.dragCurrentPos.y - itemSize / 2;

            this.renderer.ctx.globalAlpha = 0.8;
            SpriteSheet.drawItem(this.renderer.ctx, x, y, itemSize, this.dragging.item.type, this.dragging.item.tier);

            // 티어 표시
            this.renderer.ctx.fillStyle = '#fff';
            this.renderer.ctx.font = `${Math.floor(itemSize * 0.3)}px monospace`;
            this.renderer.ctx.textAlign = 'right';
            this.renderer.ctx.fillText(`Lv.${this.dragging.item.tier}`, x + itemSize - 2, y + 2);

            this.renderer.ctx.globalAlpha = 1.0;
        }
    }

    getGridState() {
        return this.grid.map(row => row.map(item => {
            if (!item) return null;
            return { type: item.type, tier: item.tier };
        }));
    }

    setGridState(state) {
        if (!state || !Array.isArray(state)) return;

        for (let r = 0; r < Math.min(5, state.length); r++) {
            for (let c = 0; c < Math.min(5, state[r].length); c++) {
                const itemData = state[r][c];
                this.grid[r][c] = itemData ? new Item(itemData.type, itemData.tier) : null;
            }
        }
    }
}
