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

  preload() {
    this.load.image('corridor', '/assets/sprites/corridor.png');
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    const bg = this.add.image(W / 2, H / 2, 'corridor');
    bg.setDisplaySize(W, H);

    this.add.text(W / 2, H * 0.08, 'The Castle Corridor', {
      fontSize: '18px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    this.add.text(W / 2, H * 0.92, 'Press ESC to return to title', {
      fontSize: '11px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#888888',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.input.keyboard.once('keydown-ESC', () => {
      this.cameras.main.fadeOut(600, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('TitleScene');
      });
    });

    this.cameras.main.fadeIn(600, 0, 0, 0);
  }
}