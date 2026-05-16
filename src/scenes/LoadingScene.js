import Phaser from 'phaser';

export default class LoadingScene extends Phaser.Scene {
  constructor() {
    super({ key: 'LoadingScene' });
  }

  init() {
    const W = this.scale.width;
    const H = this.scale.height;

    // Dark dungeon background
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0a0a);

    // Torch glow left
    const glowLeft = this.add.graphics();
    glowLeft.fillStyle(0xff8800, 0.04);
    for (let r = 180; r > 0; r -= 20) glowLeft.fillCircle(0, H / 2, r);

    // Torch glow right
    const glowRight = this.add.graphics();
    glowRight.fillStyle(0xff8800, 0.04);
    for (let r = 180; r > 0; r -= 20) glowRight.fillCircle(W, H / 2, r);

    // Vignette
    const vignette = this.add.graphics();
    vignette.fillStyle(0x000000, 0.4);
    vignette.fillRect(0, 0, W, H);

    // Loading text
    const loadingText = this.add.text(W / 2, H * 0.38, 'Loading the Adventure!', {
      fontSize: '34px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#1a0a00',
      strokeThickness: 6,
      shadow: { offsetX: 0, offsetY: 0, color: '#ff8800', blur: 20, fill: true }
    }).setOrigin(0.5);

    this.tweens.add({
      targets: loadingText,
      alpha: 0.7,
      duration: 900,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1
    });

    // Progress bar
    const barX = W / 2 - 200;
    const barY = H * 0.58;
    const barW = 400;
    const barH = 18;

    this.add.rectangle(W / 2, barY + barH / 2, barW + 6, barH + 6, 0x3a1a05).setOrigin(0.5);
    this.add.rectangle(W / 2, barY + barH / 2, barW + 4, barH + 4, 0xc8860a).setOrigin(0.5);
    this.add.rectangle(W / 2, barY + barH / 2, barW, barH, 0x1a0a00).setOrigin(0.5);

    const fillBar = this.add.rectangle(barX, barY, 0, barH, 0xf5a800).setOrigin(0, 0);

    const percentText = this.add.text(W / 2, barY + barH + 18, '0%', {
      fontSize: '14px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#c8860a',
    }).setOrigin(0.5);

    // Animate bar over 3 seconds regardless of actual load time
    this.tweens.add({
      targets: fillBar,
      width: barW,
      duration: 3000,
      ease: 'Linear',
      onUpdate: () => {
        const pct = Math.floor((fillBar.width / barW) * 100);
        percentText.setText(pct + '%');
      },
      onComplete: () => {
        percentText.setText('100%');
        this.cameras.main.fadeOut(400, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('GameScene');
        });
      }
    });
  }

  preload() {
    this.load.image('bimbly1', '/assets/sprites/bimbly1.png');
    this.load.image('bimbly2', '/assets/sprites/bimbly2.png');
    this.load.image('bimbly3', '/assets/sprites/bimbly3.png');
    this.load.image('bimblymoving1', '/assets/sprites/bimblymoving1.png');
    this.load.image('bimblymoving2', '/assets/sprites/bimblymoving2.png');
    this.load.image('bimblymoving3', '/assets/sprites/bimblymoving3.png');
    this.load.image('shadeghoul', '/assets/sprites/shadeghoul.png');
    this.load.image('bones', '/assets/sprites/bones.png');
    this.load.image('burst', '/assets/sprites/burst.png');
    this.load.image('kitchenscene', '/assets/sprites/kitchenscene.png');
    this.load.image('corridor', '/assets/sprites/corridor.png');
    this.load.image('shadowball', '/assets/sprites/shadowball.png');
    this.load.image('pasta', '/assets/sprites/pasta.png');
    this.load.image('background', '/assets/sprites/castle.png');
    this.load.audio('ambient', '/assets/audio/ambient.mp3');
    this.load.audio('battle', '/assets/audio/battle.mp3');
  }
}