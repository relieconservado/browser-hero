import Phaser from 'phaser';
import { ARROW } from '../config';

export class Arrow extends Phaser.Physics.Arcade.Image {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'arrow');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setVelocityX(ARROW.speed);
  }
}
