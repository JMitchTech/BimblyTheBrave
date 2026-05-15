import Phaser from 'phaser';

export default class Room2Scene extends Phaser.Scene {
  constructor() {
    super({ key: 'Room2Scene' });
  }

  init(data) {
    this.playerHealth = data.playerHealth || 100;
    this.xp = data.xp || 0;
    this.level = data.level || 1;
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    this.add.rectangle(W / 2, H / 2, W, H, 0x0d0d1a);

    this.add.text(W / 2, H / 2 - 40, 'The Castle Corridor', {
      fontSize: '28px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#000000',
      strokeThickness: 6,
    }).setOrigin(0.5);

    this.add.text(W / 2, H / 2 + 20, 'Coming Soon...', {
      fontSize: '16px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#888888',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.add.text(W / 2, H * 0.8, 'Press ESC to return to title', {
      fontSize: '12px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#555555',
    }).setOrigin(0.5);

    this.input.keyboard.once('keydown-ESC', () => {
      this.scene.start('TitleScene');
    });

    this.cameras.main.fadeIn(400, 0, 0, 0);
  }
}