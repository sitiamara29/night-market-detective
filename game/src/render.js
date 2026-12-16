import { CONFIG } from './config.js';
import { MarketRenderer } from './art.js';

export class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.marketRenderer = new MarketRenderer();
    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
  }

  resizeCanvas() {
    this.canvas.width = CONFIG.CANVAS_WIDTH;
    this.canvas.height = CONFIG.CANVAS_HEIGHT;
  }

  render(gameState, effectsManager, inputHandler, time) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // Clear main background
    ctx.fillStyle = '#0a0c18';
    ctx.fillRect(0, 0, w, h);

    const pW = CONFIG.PANEL_WIDTH;
    const pH = CONFIG.PANEL_HEIGHT;
    const pY = CONFIG.PANEL_Y;
    const leftOffsetX = (w - (pW * 2 + CONFIG.PANEL_GAP)) / 2;
    const rightOffsetX = leftOffsetX + pW + CONFIG.PANEL_GAP;

    // Save offsets for input coordinate mapping
    this.leftOffsetX = leftOffsetX;
    this.rightOffsetX = rightOffsetX;
    this.panelY = pY;

    // Draw Left Panel (Original)
    ctx.save();
    ctx.translate(leftOffsetX, pY);
    this.drawPanelBorder(ctx, pW, pH, 'ORIGINAL');
    if (gameState.leftScene) {
      this.marketRenderer.drawScene(ctx, pW, pH, gameState.leftScene, time);
    }
    this.drawFoundMarkers(ctx, gameState.differences, 'left', time);
    this.drawHintPulse(ctx, gameState.activeHint, 'left', time);
    ctx.restore();

    // Draw Right Panel (Difference)
    ctx.save();
    ctx.translate(rightOffsetX, pY);
    this.drawPanelBorder(ctx, pW, pH, 'ALTERED');
    if (gameState.rightScene) {
      this.marketRenderer.drawScene(ctx, pW, pH, gameState.rightScene, time);
    }
    this.drawFoundMarkers(ctx, gameState.differences, 'right', time);
    this.drawHintPulse(ctx, gameState.activeHint, 'right', time);
    ctx.restore();

    // Draw active particle/ring effects
    effectsManager.draw(ctx, leftOffsetX, rightOffsetX, pY);

    // Draw Keyboard / Gamepad Cursor if active
    if (inputHandler && inputHandler.mode === 'keyboard') {
      inputHandler.drawCursor(ctx, leftOffsetX, rightOffsetX, pY);
    }
  }

  drawPanelBorder(ctx, w, h, label) {
    // Outer glow container
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.35)';
    ctx.lineWidth = 3;
    ctx.strokeRect(-2, -2, w + 4, h + 4);

    // Panel background border
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, w, h);

    // Corner flourishes
    const cLen = 12;
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3;

    // Top-Left
    ctx.beginPath();
    ctx.moveTo(-4, cLen);
    ctx.lineTo(-4, -4);
    ctx.lineTo(cLen, -4);
    ctx.stroke();

    // Top-Right
    ctx.beginPath();
    ctx.moveTo(w - cLen, -4);
    ctx.lineTo(w + 4, -4);
    ctx.lineTo(w + 4, cLen);
    ctx.stroke();

    // Bottom-Left
    ctx.beginPath();
    ctx.moveTo(-4, h - cLen);
    ctx.lineTo(-4, h + 4);
    ctx.lineTo(cLen, h + 4);
    ctx.stroke();

    // Bottom-Right
    ctx.beginPath();
    ctx.moveTo(w - cLen, h + 4);
    ctx.lineTo(w + 4, h + 4);
    ctx.lineTo(w + 4, h - cLen);
    ctx.stroke();

    // Label tag at top center
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(w / 2 - 50, -14, 100, 22);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1;
    ctx.strokeRect(w / 2 - 50, -14, 100, 22);

    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2, -3);
  }

  drawFoundMarkers(ctx, differences, panelName, time) {
    ctx.save();
    differences.forEach(diff => {
      if (!diff.found) return;

      const cx = diff.x;
      const cy = diff.y;
      const r = diff.radius;

      // Pulsing success ring
      const pulse = 1 + 0.08 * Math.sin(time * 6 + cx);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r * pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Semi-transparent green fill highlight
      ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Checkmark icon in center
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 4;
      ctx.fillText('✓', cx, cy);
    });
    ctx.restore();
  }

  drawHintPulse(ctx, activeHint, panelName, time) {
    if (!activeHint || activeHint.found) return;

    ctx.save();
    const cx = activeHint.x;
    const cy = activeHint.y;
    const wave = (time * 4) % 1; // 0 to 1 wave progress
    const radius = 25 + wave * 35;
    const alpha = 1 - wave;

    ctx.strokeStyle = `rgba(239, 68, 68, ${alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Solid inner indicator
    ctx.fillStyle = 'rgba(239, 68, 68, 0.4)';
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
