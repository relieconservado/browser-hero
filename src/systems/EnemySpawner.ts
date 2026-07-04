import Phaser from 'phaser';
import { ENEMY, GAME_WIDTH, GROUND_Y, SPAWNER } from '../config';
import { Enemy } from '../entities/Enemy';

export class EnemySpawner {
  private scene: Phaser.Scene;
  private group: Phaser.Physics.Arcade.Group;
  private timer?: Phaser.Time.TimerEvent;
  private running = false;

  constructor(scene: Phaser.Scene, group: Phaser.Physics.Arcade.Group) {
    this.scene = scene;
    this.group = group;
  }

  start(): void {
    this.running = true;
    this.scheduleNext();
  }

  stop(): void {
    this.running = false;
    this.timer?.remove();
  }

  private scheduleNext(): void {
    const delay = Phaser.Math.Between(SPAWNER.minDelayMs, SPAWNER.maxDelayMs);
    this.timer = this.scene.time.delayedCall(delay, () => {
      if (!this.running) return;
      this.spawn();
      this.scheduleNext();
    });
  }

  private spawn(): void {
    if (this.group.countActive(true) >= ENEMY.maxAlive) return;
    const enemy = new Enemy(this.scene, GAME_WIDTH + 60, GROUND_Y);
    this.group.add(enemy);
    // group.add can reset body velocity to group defaults, so reapply it
    enemy.setVelocityX(-enemy.speed);
  }
}
