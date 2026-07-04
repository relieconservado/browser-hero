import Phaser from 'phaser';
import { RANGER } from '../config';
import type { Enemy } from './Enemy';

export enum RangerState {
  RUN = 'RUN',
  ATTACK = 'ATTACK',
  DEAD = 'DEAD',
}

const ARROW_RELEASE_FRAME = 2;

export class Ranger extends Phaser.Physics.Arcade.Sprite {
  hp = RANGER.maxHp;
  state_: RangerState = RangerState.RUN;

  private nextAttackAt = 0;
  private arrowFiredThisAttack = false;
  private onFireArrow: () => void;

  constructor(scene: Phaser.Scene, x: number, y: number, onFireArrow: () => void) {
    super(scene, x, y, 'ranger_run');
    this.onFireArrow = onFireArrow;
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1);
    this.body!.setSize(40, 56);
    this.play('ranger-run');

    this.on(Phaser.Animations.Events.ANIMATION_UPDATE, this.handleAnimUpdate, this);
    this.on(Phaser.Animations.Events.ANIMATION_COMPLETE_KEY + 'ranger-attack', () => {
      if (this.state_ === RangerState.ATTACK) {
        this.state_ = RangerState.RUN;
        this.play('ranger-run');
      }
    });
  }

  update(time: number, enemies: Enemy[]): void {
    if (this.state_ !== RangerState.RUN) return;

    const target = this.findTarget(enemies);
    if (target && time >= this.nextAttackAt) {
      this.state_ = RangerState.ATTACK;
      this.arrowFiredThisAttack = false;
      this.nextAttackAt = time + RANGER.attackCooldownMs;
      this.play('ranger-attack');
    }
  }

  takeDamage(amount: number): void {
    if (this.state_ === RangerState.DEAD) return;
    this.hp = Math.max(0, this.hp - amount);
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(80, () => this.clearTint());
    if (this.hp <= 0) {
      this.die();
    }
  }

  private findTarget(enemies: Enemy[]): Enemy | null {
    let nearest: Enemy | null = null;
    let nearestDist = Infinity;
    for (const enemy of enemies) {
      if (!enemy.active || enemy.isDying) continue;
      const dist = enemy.x - this.x;
      if (dist > 0 && dist < RANGER.attackRange && dist < nearestDist) {
        nearest = enemy;
        nearestDist = dist;
      }
    }
    return nearest;
  }

  private handleAnimUpdate(
    anim: Phaser.Animations.Animation,
    frame: Phaser.Animations.AnimationFrame,
  ): void {
    if (
      anim.key === 'ranger-attack' &&
      frame.index - 1 >= ARROW_RELEASE_FRAME &&
      !this.arrowFiredThisAttack &&
      this.state_ === RangerState.ATTACK
    ) {
      this.arrowFiredThisAttack = true;
      this.onFireArrow();
    }
  }

  private die(): void {
    this.state_ = RangerState.DEAD;
    this.stop();
    this.setTint(0x666666);
    this.setAngle(-90);
    this.emit('died');
  }
}
