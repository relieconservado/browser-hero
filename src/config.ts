export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 540;

export const GROUND_Y = 476; // top of the ground strip
export const RANGER_X = 180;

export const RANGER = {
  maxHp: 20,
  attackDamage: 2,
  attackRange: 380,
  attackCooldownMs: 900,
  contactDamage: 2, // damage taken per enemy contact tick
  contactTickMs: 1000,
};

export const ARROW = {
  speed: 550,
};

export const ENEMY = {
  maxHp: 4,
  minSpeed: 90,
  maxSpeed: 150,
  maxAlive: 8,
};

export const SPAWNER = {
  minDelayMs: 1000,
  maxDelayMs: 2800,
};

export const SCROLL = {
  sky: 0, // forest backdrop is not horizontally tileable; scrolling shows a seam
  hills: 45,
  ground: 140,
};
