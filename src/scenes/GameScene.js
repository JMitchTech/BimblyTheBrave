import Phaser from 'phaser';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  preload() {
    this.load.image('background', '/assets/sprites/castle.png');
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    // Temporary background until we have a real level
    const bg = this.add.image(W / 2, H / 2, 'background');
    bg.setDisplaySize(W, H);

    // Placeholder text
    this.add.text(W / 2, H / 2, 'The Adventure Begins...', {
      fontSize: '32px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#1a0a00',
      strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(W / 2, H * 0.65, '[ Game World Loading ]', {
      fontSize: '16px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#aaaaaa',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    // ESC to return to title for now
    this.input.keyboard.once('keydown-ESC', () => {
      this.scene.start('TitleScene');
    });
  }
}