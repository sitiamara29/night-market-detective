// World Scene Generator: Builds deterministic scene pairs with 8 seeded differences

export class WorldGenerator {
  // Simple seeded pseudorandom number generator (LCG)
  static createRng(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  static generateScenePair(levelConfig, width, height) {
    const rng = this.createRng(levelConfig.seed);

    // Base scene layout shared between left and right
    const baseScene = {
      seed: levelConfig.seed,
      starCount: 25 + Math.floor(rng() * 20),
      stalls: [
        {
          id: 'stall_1',
          x: 40,
          y: 220,
          w: 240,
          h: 220,
          awningHeight: 42,
          woodColor: '#2b1b17',
          stripeColor1: '#dc2626',
          stripeColor2: '#fef08a'
        },
        {
          id: 'stall_2',
          x: 340,
          y: 200,
          w: 240,
          h: 240,
          awningHeight: 45,
          woodColor: '#1c1917',
          stripeColor1: '#2563eb',
          stripeColor2: '#bae6fd'
        }
      ],
      foodCarts: [
        {
          id: 'cart_1',
          x: 70,
          y: 400,
          w: 160,
          h: 60,
          bodyColor: '#451a03',
          steamers: 3,
          hasRoast: true
        },
        {
          id: 'cart_2',
          x: 380,
          y: 390,
          w: 170,
          h: 65,
          bodyColor: '#362419',
          steamers: 2,
          hasRoast: false
        }
      ],
      lanterns: [
        { id: 'lan_1', x: 80, y: 90, size: 20, bodyColor: '#dc2626', glowColor: 'rgba(239, 68, 68, 0.4)' },
        { id: 'lan_2', x: 180, y: 110, size: 24, bodyColor: '#ea580c', glowColor: 'rgba(249, 115, 22, 0.4)' },
        { id: 'lan_3', x: 280, y: 125, size: 19, bodyColor: '#e11d48', glowColor: 'rgba(225, 29, 72, 0.4)' },
        { id: 'lan_4', x: 380, y: 115, size: 23, bodyColor: '#d97706', glowColor: 'rgba(217, 119, 6, 0.4)' },
        { id: 'lan_5', x: 480, y: 95, size: 21, bodyColor: '#dc2626', glowColor: 'rgba(239, 68, 68, 0.4)' },
        { id: 'lan_6', x: 560, y: 75, size: 18, bodyColor: '#b91c1c', glowColor: 'rgba(185, 28, 28, 0.4)' }
      ],
      neonSigns: [
        { id: 'neon_1', x: 120, y: 175, w: 70, h: 26, text: '点心', color: '#f43f5e', glowColor: 'rgba(244, 63, 94, 0.5)', canFlicker: true },
        { id: 'neon_2', x: 440, y: 160, w: 80, h: 28, text: '拉面馆', color: '#06b6d4', glowColor: 'rgba(6, 182, 212, 0.5)', canFlicker: false },
        { id: 'neon_3', x: 280, y: 220, w: 60, h: 24, text: '茶', color: '#10b981', glowColor: 'rgba(16, 185, 129, 0.5)', canFlicker: true }
      ],
      puddleReflections: [
        { id: 'puddle_1', x: 160, y: 520, w: 90, h: 18, color: 'rgba(239, 68, 68, 0.35)', colorFade: 'rgba(239, 68, 68, 0.1)' },
        { id: 'puddle_2', x: 420, y: 540, w: 120, h: 22, color: 'rgba(6, 182, 212, 0.35)', colorFade: 'rgba(6, 182, 212, 0.1)' },
        { id: 'puddle_3', x: 280, y: 580, w: 100, h: 16, color: 'rgba(245, 158, 11, 0.35)', colorFade: 'rgba(245, 158, 11, 0.1)' }
      ]
    };

    // Deep clone for left and right
    const leftScene = JSON.parse(JSON.stringify(baseScene));
    const rightScene = JSON.parse(JSON.stringify(baseScene));

    // Define 8 distinct differences per level
    // 1: Missing or extra lantern
    // 2: Color shift in awning stripes
    // 3: Missing roast duck on cart
    // 4: Steamer baskets count change
    // 5: Neon sign text or color change
    // 6: Additional or missing street puddle reflection
    // 7: Nudged lantern position or size
    // 8: Extra neon sign or shelf jar difference

    const differences = [
      {
        id: 'diff_1_lantern_color',
        x: leftScene.lanterns[1].x,
        y: leftScene.lanterns[1].y,
        radius: 35,
        found: false,
        name: 'Lantern Color Shift',
        apply: () => {
          rightScene.lanterns[1].bodyColor = '#8b5cf6'; // Purple lantern in right
          rightScene.lanterns[1].glowColor = 'rgba(139, 92, 246, 0.4)';
        }
      },
      {
        id: 'diff_2_awning_stripe',
        x: leftScene.stalls[0].x + 60,
        y: leftScene.stalls[0].y + 20,
        radius: 40,
        found: false,
        name: 'Awning Stripe Color',
        apply: () => {
          rightScene.stalls[0].stripeColor1 = '#059669'; // Green stripes instead of red
        }
      },
      {
        id: 'diff_3_roast_duck',
        x: leftScene.foodCarts[0].x + leftScene.foodCarts[0].w - 18,
        y: leftScene.foodCarts[0].y - 10,
        radius: 30,
        found: false,
        name: 'Roast Duck on Cart',
        apply: () => {
          rightScene.foodCarts[0].hasRoast = false; // Missing in right
        }
      },
      {
        id: 'diff_4_steamers_count',
        x: leftScene.foodCarts[1].x + 48,
        y: leftScene.foodCarts[1].y - 18,
        radius: 35,
        found: false,
        name: 'Steamer Basket Count',
        apply: () => {
          rightScene.foodCarts[1].steamers = 4; // Extra steamers
        }
      },
      {
        id: 'diff_5_neon_text',
        x: leftScene.neonSigns[1].x,
        y: leftScene.neonSigns[1].y,
        radius: 40,
        found: false,
        name: 'Neon Sign Character',
        apply: () => {
          rightScene.neonSigns[1].text = '居酒屋';
          rightScene.neonSigns[1].color = '#ec4899';
          rightScene.neonSigns[1].glowColor = 'rgba(236, 72, 153, 0.5)';
        }
      },
      {
        id: 'diff_6_puddle_reflection',
        x: leftScene.puddleReflections[2].x,
        y: leftScene.puddleReflections[2].y,
        radius: 40,
        found: false,
        name: 'Street Water Reflection',
        apply: () => {
          rightScene.puddleReflections.splice(2, 1); // Missing reflection puddle
        }
      },
      {
        id: 'diff_7_lantern_size',
        x: leftScene.lanterns[4].x,
        y: leftScene.lanterns[4].y,
        radius: 35,
        found: false,
        name: 'Lantern Size & Shape',
        apply: () => {
          rightScene.lanterns[4].size = 32; // Noticeably larger lantern
          rightScene.lanterns[4].y += 15;
        }
      },
      {
        id: 'diff_8_extra_neon',
        x: 280,
        y: 280,
        radius: 35,
        found: false,
        name: 'Missing Tea Neon Sign',
        apply: () => {
          rightScene.neonSigns.splice(2, 1); // Missing in right scene
        }
      }
    ];

    // Seed-based tweaks to vary across levels
    const levelIndex = (levelConfig.id - 1);
    if (levelIndex % 2 === 1) {
      differences[0].x = leftScene.lanterns[3].x;
      differences[0].y = leftScene.lanterns[3].y;
      differences[0].apply = () => {
        rightScene.lanterns[3].bodyColor = '#06b6d4';
        rightScene.lanterns[3].glowColor = 'rgba(6, 182, 212, 0.4)';
      };
    }

    // Apply differences to right scene
    differences.forEach(diff => diff.apply());

    return {
      leftScene,
      rightScene,
      differences
    };
  }
}
