import Phaser from 'phaser';

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TitleScene' });
  }

  preload() {
    this.load.image('background', '/assets/sprites/castle.png');
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    // Background image stretched to fill
    const bg = this.add.image(W / 2, H / 2, 'background');
    bg.setDisplaySize(W, H);

    // Dark overlay so text pops
    const overlay = this.add.graphics();
    overlay.fillStyle(0x000000, 0.35);
    overlay.fillRect(0, 0, W, H);

    // Bottom vignette to ground the text
    const vignette = this.add.graphics();
    vignette.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0, 0, 0.4, 0.4);
    vignette.fillRect(0, H * 0.45, W, H * 0.55);

    // Title
    this.add.text(W / 2, H * 0.30, 'Bimbly the Brave', {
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

    // Subtitle
    this.add.text(W / 2, H * 0.50, 'Little Chef. Big Adventure!', {
      fontSize: '26px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#1a0a00',
      strokeThickness: 5,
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

    // Version tag
    this.add.text(W - 12, H - 12, 'Conjured by Wizardwerks Games', {
      fontSize: '12px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#ffffff',
    }).setOrigin(1, 1);

    // ENTER to start
    this.input.keyboard.once('keydown-ENTER', () => {
      this.scene.start('GameScene');
    });
  }
}