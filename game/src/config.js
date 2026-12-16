export const CONFIG = {
  CANVAS_WIDTH: 1280,
  CANVAS_HEIGHT: 720,
  PANEL_WIDTH: 620,
  PANEL_HEIGHT: 620,
  PANEL_GAP: 20,
  PANEL_Y: 50,
  DIRECTIONS: {
    LEFT: 'left',
    RIGHT: 'right'
  },
  DIRECTIONS_KEYS: ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter'],
  HINT_COOLDOWN: 20, // seconds
  MAX_MISTAKES_PENALTY: 5, // seconds penalty per miss optional
};

export const LEVELS = [
  {
    id: 1,
    name: "Level 1: Lantern Alley",
    description: "Find the 8 subtle differences in the glowing red lantern market stalls.",
    theme: "red_lanterns",
    seed: 1042
  },
  {
    id: 2,
    name: "Level 2: Dumpling Steam",
    description: "Spot the changes in the bustling dim sum and noodle food carts under the rain.",
    theme: "food_carts",
    seed: 2089
  },
  {
    id: 3,
    name: "Level 3: Neon Alleyway",
    description: "Detect alterations in the cyberpunk neon signs and wet reflection puddles.",
    theme: "neon_alley",
    seed: 3137
  },
  {
    id: 4,
    name: "Level 4: Pagoda Square",
    description: "Locate hidden changes near the grand ancient pagoda and bustling vendor plaza.",
    theme: "pagoda_square",
    seed: 4211
  },
  {
    id: 5,
    name: "Level 5: Midnight Festival",
    description: "The ultimate test! Find all 8 tricky differences in the grand festival night market.",
    theme: "midnight_festival",
    seed: 5309
  }
];
