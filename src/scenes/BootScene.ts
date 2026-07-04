import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload(): void {
    this.load.spritesheet('ranger_run', 'assets/ranger_run.png', {
      frameWidth: 64,
      frameHeight: 64,
    });
    this.load.spritesheet('ranger_attack', 'assets/ranger_attack.png', {
      frameWidth: 64,
      frameHeight: 64,
    });
    this.load.spritesheet('enemy_slime', 'assets/enemy_slime.png', {
      frameWidth: 48,
      frameHeight: 48,
    });
    this.load.image('arrow', 'assets/arrow.png');
    this.load.image('bg_sky', 'assets/bg_sky.png');
    this.load.image('bg_hills', 'assets/bg_hills.png');
    this.load.image('ground_tile', 'assets/ground_tile.png');
  }

  create(): void {
    this.anims.create({
      key: 'ranger-run',
      frames: this.anims.generateFrameNumbers('ranger_run', { start: 0, end: 5 }),
      frameRate: 10,
      repeat: -1,
    });
    this.anims.create({
      key: 'ranger-attack',
      frames: this.anims.generateFrameNumbers('ranger_attack', { start: 0, end: 3 }),
      frameRate: 12,
      repeat: 0,
    });
    this.anims.create({
      key: 'slime-move',
      frames: this.anims.generateFrameNumbers('enemy_slime', { start: 0, end: 3 }),
      frameRate: 8,
      repeat: -1,
    });

    this.scene.start('Game');
  }
}
