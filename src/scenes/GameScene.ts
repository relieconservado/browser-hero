import Phaser from 'phaser';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  GROUND_Y,
  RANGER_X,
  RANGER,
  SCROLL,
} from '../config';
import { Ranger } from '../entities/Ranger';
import { Enemy } from '../entities/Enemy';
import { Arrow } from '../entities/Arrow';
import { EnemySpawner } from '../systems/EnemySpawner';

export class GameScene extends Phaser.Scene {
  private ranger!: Ranger;
  private enemies!: Phaser.Physics.Arcade.Group;
  private arrows!: Phaser.Physics.Arcade.Group;
  private spawner!: EnemySpawner;

  private sky!: Phaser.GameObjects.TileSprite;
  private hills!: Phaser.GameObjects.TileSprite;
  private ground!: Phaser.GameObjects.TileSprite;

  private hpBar!: Phaser.GameObjects.Graphics;
  private killText!: Phaser.GameObjects.Text;
  private kills = 0;

  private started = false;
  private gameOver = false;

  constructor() {
    super('Game');
  }

  create(data: { autostart?: boolean }): void {
    this.kills = 0;
    this.started = false;
    this.gameOver = false;

    this.sky = this.add
      .tileSprite(0, 0, GAME_WIDTH, GAME_HEIGHT, 'bg_sky')
      .setOrigin(0, 0);
    this.hills = this.add
      .tileSprite(0, GROUND_Y, GAME_WIDTH, 200, 'bg_hills')
      .setOrigin(0, 1);
    this.ground = this.add
      .tileSprite(0, GROUND_Y, GAME_WIDTH, 64, 'ground_tile')
      .setOrigin(0, 0);

    this.enemies = this.physics.add.group();
    this.arrows = this.physics.add.group();
    this.spawner = new EnemySpawner(this, this.enemies);

    this.ranger = new Ranger(this, RANGER_X, GROUND_Y, () => this.fireArrow());
    this.ranger.on('died', () => this.onGameOver());

    this.physics.add.overlap(this.arrows, this.enemies, (arrowObj, enemyObj) => {
      const arrow = arrowObj as Arrow;
      const enemy = enemyObj as Enemy;
      if (enemy.isDying) return;
      arrow.destroy();
      const killed = enemy.takeDamage(RANGER.attackDamage);
      if (killed) {
        this.kills += 1;
        this.killText.setText(`Kills: ${this.kills}`);
      }
    });

    this.createHud();

    if (data?.autostart) {
      this.startGame();
    } else {
      this.showTitleOverlay();
    }
  }

  update(time: number, delta: number): void {
    if (!this.started) return;

    const dt = delta / 1000;
    if (!this.gameOver) {
      this.sky.tilePositionX += SCROLL.sky * dt;
      this.hills.tilePositionX += SCROLL.hills * dt;
      this.ground.tilePositionX += SCROLL.ground * dt;
    }

    const enemies = this.enemies.getChildren() as Enemy[];
    this.ranger.update(time, enemies);

    for (const enemy of enemies) {
      if (!enemy.active || enemy.isDying) continue;
      // stop at the ranger and deal contact damage on a tick
      if (enemy.x - this.ranger.x < 56) {
        enemy.setVelocityX(0);
        if (!this.gameOver && time >= enemy.nextContactAt) {
          enemy.nextContactAt = time + RANGER.contactTickMs;
          this.ranger.takeDamage(RANGER.contactDamage);
          this.drawHpBar();
        }
      }
    }

    for (const arrowObj of this.arrows.getChildren().slice()) {
      const arrow = arrowObj as Arrow;
      if (arrow.active && arrow.x > GAME_WIDTH + 40) arrow.destroy();
    }
  }

  private fireArrow(): void {
    if (this.gameOver) return;
    const arrow = new Arrow(this, this.ranger.x + 30, this.ranger.y - 36);
    this.arrows.add(arrow);
    (arrow.body as Phaser.Physics.Arcade.Body).velocity.x = 550;
  }

  private startGame(): void {
    this.started = true;
    this.spawner.start();
  }

  private onGameOver(): void {
    this.gameOver = true;
    this.spawner.stop();
    this.physics.pause();
    this.drawHpBar();

    this.addOverlay([
      { text: 'GAME OVER', size: 48, color: '#ff6b6b', dy: -40 },
      { text: `Kills: ${this.kills}`, size: 24, color: '#ffffff', dy: 16 },
      { text: 'Click to restart', size: 18, color: '#cccccc', dy: 56 },
    ]);
    this.input.once('pointerdown', () => this.scene.restart({ autostart: true }));
  }

  private showTitleOverlay(): void {
    const overlay = this.addOverlay([
      { text: 'BROWSER HERO', size: 56, color: '#ffd866', dy: -40 },
      { text: 'An idle pixel adventure', size: 20, color: '#ffffff', dy: 20 },
      { text: 'Click to start', size: 18, color: '#cccccc', dy: 60 },
    ]);
    this.input.once('pointerdown', () => {
      overlay.destroy(true);
      this.startGame();
    });
  }

  private addOverlay(
    lines: { text: string; size: number; color: string; dy: number }[],
  ): Phaser.GameObjects.Container {
    const dim = this.add
      .rectangle(0, 0, GAME_WIDTH, GAME_HEIGHT, 0x000000, 0.6)
      .setOrigin(0, 0);
    const items: Phaser.GameObjects.GameObject[] = [dim];
    for (const line of lines) {
      items.push(
        this.add
          .text(GAME_WIDTH / 2, GAME_HEIGHT / 2 + line.dy, line.text, {
            fontFamily: 'monospace',
            fontSize: `${line.size}px`,
            color: line.color,
            fontStyle: 'bold',
          })
          .setOrigin(0.5),
      );
    }
    return this.add.container(0, 0, items).setDepth(100);
  }

  private createHud(): void {
    this.hpBar = this.add.graphics().setDepth(50);
    this.drawHpBar();
    this.killText = this.add
      .text(GAME_WIDTH - 16, 14, 'Kills: 0', {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#ffffff',
        fontStyle: 'bold',
      })
      .setOrigin(1, 0)
      .setDepth(50);
    this.add
      .text(16, 40, 'Browser Hero — Ranger', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#aaaacc',
      })
      .setDepth(50);
  }

  private drawHpBar(): void {
    const width = 220;
    const height = 18;
    const ratio = this.ranger ? this.ranger.hp / RANGER.maxHp : 1;
    this.hpBar.clear();
    this.hpBar.fillStyle(0x222233, 1).fillRect(16, 14, width, height);
    this.hpBar
      .fillStyle(ratio > 0.35 ? 0x4caf50 : 0xe53935, 1)
      .fillRect(16, 14, width * Math.max(0, ratio), height);
    this.hpBar.lineStyle(2, 0x000000, 1).strokeRect(16, 14, width, height);
  }
}
