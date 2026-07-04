# Browser Hero

A pixel-art idle/action side-scroller for the browser, inspired by Taskbar Hero.
One hero — the **Ranger** — runs endlessly, auto-attacking enemies with arrows.
No manual combat controls: watch, and count the kills.

## Play (dev)

```bash
npm install
npm run dev
```

Open http://localhost:5173 and click to start.

## Build

```bash
npm run build   # outputs static site to dist/
```

## Tech

- [Phaser 3](https://phaser.io/) — game engine (arcade physics, animations, timers)
- [Vite](https://vitejs.dev/) + TypeScript
- Pixel art generated via MCP servers (`frame-ronin` for AI art, `2d-assets` for placeholders)

## Structure

```
public/assets/       PNG sprite sheets and backgrounds
src/main.ts          Phaser game config
src/config.ts        All tunable gameplay numbers
src/scenes/          BootScene (preload) and GameScene (world, HUD)
src/entities/        Ranger (RUN/ATTACK/DEAD FSM), Enemy, Arrow
src/systems/         EnemySpawner (random timed spawns)
raw_assets/          Raw AI-generated art + generation script (not shipped)
```

## Gameplay tuning

Everything lives in `src/config.ts`: ranger HP/damage/range/cooldown,
enemy HP/speed/cap, spawn intervals, and parallax scroll speeds.

## MVP scope

Included: one ranger, auto-run, auto-attack, ranged arrows, random enemy
spawns, HP/damage, kill counter, game over + restart.

Excluded (for later): equipment, inventory, skills, leveling, bosses, shops,
multiple characters, login, multiplayer.
