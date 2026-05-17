import Phaser from 'phaser';

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TitleScene' });
  }

  preload() {
    this.load.image('sky', '/assets/sprites/sky.png');
    this.load.image('clouds', '/assets/sprites/clouds.png');
    this.load.image('castle', '/assets/sprites/castle.png');
    this.load.audio('titletheme', '/assets/audio/titletheme.mp3');
  }

  create() {
    this.cameras.main.fadeIn(600, 0, 0, 0);
    const W = this.scale.width;
    const H = this.scale.height;

    // Layer 1 — Sky
    const sky = this.add.image(W / 2, H / 2, 'sky');
    sky.setDisplaySize(W, H);

    // Layer 2 — Scrolling clouds (tileSprite for seamless loop)
    this.cloudLayer = this.add.tileSprite(0, 0, W, H * 0.35, 'clouds');
    this.cloudLayer.setOrigin(0, 0);
    this.cloudLayer.setTileScale(0.7, 0.7);
    this.cloudLayer.setAlpha(0.85);

    // Layer 3 — Castle foreground
    const castle = this.add.image(W / 2, H / 2, 'castle');
    castle.setDisplaySize(W, H);

    // Title
    this.add.text(W / 2, H * 0.5, 'Bimbly the Brave', {
      fontSize: '74px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#1a0a00',
      strokeThickness: 10,
      shadow: {
        offsetX: 3,
        offsetY: 3,
        color: '#000000',
        blur: 0,
        fill: true
      }
    }).setOrigin(0.5);

    // Blinking prompt
    const prompt = this.add.text(W / 2, H * 0.75, 'Press ENTER to Begin', {
      fontSize: '30px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5);

    this.tweens.add({
      targets: prompt,
      alpha: 0,
      duration: 600,
      ease: 'Linear',
      yoyo: true,
      repeat: -1
    });

    // Title music
    this.sound.stopAll();
    this.titleMusic = this.sound.add('titletheme', { loop: true, volume: 0.6 });
    this.titleMusic.play();

    // ENTER to start
    this.input.keyboard.once('keydown-ENTER', () => {
      this.cameras.main.fadeOut(600, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('DifficultyScene');
      });
    });
  }

  update() {
    // Scroll clouds left to right — adjust 0.3 to change speed
    if (this.cloudLayer) {
      this.cloudLayer.tilePositionX -= 0.3;
    }
  }
}