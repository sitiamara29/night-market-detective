import { CONFIG } from './config.js';

export class InputHandler {
  constructor(canvas, gameController) {
    this.canvas = canvas;
    this.game = gameController;
    this.cursor = {
      panel: CONFIG.DIRECTIONS.LEFT,
      x: CONFIG.PANEL_WIDTH / 2,
      y: CONFIG.PANEL_HEIGHT / 2
    };
    this.boundListeners();
  }

  boundListeners() {
    this.canvas.addEventListener('click', (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const clientX = e.clientX - rect.left;
      const clientY = e.clientY - rect.top;
      this.game.handleClick(clientX, clientY, this.canvas.width, this.canvas.height);
    });

    window.addEventListener('keydown', (e) => {
      if (!this.game.isPlaying) return;

      const step = 20;
      const pW = CONFIG.PANEL_WIDTH;
      const pH = CONFIG.PANEL_HEIGHT;

      if (e.key === 'ArrowLeft') {
        this.cursor.x = Math.max(20, this.cursor.x - step);
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        this.cursor.x = Math.min(pW - 20, this.cursor.x + step);
        e.preventDefault();
      } else if (e.key === 'ArrowUp') {
        this.cursor.y = Math.max(20, this.cursor.y - step);
        e.preventDefault();
      } else if (e.key === 'ArrowDown') {
        this.cursor.y = Math.min(pH - 20, this.cursor.y + step);
        e.preventDefault();
      } else if (e.key === 'Tab') {
        this.cursor.panel = this.cursor.panel === CONFIG.DIRECTIONS.LEFT ? CONFIG.DIRECTIONS.RIGHT : CONFIG.DIRECTIONS.LEFT;
        e.preventDefault();
      } else if (e.key === 'Enter') {
        this.game.handleCursorSelect(this.cursor);
        e.preventDefault();
      }
    });
  }

  drawCursor(ctx, leftOffsetX, rightOffsetX, panelY) {
    if (!this.game.isPlaying) return;
    const ox = this.cursor.panel === CONFIG.DIRECTIONS.LEFT ? leftOffsetX : rightOffsetX;
    ctx.save();
    ctx.translate(ox, panelY);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(this.cursor.x, this.cursor.y, 22, 0, Math.PI * 2);
    ctx.stroke();

    // Crosshairs
    ctx.beginPath();
    ctx.moveTo(this.cursor.x - 8, this.cursor.y);
    ctx.lineTo(this.cursor.x + 8, this.cursor.y);
    ctx.moveTo(this.cursor.x, this.cursor.y - 8);
    ctx.lineTo(this.cursor.x, this.cursor.y + 8);
    ctx.stroke();
    ctx.restore();
  }
}
