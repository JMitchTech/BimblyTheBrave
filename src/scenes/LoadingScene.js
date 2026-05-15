import Phaser from 'phaser';

export default class LoadingScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LoadingScene' });
  }

  init() {
    this.cameras.main.fadeIn(600, 0, 0, 0);
    const W = this.scale.width;
    const H = this.scale.height;

    // Dark dungeon background
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0a0a);

    // Torch glow — left
    const glowLeft = this.add.graphics();
    glowLeft.fillStyle(0xff8800, 0.04);
    for (let r = 180; r > 0; r -= 20) {
      glowLeft.fillCircle(0, H / 2, r);
    }

    // Torch glow — right
    const glowRight = this.add.graphics();
    glowRight.fillStyle(0xff8800, 0.04);
    for (let r = 180; r > 0; r -= 20) {
      glowRight.fillCircle(W, H / 2, r);
    }

    // Subtle vignette center darkness
    const vignette = this.add.graphics();
    vignette.fillStyle(0x000000, 0.4);
    vignette.fillRect(0, 0, W, H);

    // "Loading the Adventure!" text with glow effect
    const loadingText = this.add.text(W / 2, H * 0.38, 'Loading the Adventure!', {
      fontSize: '34px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#1a0a00',
      strokeThickness: 6,
      shadow: {
        offsetX: 0,
        offsetY: 0,
        color: '#ff8800',
        blur: 20,
        fill: true
      }
    }).setOrigin(0.5);

    // Pulse glow on text
    this.tweens.add({
      targets: loadingText,
      alpha: 0.7,
      duration: 900,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1
    });

    // Progress bar background track
    const barX = W / 2 - 200;
    const barY = H * 0.58;
    const barW = 400;
    const barH = 18;

    // Outer border
    this.add.rectangle(W / 2, barY + barH / 2, barW + 6, barH + 6, 0x3a1a05)
      .setOrigin(0.5);

    // Gold border
    this.add.rectangle(W / 2, barY + barH / 2, barW + 4, barH + 4, 0xc8860a)
      .setOrigin(0.5);

    // Dark track
    this.add.rectangle(W / 2, barY + barH / 2, barW, barH, 0x1a0a00)
      .setOrigin(0.5);

    // Fill bar
    const fillBar = this.add.rectangle(barX, barY, 0, barH, 0xf5a800)
      .setOrigin(0, 0);

    // Percentage text
    const percentText = this.add.text(W / 2, barY + barH + 18, '0%', {
      fontSize: '14px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#c8860a',
    }).setOrigin(0.5);

    // Wire up real Phaser load progress
    this.load.on('progress', (value) => {
      fillBar.width = barW * value;
      percentText.setText(Math.floor(value * 100) + '%');
    });

    this.load.on('complete', () => {
      percentText.setText('100%');
      fillBar.width = barW;
      this.time.delayedCall(1200, () => {
        this.cameras.main.fadeOut(800, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('GameScene');
      });
    });
  });
  }

  preload() {
    // Load all GameScene assets here as the game grows
    this.load.image('background', '/assets/sprites/castle.png');
  }
}