import Phaser from 'phaser';
import { ENEMY } from '../config';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  hp = ENEMY.maxHp;
  isDying = false;
  nextContactAt = 0;
  readonly speed: number;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'enemy_slime');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1);
    this.body!.setSize(36, 36);
    this.play('slime-move');
    this.setFlipX(true); // face left, toward the ranger
    this.speed = Phaser.Math.Between(ENEMY.minSpeed, ENEMY.maxSpeed);
    this.setVelocityX(-this.speed);
  }

  takeDamage(amount: number): boolean {
    if (this.isDying) return false;
    this.hp -= amount;
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(70, () => {
      if (this.active) this.clearTint();
    });
    if (this.hp <= 0) {
      this.die();
      return true;
    }
    return false;
  }

  private die(): void {
    this.isDying = true;
    this.setVelocityX(0);
    (this.body as Phaser.Physics.Arcade.Body).enable = false;
    this.setFlipY(true);
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      y: this.y - 12,
      duration: 300,
      onComplete: () => this.destroy(),
    });
  }
}
