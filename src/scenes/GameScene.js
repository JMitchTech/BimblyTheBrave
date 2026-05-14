import { getDifficulty } from '../data/difficulty.js';
import Phaser from 'phaser';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
    this.isPaused = false;
    this.health = 100;
  }

  preload() {
    this.load.image('bimbly', '/assets/sprites/bimbly.png');
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    // Castle room background
    this.add.rectangle(W / 2, H / 2, W, H, 0x1a1a2e);
    this.add.rectangle(W / 2, H * 0.35, W, H * 0.7, 0x2a2a3e);

    // Brick lines horizontal
    for (let y = 60; y < H * 0.72; y += 40) {
      this.add.rectangle(W / 2, y, W, 2, 0x1a1a2e);
    }

    // Brick lines vertical
    for (let row = 0; row < 8; row++) {
      const offset = row % 2 === 0 ? 0 : 60;
      for (let x = offset; x < W; x += 120) {
        this.add.rectangle(x, 60 + row * 40, 2, 38, 0x1a1a2e);
      }
    }

    // Floor
    this.add.rectangle(W / 2, H - 30, W, 60, 0x3a2a1a);
    this.add.rectangle(W / 2, H - 58, W, 4, 0x5a4a2a);

    // Physics
    this.physics.world.gravity.y = 1300;

    // Bimbly
    this.bimbly = this.physics.add.sprite(W / 2, H - 120, 'bimbly');
    this.bimbly.setScale(0.03);
    this.bimbly.setCollideWorldBounds(true);

    // Floor collider
    const floor = this.physics.add.staticGroup();
    const floorBlock = this.add.rectangle(W / 2, H - 28, W, 56, 0x000000, 0);
    this.physics.add.existing(floorBlock, true);
    this.physics.add.collider(this.bimbly, floorBlock);

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    });

    // HUD
    this.add.rectangle(110, 24, 204, 20, 0x000000).setScrollFactor(0);
    this.add.rectangle(110, 24, 200, 16, 0x8b0000).setScrollFactor(0);
    this.healthBar = this.add.rectangle(110, 24, 200, 16, 0x00cc44)
      .setScrollFactor(0).setOrigin(0.5);
    this.add.text(12, 14, 'HP', {
      fontSize: '13px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#ffffff',
    }).setScrollFactor(0);

    // Health regen
    const diff = getDifficulty();
    this.health = 100;
    this.maxHealth = 100;

    if (diff.regenRate > 0) {
      this.time.addEvent({
        delay: 3000,
        callback: () => {
          if (!this.isPaused && this.health < this.maxHealth) {
            this.health = Math.min(this.maxHealth, this.health + diff.regenRate);
            this.healthBar.width = (this.health / this.maxHealth) * 200;
        }
      },
      loop: true
  });
}

    // Room label
    this.add.text(W / 2, 16, 'The Castle Kitchen', {
      fontSize: '16px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5, 0).setScrollFactor(0);

    // ESC key — toggle pause
    this.input.keyboard.on('keydown-ESC', () => {
      this.isPaused ? this.resumeGame() : this.pauseGame();
    });

    // Build pause menu (hidden by default)
    this.buildPauseMenu(W, H);
  }

  buildPauseMenu(W, H) {
    this.pauseGroup = this.add.group();

    // Dark overlay
    const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.65)
      .setScrollFactor(0).setDepth(10);

    // Menu panel
    const panel = this.add.rectangle(W / 2, H / 2, 300, 260, 0x2a1a0a)
      .setScrollFactor(0).setDepth(10);

    // Gold border
    const border = this.add.rectangle(W / 2, H / 2, 304, 264, 0xc8860a)
      .setScrollFactor(0).setDepth(9);

    // Title
    const title = this.add.text(W / 2, H / 2 - 100, '— Paused —', {
      fontSize: '22px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(11);

    // Button helper
    const makeButton = (y, label, callback) => {
      const btn = this.add.rectangle(W / 2, y, 220, 44, 0x3a2a0a)
        .setScrollFactor(0).setDepth(11).setInteractive({ useHandCursor: true });

      const btnBorder = this.add.rectangle(W / 2, y, 224, 48, 0x8a6a2a)
        .setScrollFactor(0).setDepth(10);

      const btnText = this.add.text(W / 2, y, label, {
        fontSize: '16px',
        fontFamily: '"Cinzel Decorative", serif',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 3,
      }).setOrigin(0.5).setScrollFactor(0).setDepth(12);

      btn.on('pointerover', () => btn.setFillStyle(0x5a3a10));
      btn.on('pointerout', () => btn.setFillStyle(0x3a2a0a));
      btn.on('pointerdown', callback);

      this.pauseGroup.addMultiple([btn, btnBorder, btnText]);
    };

    makeButton(H / 2 - 30, 'Save Game', () => {
      this.saveGame();
    });

    makeButton(H / 2 + 30, 'Return to Title', () => {
      this.resumeGame();
      this.scene.start('TitleScene');
    });

    makeButton(H / 2 + 90, 'Quit Game', () => {
      window.close();
    });

    this.pauseGroup.addMultiple([overlay, panel, border, title]);

    // Hide by default
    this.pauseGroup.setVisible(false);
  }

  pauseGame() {
    this.isPaused = true;
    this.physics.pause();
    this.pauseGroup.setVisible(true);
  }

  resumeGame() {
    this.isPaused = false;
    this.physics.resume();
    this.pauseGroup.setVisible(false);
  }

  saveGame() {
    const saveData = {
      health: this.health,
      position: {
        x: this.bimbly.x,
        y: this.bimbly.y
      },
      scene: 'GameScene',
      timestamp: new Date().toISOString()
    };
    localStorage.setItem('bimbly_save', JSON.stringify(saveData));

    // Flash confirmation
    const W = this.scale.width;
    const H = this.scale.height;
    const msg = this.add.text(W / 2, H / 2 + 140, '✦ Game Saved! ✦', {
      fontSize: '14px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#00ff88',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(13);

    this.time.delayedCall(1500, () => msg.destroy());
  }

  update() {
    if (this.isPaused) return;

    const onGround = this.bimbly.body.blocked.down;
    const speed = 220;

    if (this.cursors.left.isDown || this.wasd.left.isDown) {
      this.bimbly.setVelocityX(-speed);
      this.bimbly.setFlipX(true);
    } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
      this.bimbly.setVelocityX(speed);
      this.bimbly.setFlipX(false);
    } else {
      this.bimbly.setVelocityX(0);
    }

    if ((this.cursors.up.isDown || this.wasd.up.isDown) && onGround) {
      this.bimbly.setVelocityY(-600);
    }
  }
}