export class EffectsManager {
  constructor() {
    this.particles = [];
    this.bursts = [];
  }

  addRingBurst(x, y, panel) {
    this.bursts.push({
      x,
      y,
      panel,
      radius: 10,
      maxRadius: 55,
      alpha: 1.0,
      color: '#fbbf24'
    });
  }

  addSparkles(x, y, panel) {
    for (let i = 0; i < 16; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1 + Math.random() * 4;
      this.particles.push({
        x,
        y,
        panel,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1.0,
        color: Math.random() > 0.5 ? '#f59e0b' : '#ec4899',
        size: 2 + Math.random() * 3,
        life: 0.6 + Math.random() * 0.4
      });
    }
  }

  update(dt) {
    // Update bursts
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.radius += 70 * dt;
      b.alpha -= 1.8 * dt;
      if (b.alpha <= 0 || b.radius >= b.maxRadius) {
        this.bursts.splice(i, 1);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 2 * dt; // gravity
      p.alpha -= (1 / p.life) * dt;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx, leftOffsetX, rightOffsetX, panelY) {
    // Draw bursts
    this.bursts.forEach(b => {
      ctx.save();
      const ox = b.panel === 'left' ? leftOffsetX : rightOffsetX;
      ctx.translate(ox, panelY);
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 3;
      ctx.globalAlpha = Math.max(0, b.alpha);
      ctx.stroke();
      ctx.fillStyle = b.color;
      ctx.globalAlpha = Math.max(0, b.alpha * 0.2);
      ctx.fill();
      ctx.restore();
    });

    // Draw particles
    this.particles.forEach(p => {
      ctx.save();
      const ox = p.panel === 'left' ? leftOffsetX : rightOffsetX;
      ctx.translate(ox, panelY);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fill();
      ctx.restore();
    });
  }

  showMissFeedback(screenX, screenY, containerEl) {
    const el = document.createElement('div');
    el.className = 'feedback-x';
    el.textContent = '✕';
    el.style.left = `${screenX - 12}px`;
    el.style.top = `${screenY - 18}px`;
    containerEl.appendChild(el);
    setTimeout(() => {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 500);
  }
}
