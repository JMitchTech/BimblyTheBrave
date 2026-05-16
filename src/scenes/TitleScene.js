import Phaser from 'phaser';

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super({ key: 'TitleScene' });
  }

  preload() {
    this.load.image('background', '/assets/sprites/castle.png');
    this.load.audio('titletheme', '/assets/audio/titletheme.mp3');
  }

  create() {
    this.cameras.main.fadeIn(600, 0, 0, 0);
    const W = this.scale.width;
    const H = this.scale.height;

    const bg = this.add.image(W / 2, H / 2, 'background');
    bg.setDisplaySize(W, H);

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

    const prompt = this.add.text(W / 2, H * 0.8, 'Press ENTER to Begin', {
      fontSize: '20px',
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

    // Only start if not already playing
    if (!this.sound.get('titletheme')) {
      this.titleMusic = this.sound.add('titletheme', { loop: true, volume: 0.6 });
      this.titleMusic.play();
    }

    this.input.keyboard.once('keydown-ENTER', () => {
      this.cameras.main.fadeOut(600, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('DifficultyScene');
      });
    });
  }
}