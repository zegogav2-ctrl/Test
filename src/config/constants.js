export const COLORS = {
  regolith: 0x222233, // Dark grey/purple base (replaces grass)
  processed: 0x444455, // Tilled
  energized: 0x00ffff, // Watered (neon cyan)
  synthetic_spore: 0xff00ff, // Seed (neon magenta)
  bio_crystal_sprout: 0x00ff00, // Growing (neon green)
  energy_crystal: 0xffd700, // Ready (gold/yellow)
  ui_bg: 0x0a0a1a,
  text_primary: 0x00ffff,
  text_secondary: 0xffffff,
  player: 0xffffff
};

export const GRID = {
  TILE_SIZE: 40,
  WIDTH: 20,
  HEIGHT: 15
};

export const PLAYER = {
  SPEED: 160,
  DASH_MULTIPLIER: 2.5,
  MAX_ENERGY: 100,
  ENERGY_COST_DASH: 5,
  ENERGY_COST_TOOL: 2,
  ENERGY_RECOVERY_RATE: 5 // per second? or just sleeping. We'll do a small passive regen
};

export const GAME = {
  GROWTH_TIME: 5000 // ms per stage
};
