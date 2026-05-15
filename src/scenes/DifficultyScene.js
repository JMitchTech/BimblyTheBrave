import Phaser from 'phaser';

export default class DifficultyScene extends Phaser.Scene {
  constructor() {
    super({ key: 'DifficultyScene' });
  }

  create() {
    this.cameras.main.fadeIn(600, 0, 0, 0);
    const W = this.scale.width;
    const H = this.scale.height;

    // Background
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0a0a);

    // Title
    this.add.text(W / 2, H * 0.15, 'Choose Your Difficulty', {
      fontSize: '32px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#1a0a00',
      strokeThickness: 6,
    }).setOrigin(0.5);

    // Difficulty options
    const difficulties = [
      {
        key: 'easy',
        label: 'Easy',
        subtitle: 'For the faint of heart',
        desc: 'Enemies deal less damage\nHealth regenerates faster\nMore loot from enemies',
        color: 0x1a4a1a,
        border: 0x00cc44,
        textColor: '#00cc44',
      },
      {
        key: 'normal',
        label: 'Normal',
        subtitle: 'The intended experience',
        desc: 'Balanced combat and rewards\nNormal health regen\nStandard loot drops',
        color: 0x1a2a4a,
        border: 0xf5a800,
        textColor: '#f5a800',
      },
      {
        key: 'hard',
        label: 'Hard',
        subtitle: 'Only for the truly brave',
        desc: 'Enemies hit harder\nNo health regen\nReduced loot drops',
        color: 0x4a1a1a,
        border: 0xcc2200,
        textColor: '#cc2200',
      },
    ];

    difficulties.forEach((diff, i) => {
      const cardX = W * 0.22 + i * (W * 0.28);
      const cardY = H * 0.52;
      const cardW = 230;
      const cardH = 280;

      // Border
      const border = this.add.rectangle(cardX, cardY, cardW + 4, cardH + 4, diff.border)
        .setInteractive({ useHandCursor: true });

      // Card background
      const card = this.add.rectangle(cardX, cardY, cardW, cardH, diff.color);

      // Difficulty label
      this.add.text(cardX, cardY - 100, diff.label, {
        fontSize: '26px',
        fontFamily: '"Cinzel Decorative", serif',
        color: diff.textColor,
        stroke: '#000000',
        strokeThickness: 4,
      }).setOrigin(0.5);

      // Subtitle
      this.add.text(cardX, cardY - 60, diff.subtitle, {
        fontSize: '12px',
        fontFamily: '"Cinzel Decorative", serif',
        fontStyle: 'italic',
        color: '#aaaaaa',
      }).setOrigin(0.5);

      // Description
      this.add.text(cardX, cardY + 30, diff.desc, {
        fontSize: '12px',
        fontFamily: '"Cinzel Decorative", serif',
        color: '#cccccc',
        align: 'center',
        lineSpacing: 8,
      }).setOrigin(0.5, 0).setOrigin(0.5);

      // Hover effects
      border.on('pointerover', () => {
        card.setFillStyle(Phaser.Display.Color.ValueToColor(diff.color).brighten(20).color);
        border.setScale(1.03);
        card.setScale(1.03);
      });

      border.on('pointerout', () => {
        card.setFillStyle(diff.color);
        border.setScale(1);
        card.setScale(1);
      });

      // On click — save difficulty and proceed
      border.on('pointerdown', () => {
        localStorage.setItem('bimbly_difficulty', diff.key);
        this.cameras.main.fadeOut(600, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('LoadingScene');
        });
      });
    });

    // Back hint
    this.add.text(W / 2, H * 0.93, 'Press ESC to return to title', {
      fontSize: '12px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#666666',
    }).setOrigin(0.5);

    this.input.keyboard.once('keydown-ESC', () => {
      this.scene.start('TitleScene');
    });
  }
}