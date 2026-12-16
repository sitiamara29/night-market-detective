// Procedural Drawing for "Night Market Detective"
// High visual fidelity: layered parallax depth, glowing paper lanterns, steam plumes,
// wet-street reflections, neon signs, starry sky, and pagoda silhouettes.

export class MarketRenderer {
  constructor() {
    this.noiseCanvas = null;
    this.initNoise();
  }

  initNoise() {
    this.noiseCanvas = document.createElement('canvas');
    this.noiseCanvas.width = 128;
    this.noiseCanvas.height = 128;
    const nctx = this.noiseCanvas.getContext('2d');
    const imgData = nctx.createImageData(128, 128);
    for (let i = 0; i < imgData.data.length; i += 4) {
      const v = Math.random() * 255;
      imgData.data[i] = v;
      imgData.data[i + 1] = v;
      imgData.data[i + 2] = v;
      imgData.data[i + 3] = 12; // subtle grain
    }
    nctx.putImageData(imgData, 0, 0);
  }

  drawScene(ctx, width, height, sceneData, time) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, height);
    ctx.clip();

    // 1. Sky & distant silhouettes
    this.drawSky(ctx, width, height, sceneData, time);

    // 2. Distant city / pagodas
    this.drawDistantPagodas(ctx, width, height, sceneData);

    // 3. Middleground market structures & stalls
    this.drawBuildingsAndStalls(ctx, width, height, sceneData, time);

    // 4. Food carts, counter props & steam
    this.drawMarketFoodCarts(ctx, width, height, sceneData, time);

    // 5. Hanging paper lanterns with soft glow
    this.drawHangingLanterns(ctx, width, height, sceneData, time);

    // 6. Neon signs
    this.drawNeonSigns(ctx, width, height, sceneData, time);

    // 7. Wet pavement & reflection pools
    this.drawWetPavement(ctx, width, height, sceneData, time);

    // 8. Atmospheric mist and rain / dust particles
    this.drawAtmosphere(ctx, width, height, sceneData, time);

    ctx.restore();
  }

  drawSky(ctx, w, h, data, time) {
    ctx.save();
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.7);
    skyGrad.addColorStop(0, '#060814');
    skyGrad.addColorStop(0.4, '#10142c');
    skyGrad.addColorStop(0.8, '#1e1c38');
    skyGrad.addColorStop(1, '#2c1e30');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);

    // Stars
    ctx.fillStyle = '#ffffff';
    const starCount = data.starCount || 30;
    for (let i = 0; i < starCount; i++) {
      const sx = (data.seed * 37 + i * 97) % w;
      const sy = (data.seed * 23 + i * 53) % (h * 0.45);
      const alpha = 0.3 + 0.5 * Math.sin(time * 3 + i);
      ctx.globalAlpha = Math.max(0.1, alpha);
      const sSize = (i % 3 === 0) ? 2 : 1.2;
      ctx.fillRect(sx, sy, sSize, sSize);
    }
    ctx.globalAlpha = 1.0;
    ctx.restore();
  }

  drawDistantPagodas(ctx, w, h, data) {
    ctx.save();
    ctx.fillStyle = '#121222';
    // Distant roof silhouettes
    ctx.beginPath();
    ctx.moveTo(0, h * 0.45);
    let px = 0;
    while (px < w + 80) {
      const rWidth = 70 + (px % 40);
      ctx.lineTo(px, h * 0.45 - 25);
      ctx.lineTo(px + rWidth * 0.5, h * 0.45 - 48); // pagoda peak
      ctx.lineTo(px + rWidth, h * 0.45 - 25);
      px += rWidth + 25;
    }
    ctx.lineTo(w, h * 0.6);
    ctx.lineTo(0, h * 0.6);
    ctx.fill();
    ctx.restore();
  }

  drawBuildingsAndStalls(ctx, w, h, data, time) {
    ctx.save();
    const stalls = data.stalls || [];
    stalls.forEach((stall, idx) => {
      // Wooden booth background
      ctx.fillStyle = stall.woodColor || '#231613';
      ctx.fillRect(stall.x, stall.y, stall.w, stall.h);

      // Warm interior glow from lanterns inside stalls
      const intGrad = ctx.createRadialGradient(
        stall.x + stall.w / 2, stall.y + stall.h / 2, 10,
        stall.x + stall.w / 2, stall.y + stall.h / 2, stall.w * 0.8
      );
      intGrad.addColorStop(0, 'rgba(251, 146, 60, 0.25)');
      intGrad.addColorStop(1, 'rgba(0, 0, 0, 0.4)');
      ctx.fillStyle = intGrad;
      ctx.fillRect(stall.x, stall.y, stall.w, stall.h);

      // Awning roof (stripes)
      const ax = stall.x - 10;
      const ay = stall.y;
      const aw = stall.w + 20;
      const ah = stall.awningHeight;

      // Awning top shadow
      ctx.fillStyle = stall.stripeColor1 || '#dc2626';
      ctx.fillRect(ax, ay - ah, aw, ah);

      // Stripe pattern
      ctx.fillStyle = stall.stripeColor2 || '#fef08a';
      const stripeW = 24;
      for (let sx = ax + 10; sx < ax + aw; sx += stripeW * 2) {
        ctx.fillRect(sx, ay - ah, stripeW, ah);
      }

      // Awning scalloped edge
      ctx.fillStyle = stall.stripeColor1 || '#dc2626';
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      for (let cx = ax; cx < ax + aw; cx += 16) {
        ctx.quadraticCurveTo(cx + 8, ay + 10, cx + 16, ay);
      }
      ctx.lineTo(ax + aw, ay);
      ctx.lineTo(ax, ay);
      ctx.fill();

      // Hanging baskets / wares on stall posts
      ctx.fillStyle = '#b45309';
      ctx.fillRect(stall.x + 12, stall.y + 45, 22, 35);
      ctx.fillRect(stall.x + stall.w - 34, stall.y + 45, 22, 35);
    });
    ctx.restore();
  }

  drawMarketFoodCarts(ctx, w, h, data, time) {
    ctx.save();
    const carts = data.foodCarts || [];
    carts.forEach((cart) => {
      // Cart wooden base
      ctx.fillStyle = '#3a2218';
      ctx.fillRect(cart.x, cart.y, cart.w, 80);

      // Metal griddle / pot top
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(cart.x + 15, cart.y - 8, cart.w - 30, 10);

      // Glowing coals under griddle
      const coalGrad = ctx.createLinearGradient(cart.x + 20, cart.y, cart.x + cart.w - 20, cart.y);
      coalGrad.addColorStop(0, '#ea580c');
      coalGrad.addColorStop(0.5, '#f97316');
      coalGrad.addColorStop(1, '#ea580c');
      ctx.fillStyle = coalGrad;
      ctx.fillRect(cart.x + 25, cart.y - 4, cart.w - 50, 4);

      // Roast duck / skewers if present
      if (cart.hasRoast !== false) {
        ctx.fillStyle = '#9a3412';
        ctx.beginPath();
        ctx.ellipse(cart.x + cart.w - 32, cart.y - 18, 14, 8, -0.3, 0, Math.PI * 2);
        ctx.fill();
        // Duck head & curved neck
        ctx.beginPath();
        ctx.arc(cart.x + cart.w - 46, cart.y - 24, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Steamer baskets stack
      const steamersCount = cart.steamers || 3;
      for (let s = 0; s < steamersCount; s++) {
        const sx = cart.x + 45;
        const sy = cart.y - 12 - (s * 11);
        ctx.fillStyle = '#d4d4d8';
        ctx.fillRect(sx, sy, 34, 10);
        ctx.strokeStyle = '#71717a';
        ctx.lineWidth = 1;
        ctx.strokeRect(sx, sy, 34, 10);
      }

      // Drifting steam plumes from steamers
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      for (let p = 0; p < 3; p++) {
        const steamX = cart.x + 62 + Math.sin(time * 3 + cart.x + p) * 12;
        const steamY = cart.y - 40 - (p * 18) - ((time * 25 + p * 20) % 40);
        const steamR = 8 + p * 4;
        ctx.beginPath();
        ctx.arc(steamX, steamY, steamR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Cart wheels
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.arc(cart.x + 18, cart.y + 80, 16, 0, Math.PI * 2);
      ctx.arc(cart.x + cart.w - 18, cart.y + 80, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#78716c';
      ctx.lineWidth = 3;
      ctx.stroke();
    });
    ctx.restore();
  }

  drawHangingLanterns(ctx, w, h, data, time) {
    ctx.save();
    const lanterns = data.lanterns || [];
    lanterns.forEach((lan, idx) => {
      const lx = lan.x;
      const ly = lan.y;
      const size = lan.size || 22;

      // Cord wire to ceiling
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, ly - size);
      ctx.stroke();

      // Soft lantern glow aura
      const glowRad = ctx.createRadialGradient(lx, ly, 2, lx, ly, size * 2.8);
      glowRad.addColorStop(0, lan.glowColor || 'rgba(248, 113, 113, 0.45)');
      glowRad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glowRad;
      ctx.beginPath();
      ctx.arc(lx, ly, size * 2.8, 0, Math.PI * 2);
      ctx.fill();

      // Lantern body (elliptical paper bulb)
      ctx.fillStyle = lan.bodyColor || '#dc2626';
      ctx.beginPath();
      ctx.ellipse(lx, ly, size * 0.75, size, 0, 0, Math.PI * 2);
      ctx.fill();

      // Highlight sheen on bulb
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.beginPath();
      ctx.ellipse(lx - size * 0.25, ly - size * 0.2, size * 0.2, size * 0.5, -0.2, 0, Math.PI * 2);
      ctx.fill();

      // Lantern caps & tassel
      ctx.fillStyle = '#b45309';
      ctx.fillRect(lx - size * 0.4, ly - size - 3, size * 0.8, 4);
      ctx.fillRect(lx - size * 0.4, ly + size - 1, size * 0.8, 4);

      // Golden tassel
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(lx, ly + size + 3);
      ctx.lineTo(lx, ly + size + 14);
      ctx.stroke();

      // Rib ribs
      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(lx, ly, size * 0.35, size, 0, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.restore();
  }

  drawWetPavement(ctx, w, h, data, time) {
    ctx.save();
    const groundY = h * 0.68;

    // Base wet street gradient
    const pavementGrad = ctx.createLinearGradient(0, groundY, 0, h);
    pavementGrad.addColorStop(0, '#0c0e17');
    pavementGrad.addColorStop(0.3, '#141829');
    pavementGrad.addColorStop(1, '#080a12');
    ctx.fillStyle = pavementGrad;
    ctx.fillRect(0, groundY, w, h - groundY);

    // Light pools / shimmer reflection
    const pools = data.puddleReflections || [];
    pools.forEach(pool => {
      const rx = pool.x;
      const ry = pool.y;
      const rw = pool.w + Math.sin(time * 2 + rx) * 4;
      const rh = pool.h;

      const pGrad = ctx.createRadialGradient(rx, ry, 0, rx, ry, rw);
      pGrad.addColorStop(0, pool.color || 'rgba(255, 140, 50, 0.4)');
      pGrad.addColorStop(0.6, pool.colorFade || 'rgba(255, 100, 30, 0.15)');
      pGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.ellipse(rx, ry, rw, rh, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Pavement stone grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 1;
    for (let y = groundY; y < h; y += 22) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawNeonSigns(ctx, w, h, data, time) {
    ctx.save();
    const signs = data.neonSigns || [];
    signs.forEach(sign => {
      const flicker = (Math.sin(time * 12 + sign.x) > 0.95 && sign.canFlicker) ? 0.3 : 1.0;
      ctx.save();
      ctx.translate(sign.x, sign.y);

      // Sign box
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = sign.glowColor;
      ctx.lineWidth = 2;
      ctx.strokeRect(-sign.w / 2, -sign.h / 2, sign.w, sign.h);
      ctx.fillRect(-sign.w / 2, -sign.h / 2, sign.w, sign.h);

      // Glow backdrop
      const rad = ctx.createRadialGradient(0, 0, 5, 0, 0, sign.w * 0.9);
      rad.addColorStop(0, sign.glowColor);
      rad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.35 * flicker;
      ctx.fillStyle = rad;
      ctx.fillRect(-sign.w, -sign.h, sign.w * 2, sign.h * 2);

      // Sign text or glyph
      ctx.globalAlpha = flicker;
      ctx.fillStyle = sign.color;
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = sign.glowColor;
      ctx.shadowBlur = 10;
      ctx.fillText(sign.text || '宵市', 0, 0);

      ctx.restore();
    });
    ctx.restore();
  }

  drawAtmosphere(ctx, w, h, data, time) {
    ctx.save();
    // Soft horizontal mist
    const mistGrad = ctx.createLinearGradient(0, h * 0.55, 0, h * 0.75);
    mistGrad.addColorStop(0, 'rgba(30, 41, 59, 0)');
    mistGrad.addColorStop(0.5, 'rgba(45, 30, 60, 0.15)');
    mistGrad.addColorStop(1, 'rgba(30, 41, 59, 0)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(0, h * 0.55, w, h * 0.2);

    // Gentle rain streaks
    ctx.strokeStyle = 'rgba(180, 210, 255, 0.18)';
    ctx.lineWidth = 1;
    const rainCount = 45;
    for (let i = 0; i < rainCount; i++) {
      const rx = (data.seed * 41 + i * 59 + time * 120) % w;
      const ry = (data.seed * 17 + i * 73 + time * 480) % h;
      const len = 14 + (i % 6);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 2, ry + len);
      ctx.stroke();
    }
    ctx.restore();
  }
}
