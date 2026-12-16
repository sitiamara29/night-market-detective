import { CONFIG, LEVELS } from './config.js';
import { WorldGenerator } from './world.js';
import { GameRenderer } from './render.js';
import { InputHandler } from './input.js';
import { EffectsManager } from './effects.js';
import { audio } from './audio.js';

class NightMarketGame {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.container = document.getElementById('game-container');

    this.renderer = new GameRenderer(this.canvas);
    this.effects = new EffectsManager();
    this.input = new InputHandler(this.canvas, this);

    this.currentLevelIndex = 0;
    this.isPlaying = false;
    this.timer = 0;
    this.timerInterval = null;
    this.hintCooldownTimer = 0;
    this.hintCooldownInterval = null;
    this.activeHint = null;

    this.levelStats = LEVELS.map(() => ({ stars: 0, time: 0, completed: false }));

    this.initUI();
    this.setupOverlayScreens();
    this.startLoop();
  }

  initUI() {
    this.levelNameEl = document.getElementById('level-name');
    this.foundCountEl = document.getElementById('found-count');
    this.timerEl = document.getElementById('timer');
    this.hintBtn = document.getElementById('hint-btn');
    this.restartBtn = document.getElementById('restart-btn');

    this.hintBtn.addEventListener('click', () => this.useHint());
    this.restartBtn.addEventListener('click', () => this.restartLevel());
  }

  setupOverlayScreens() {
    this.startModal = document.getElementById('start-modal');
    this.levelSelectModal = document.getElementById('level-select-modal');
    this.resultsModal = document.getElementById('results-modal');
    this.finalModal = document.getElementById('final-modal');

    document.getElementById('start-game-btn').addEventListener('click', () => {
      this.hideOverlay(this.startModal);
      this.showLevelSelect();
    });

    document.getElementById('next-level-btn').addEventListener('click', () => {
      this.hideOverlay(this.resultsModal);
      if (this.currentLevelIndex < LEVELS.length - 1) {
        this.startLevel(this.currentLevelIndex + 1);
      } else {
        this.showFinalResults();
      }
    });

    document.getElementById('final-restart-btn').addEventListener('click', () => {
      this.hideOverlay(this.finalModal);
      this.showLevelSelect();
    });
  }

  showOverlay(el) {
    el.classList.remove('hidden');
  }

  hideOverlay(el) {
    el.classList.add('hidden');
  }

  showLevelSelect() {
    const grid = document.getElementById('level-grid');
    grid.innerHTML = '';

    LEVELS.forEach((lvl, idx) => {
      const btn = document.createElement('button');
      btn.className = 'level-btn';
      const stats = this.levelStats[idx];

      const unlocked = idx === 0 || this.levelStats[idx - 1].completed;
      btn.disabled = !unlocked;

      btn.innerHTML = `
        <span>Lvl ${lvl.id}</span>
        <span class="stars-display">${'★'.repeat(stats.stars)}${'☆'.repeat(3 - stats.stars)}</span>
      `;

      btn.addEventListener('click', () => {
        this.hideOverlay(this.levelSelectModal);
        this.startLevel(idx);
      });

      grid.appendChild(btn);
    });

    this.showOverlay(this.levelSelectModal);
  }

  startLevel(index) {
    this.currentLevelIndex = index;
    const config = LEVELS[index];

    this.levelNameEl.textContent = config.name;
    const pair = WorldGenerator.generateScenePair(config, CONFIG.PANEL_WIDTH, CONFIG.PANEL_HEIGHT);

    this.gameState = {
      leftScene: pair.leftScene,
      rightScene: pair.rightScene,
      differences: pair.differences,
      foundCount: 0,
      activeHint: null
    };

    this.isPlaying = true;
    this.timer = 0;
    this.updateHUD();

    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      if (this.isPlaying) {
        this.timer++;
        this.timerEl.textContent = `${this.timer}s`;
      }
    }, 1000);

    this.resetHintCooldown();
  }

  updateHUD() {
    if (!this.gameState) return;
    this.foundCountEl.textContent = `${this.gameState.foundCount} / 8`;
  }

  restartLevel() {
    if (this.isPlaying || this.gameState) {
      this.startLevel(this.currentLevelIndex);
    }
  }

  useHint() {
    if (!this.isPlaying || !this.gameState || this.hintCooldownTimer > 0) return;

    const unfound = this.gameState.differences.filter(d => !d.found);
    if (unfound.length === 0) return;

    const randomTarget = unfound[Math.floor(Math.random() * unfound.length)];
    this.gameState.activeHint = randomTarget;
    audio.playHint();

    this.startHintCooldown();
  }

  startHintCooldown() {
    this.hintCooldownTimer = CONFIG.HINT_COOLDOWN;
    this.hintBtn.disabled = true;
    this.hintBtn.textContent = `Hint (${this.hintCooldownTimer}s)`;

    if (this.hintCooldownInterval) clearInterval(this.hintCooldownInterval);
    this.hintCooldownInterval = setInterval(() => {
      this.hintCooldownTimer--;
      if (this.hintCooldownTimer <= 0) {
        clearInterval(this.hintCooldownInterval);
        this.hintBtn.disabled = false;
        this.hintBtn.textContent = 'Hint';
      } else {
        this.hintBtn.textContent = `Hint (${this.hintCooldownTimer}s)`;
      }
    }, 1000);
  }

  resetHintCooldown() {
    this.hintCooldownTimer = 0;
    if (this.hintCooldownInterval) clearInterval(this.hintCooldownInterval);
    this.hintBtn.disabled = false;
    this.hintBtn.textContent = 'Hint';
    if (this.gameState) this.gameState.activeHint = null;
  }

  handleClick(screenX, screenY, canvasW, canvasH) {
    if (!this.isPlaying || !this.gameState) return;

    const leftOx = this.renderer.leftOffsetX;
    const rightOx = this.renderer.rightOffsetX;
    const pY = this.renderer.panelY;
    const pW = CONFIG.PANEL_WIDTH;
    const pH = CONFIG.PANEL_HEIGHT;

    let panel = null;
    let localX = 0;
    let localY = 0;

    if (screenX >= leftOx && screenX <= leftOx + pW && screenY >= pY && screenY <= pY + pH) {
      panel = 'left';
      localX = screenX - leftOx;
      localY = screenY - pY;
    } else if (screenX >= rightOx && screenX <= rightOx + pW && screenY >= pY && screenY <= pY + pH) {
      panel = 'right';
      localX = screenX - rightOx;
      localY = screenY - pY;
    }

    if (!panel) return;

    this.checkHit(localX, localY, panel, screenX, screenY);
  }

  handleCursorSelect(cursor) {
    if (!this.isPlaying || !this.gameState) return;
    const ox = cursor.panel === 'left' ? this.renderer.leftOffsetX : this.renderer.rightOffsetX;
    const screenX = ox + cursor.x;
    const screenY = this.renderer.panelY + cursor.cursorY;
    this.checkHit(cursor.x, cursor.y, cursor.panel, screenX, screenY);
  }

  checkHit(localX, localY, panel, screenX, screenY) {
    let hitFound = false;

    for (let diff of this.gameState.differences) {
      if (diff.found) continue;

      const dist = Math.hypot(localX - diff.x, localY - diff.y);
      if (dist <= diff.radius) {
        diff.found = true;
        hitFound = true;
        this.gameState.foundCount++;
        this.updateHUD();

        // Audio & Visual Effects
        audio.playChime();
        this.effects.addRingBurst(diff.x, diff.y, 'left');
        this.effects.addRingBurst(diff.x, diff.y, 'right');
        this.effects.addSparkles(diff.x, diff.y, panel);

        if (this.gameState.activeHint === diff) {
          this.gameState.activeHint = null;
        }

        // Check level win condition
        if (this.gameState.foundCount >= 8) {
          this.handleLevelComplete();
        }
        break;
      }
    }

    if (!hitFound) {
      audio.playMiss();
      this.effects.showMissFeedback(screenX, screenY, this.container);
    }
  }

  handleLevelComplete() {
    this.isPlaying = false;
    if (this.timerInterval) clearInterval(this.timerInterval);

    // Calculate stars based on completion time
    let stars = 1;
    if (this.timer <= 30) stars = 3;
    else if (this.timer <= 60) stars = 2;

    this.levelStats[this.currentLevelIndex] = {
      stars,
      time: this.timer,
      completed: true
    };

    audio.playFanfare();

    document.getElementById('result-time').textContent = `${this.timer}s`;
    document.getElementById('result-stars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);

    setTimeout(() => {
      this.showOverlay(this.resultsModal);
    }, 600);
  }

  showFinalResults() {
    const totalStars = this.levelStats.reduce((sum, s) => sum + s.stars, 0);
    const totalTime = this.levelStats.reduce((sum, s) => sum + s.time, 0);

    document.getElementById('final-stars').textContent = `${totalStars} / 15 Stars`;
    document.getElementById('final-time').textContent = `${totalTime}s Total`;

    this.showOverlay(this.finalModal);
  }

  startLoop() {
    let lastTime = performance.now();
    const loop = (now) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      this.effects.update(dt);
      if (this.gameState) {
        this.renderer.render(this.gameState, this.effects, this.input, now / 1000);
      }

      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new NightMarketGame();
});
