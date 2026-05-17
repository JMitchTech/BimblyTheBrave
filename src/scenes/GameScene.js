import Phaser from 'phaser';
import { getDifficulty } from '../data/difficulty.js';

export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
    this.isPaused = false;
    this.health = 100;
    this.maxHealth = 100;
    this.inCombat = false;
    this.enemyDefeated = false;
    this.xp = 0;
    this.maxXp = 100;
    this.level = 1;
    this.inventory = [];
    this.inventoryOpen = false;
    this.inventoryBuilt = false;
    this.bonesLooted = false;
    this.pendingLoot = null;
    this.ghoulTriggered = false;
    this.ghoulArrived = false;
  }

  init(data) {
    this.inCombat = false;
    this.bonesLooted = false;
    this.enemyDefeated = false;
    this.inventoryBuilt = false;
    this.inventoryOpen = false;
    this.pendingLoot = null;
    this.ghoulTriggered = false;
    this.ghoulArrived = false;
    if (data && data.playerHealth !== undefined) this.health = data.playerHealth;
    if (data && data.enemyDefeated) this.enemyDefeated = true;
    if (data && data.xp !== undefined) this.xp = data.xp;
    if (data && data.level !== undefined) this.level = data.level;
    if (data && data.loot) this.pendingLoot = data.loot;

    const saved = localStorage.getItem('bimbly_inventory');
    if (saved) this.inventory = JSON.parse(saved);
  }

  preload() {
    this.load.image('bimbly1', '/assets/sprites/bimbly1.png');
    this.load.image('bimblymoving1', '/assets/sprites/bimblymoving1.png');
    this.load.image('bimblymoving2', '/assets/sprites/bimblymoving2.png');
    this.load.image('bimblymoving3', '/assets/sprites/bimblymoving3.png');
    this.load.image('shadeghoul', '/assets/sprites/shadeghoul.png');
    this.load.image('bones', '/assets/sprites/bones.png');
    this.load.image('burst', '/assets/sprites/burst.png');
    this.load.image('kitchenscene', '/assets/sprites/kitchenscene.png');
  }

  create() {
    this.cameras.main.fadeIn(600, 0, 0, 0);
    const W = this.scale.width;
    const H = this.scale.height;

    // Background
    const bg = this.add.image(W / 2, H / 2, 'kitchenscene');
    bg.setDisplaySize(W, H);
    this.addFireGlows();

    // Physics
    this.physics.world.gravity.y = 1650;
    this.physics.world.setBoundsCollision(true, false, true, true);

    // Bimbly
    this.bimbly = this.physics.add.sprite(150, H - 120, 'bimbly1');
    this.bimbly.setScale(0.04);
    this.bimbly.setCollideWorldBounds(true);

    // Floor collider
    const floorBlock = this.add.rectangle(W / 2, H - 28, W, 56, 0x000000, 0);
    this.physics.add.existing(floorBlock, true);
    this.physics.add.collider(this.bimbly, floorBlock);

    // Spawn ghoul or bones
    if (!this.enemyDefeated) {
      this.spawnGhoul(W, H);
    } else {
      this.spawnBones(W, H);
    }

    // Input
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = this.input.keyboard.addKeys({
      up: Phaser.Input.Keyboard.KeyCodes.W,
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D
    });
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.tKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.T);
    this.iKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.I);

    // Walk animation
    this.walkFrame = 1;
    this.time.addEvent({
      delay: 120,
      callback: () => {
        if (this.isPaused || this.inCombat) return;
        const moving = this.cursors.left.isDown || this.cursors.right.isDown ||
                       this.wasd.left.isDown || this.wasd.right.isDown;
        if (moving) {
          this.walkFrame = (this.walkFrame % 3) + 1;
          this.bimbly.setTexture(`bimblymoving${this.walkFrame}`);
        } else {
          this.bimbly.setTexture('bimbly1');
          this.walkFrame = 1;
        }
      },
      loop: true
    });

    // HUD
    this.buildHUD(W, H);

    // Fade out title theme if still playing
    const titleTheme = this.sound.get('titletheme');
    if (titleTheme && titleTheme.isPlaying) {
      this.tweens.add({
        targets: titleTheme,
        volume: 0,
        duration: 1000,
        onComplete: () => titleTheme.stop()
  });
}

    // Ambient music
    this.ambientMusic = this.sound.add('ambient', { loop: true, volume: 0.5 });
    this.ambientMusic.play();

    // Health regen
    const diff = getDifficulty();
    if (diff.regenRate > 0) {
      this.time.addEvent({
        delay: 3000,
        callback: () => {
          if (!this.isPaused && this.health < this.maxHealth) {
            this.health = Math.min(this.maxHealth, this.health + diff.regenRate);
            this.updateHealthBar();
          }
        },
        loop: true
      });
    }

    // ESC key
    this.input.keyboard.on('keydown-ESC', () => {
      if (this.inventoryOpen) {
        this.closeInventory();
        return;
      }
      this.isPaused ? this.resumeGame() : this.pauseGame();
    });

    this.buildPauseMenu(W, H);
  }

  spawnGhoul(W, H) {
    this.ghoulTriggered = false;
    this.ghoulArrived = false;

    this.combatPrompt = this.add.text(W / 2, H * 0.82, 'Press SPACE to fight!', {
      fontSize: '16px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#ff4444',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(5).setVisible(false);

    this.tweens.add({
      targets: this.combatPrompt,
      alpha: 0,
      duration: 500,
      ease: 'Linear',
      yoyo: true,
      repeat: -1
    });
  }

  triggerGhoulEntrance(W, H) {
    this.ghoulTriggered = true;
    this.bimbly.setVelocityX(0);
    this.inCombat = true;

    // Stop ambient, start battle music
    if (this.ambientMusic) this.ambientMusic.stop();
    this.battleMusic = this.sound.add('battle', { loop: true, volume: 0.6 });
    this.battleMusic.play();

    this.time.delayedCall(600, () => {
      this.shadeghoul = this.physics.add.sprite(W + 100, H - 120, 'shadeghoul');
      this.shadeghoul.setScale(0.033);
      this.shadeghoul.body.setAllowGravity(false);
      this.shadeghoul.setCollideWorldBounds(false);

      this.ghoulLabel = this.add.text(W + 100, H - 200, 'Shadeghoul', {
        fontSize: '16px',
        fontFamily: '"Cinzel Decorative", serif',
        color: '#ff2222',
        stroke: '#000000',
        strokeThickness: 4,
      }).setOrigin(0.5).setAlpha(0);

      this.tweens.add({
        targets: [this.shadeghoul, this.ghoulLabel],
        x: W - 160,
        duration: 2500,
        ease: 'Sine.easeOut',
        onComplete: () => {
          this.tweens.add({
            targets: this.shadeghoul,
            y: this.shadeghoul.y - 10,
            duration: 1200,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
          });

          this.tweens.add({
            targets: this.ghoulLabel,
            alpha: 1,
            duration: 400,
          });

          this.ghoulArrived = true;
          this.inCombat = false;
          this.combatPrompt.setVisible(true);
        }
      });
    });
  }

  spawnBones(W, H) {
    this.bones = this.add.image(W - 160, H - 72, 'bones');
    this.bones.setScale(0.04);

    this.lootPrompt = this.add.text(W - 160, H - 110, 'Press T to loot', {
      fontSize: '11px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5).setVisible(false);

    this.tweens.add({
      targets: this.lootPrompt,
      alpha: 0,
      duration: 500,
      ease: 'Linear',
      yoyo: true,
      repeat: -1
    });
  }

  addFireGlows() {
  const glowPoints = [
    // Chandelier — 5 individual candles
    { x: 320, y: 85,  color: 0xffcc44, w: 40, h: 30 },
    { x: 340, y: 66,  color: 0xffcc44, w: 40, h: 30 },
    { x: 420, y: 63,  color: 0xffcc44, w: 40, h: 30 },
    { x: 480, y: 62,  color: 0xffcc44, w: 40, h: 30 },
    { x: 500, y: 79,  color: 0xffcc44, w: 40, h: 30 },
    // Stove fire
    { x: 480, y: 360, color: 0xff6600, w: 180, h: 100 },
  ];

  glowPoints.forEach(glow => {
    const g = this.add.graphics();
    g.setDepth(2);
    g.setBlendMode(Phaser.BlendModes.ADD);

    const drawGlow = (alpha) => {
      g.clear();
      const steps = 5;
      for (let i = steps; i >= 1; i--) {
        const scaleX = glow.w * (i / steps);
        const scaleY = glow.h * (i / steps);
        const a = alpha * (1.2 - i / steps);
        g.fillStyle(glow.color, Math.min(a, 0.15));
        g.fillEllipse(glow.x, glow.y, scaleX, scaleY);
      }
    };

    drawGlow(0.12);

    const baseAlpha = { val: 0.12 };
    this.tweens.add({
      targets: baseAlpha,
      val: 0.06,
      duration: Phaser.Math.Between(300, 600),
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
      delay: Phaser.Math.Between(0, 500),
      onUpdate: () => drawGlow(baseAlpha.val)
    });
  });
}

  buildHUD(W, H) {
    this.add.text(12, 12, 'HP', {
      fontSize: '12px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#ffffff',
    }).setScrollFactor(0).setDepth(5);

    this.add.rectangle(112, 20, 204, 16, 0x000000).setScrollFactor(0).setDepth(5);
    this.add.rectangle(112, 20, 200, 12, 0x8b0000).setScrollFactor(0).setDepth(5);
    this.healthBar = this.add.rectangle(13, 20, 200, 12, 0x00cc44)
      .setScrollFactor(0).setDepth(5).setOrigin(0, 0.5);

    this.add.text(220, 30, 'XP', {
      fontSize: '16px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#aaaaff',
    }).setScrollFactor(0).setDepth(5);

    this.add.rectangle(112, 38, 204, 10, 0x000000).setScrollFactor(0).setDepth(5);
    this.add.rectangle(112, 38, 200, 6, 0x222244).setScrollFactor(0).setDepth(5);
    this.xpBar = this.add.rectangle(13, 38, 0, 6, 0x6666ff)
      .setScrollFactor(0).setDepth(5).setOrigin(0, 0.5);

    this.levelText = this.add.text(220, 12, `LVL ${this.level}`, {
      fontSize: '12px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#000000',
      strokeThickness: 3,
    }).setScrollFactor(0).setDepth(5);

    this.add.text(W / 2, 14, 'The Castle Kitchen', {
      fontSize: '15px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5, 0).setScrollFactor(0).setDepth(5);

    this.add.text(W - 10, 14, '[I] Inventory', {
      fontSize: '11px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#888888',
    }).setOrigin(1, 0).setScrollFactor(0).setDepth(5);

    this.exitPrompt = this.add.text(W - 10, H / 2, '▶', {
      fontSize: '20px',
      color: '#f5a800',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(1, 0.5).setDepth(5).setVisible(false);

    this.updateHealthBar();
    this.updateXPBar();
  }

  updateHealthBar() {
    this.healthBar.width = (this.health / this.maxHealth) * 200;
  }

  updateXPBar() {
    this.xpBar.width = (this.xp / this.maxXp) * 200;
    this.levelText.setText(`LVL ${this.level}`);
  }

  buildPauseMenu(W, H) {
    this.pauseGroup = this.add.group();

    const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.65)
      .setScrollFactor(0).setDepth(10);
    const border = this.add.rectangle(W / 2, H / 2, 304, 264, 0xc8860a)
      .setScrollFactor(0).setDepth(9);
    const panel = this.add.rectangle(W / 2, H / 2, 300, 260, 0x2a1a0a)
      .setScrollFactor(0).setDepth(10);
    const title = this.add.text(W / 2, H / 2 - 100, '— Paused —', {
      fontSize: '22px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(11);

    const makeButton = (y, label, callback) => {
      const btnBorder = this.add.rectangle(W / 2, y, 224, 48, 0x8a6a2a)
        .setScrollFactor(0).setDepth(10);
      const btn = this.add.rectangle(W / 2, y, 220, 44, 0x3a2a0a)
        .setScrollFactor(0).setDepth(11).setInteractive({ useHandCursor: true });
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

    makeButton(H / 2 - 30, 'Save Game', () => this.saveGame());
    makeButton(H / 2 + 30, 'Return to Title', () => {
      if (this.ambientMusic) this.ambientMusic.stop();
      this.resumeGame();
      this.scene.start('TitleScene');
    });
    makeButton(H / 2 + 90, 'Quit Game', () => window.close());

    this.pauseGroup.addMultiple([overlay, panel, border, title]);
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
      xp: this.xp,
      level: this.level,
      scene: 'GameScene',
      timestamp: new Date().toISOString()
    };
    localStorage.setItem('bimbly_save', JSON.stringify(saveData));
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

  showLootBag(loot) {
    const W = this.scale.width;
    const H = this.scale.height;
    this.isPaused = true;
    this.physics.pause();

    const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.6).setDepth(20);
    const border = this.add.rectangle(W / 2, H / 2, 324, 284, 0xc8860a).setDepth(20);
    const panel = this.add.rectangle(W / 2, H / 2, 320, 280, 0x1a0f05).setDepth(20);

    const title = this.add.text(W / 2, H / 2 - 110, '⚔ Loot Found! ⚔', {
      fontSize: '18px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(21);

    loot.forEach((item, i) => {
      const y = H / 2 - 55 + i * 40;
      this.add.text(W / 2 - 60, y, `${item.icon}  ${item.type}`, {
        fontSize: '15px',
        fontFamily: '"Cinzel Decorative", serif',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 3,
      }).setOrigin(0, 0.5).setDepth(21);
      this.add.text(W / 2 + 80, y, `x${item.amount}`, {
        fontSize: '15px',
        fontFamily: '"Cinzel Decorative", serif',
        color: '#f5a800',
        stroke: '#000000',
        strokeThickness: 3,
      }).setOrigin(0, 0.5).setDepth(21);
    });

    const closeBorder = this.add.rectangle(W / 2, H / 2 + 100, 164, 44, 0xc8860a).setDepth(21);
    const closeBtn = this.add.rectangle(W / 2, H / 2 + 100, 160, 40, 0x3a2a0a)
      .setDepth(21).setInteractive({ useHandCursor: true });
    const closeTxt = this.add.text(W / 2, H / 2 + 100, 'Take Loot', {
      fontSize: '15px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(22);

    closeBtn.on('pointerover', () => closeBtn.setFillStyle(0x5a3a10));
    closeBtn.on('pointerout', () => closeBtn.setFillStyle(0x3a2a0a));
    closeBtn.on('pointerdown', () => {
      loot.forEach(item => {
        const existing = this.inventory.find(i => i.type === item.type);
        if (existing) {
          existing.amount += item.amount;
        } else {
          this.inventory.push({ ...item });
        }
      });

      localStorage.setItem('bimbly_inventory', JSON.stringify(this.inventory));

      [overlay, border, panel, title, closeBorder, closeBtn, closeTxt].forEach(o => o.destroy());
      this.children.list
        .filter(c => c.depth === 21 || c.depth === 22)
        .forEach(c => c.destroy());

      this.isPaused = false;
      this.physics.resume();
      this.pendingLoot = null;
      this.buildInventoryBar();
    });
  }

  buildInventoryBar() {
    if (this.inventoryBuilt) return;
    this.inventoryBuilt = true;
    const H = this.scale.height;

    this.add.rectangle(130, H - 18, 264, 40, 0xc8860a).setDepth(5).setScrollFactor(0);
    this.add.rectangle(130, H - 18, 260, 36, 0x1a0f05).setDepth(6).setScrollFactor(0);
    this.add.text(10, H - 26, 'BAG:', {
      fontSize: '11px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
    }).setDepth(7).setScrollFactor(0);

    if (this.inventory) {
      this.inventory.forEach((item, i) => {
        this.add.text(55 + i * 80, H - 26, `${item.icon} x${item.amount}`, {
          fontSize: '11px',
          fontFamily: '"Cinzel Decorative", serif',
          color: '#ffffff',
        }).setDepth(7).setScrollFactor(0);
      });
    }
  }

  openInventory() {
    if (this.inventoryOpen) return;
    this.inventoryOpen = true;
    this.isPaused = true;
    this.physics.pause();

    const W = this.scale.width;
    const H = this.scale.height;
    this.inventoryGroup = [];

    const overlay = this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.5).setDepth(30);
    const border = this.add.rectangle(220, H / 2, 424, 324, 0xc8860a).setDepth(30);
    const panel = this.add.rectangle(220, H / 2, 420, 320, 0x1a0f05).setDepth(30);

    const title = this.add.text(220, H / 2 - 135, "— Bimbly's Bag —", {
      fontSize: '16px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(31);

    const hint = this.add.text(220, H / 2 - 112, 'Click an item to use it   •   [I] or [ESC] to close', {
      fontSize: '10px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#888888',
    }).setOrigin(0.5).setDepth(31);

    this.inventoryGroup.push(overlay, border, panel, title, hint);

    const inventory = JSON.parse(localStorage.getItem('bimbly_inventory') || '[]');

    if (inventory.length === 0) {
      const empty = this.add.text(220, H / 2, 'Your bag is empty.', {
        fontSize: '13px',
        fontFamily: '"Cinzel Decorative", serif',
        color: '#666666',
      }).setOrigin(0.5).setDepth(31);
      this.inventoryGroup.push(empty);
    } else {
      inventory.forEach((item, i) => {
        const y = H / 2 - 70 + i * 44;

        const rowBorder = this.add.rectangle(220, y, 364, 38, 0x3a2a0a).setDepth(31);
        const row = this.add.rectangle(220, y, 360, 34, 0x2a1a05)
          .setDepth(31).setInteractive({ useHandCursor: true });
        const itemText = this.add.text(50, y, `${item.icon}  ${item.type}`, {
          fontSize: '13px',
          fontFamily: '"Cinzel Decorative", serif',
          color: '#ffffff',
          stroke: '#000000',
          strokeThickness: 2,
        }).setOrigin(0, 0.5).setDepth(32);
        const amtText = this.add.text(370, y, `x${item.amount}`, {
          fontSize: '13px',
          fontFamily: '"Cinzel Decorative", serif',
          color: '#f5a800',
        }).setOrigin(1, 0.5).setDepth(32);

        row.on('pointerover', () => row.setFillStyle(0x4a3a10));
        row.on('pointerout', () => row.setFillStyle(0x2a1a05));
        row.on('pointerdown', () => this.useInventoryItem(item, inventory, i));

        this.inventoryGroup.push(rowBorder, row, itemText, amtText);
      });
    }

    const closeBorder = this.add.rectangle(220, H / 2 + 130, 164, 40, 0xc8860a).setDepth(31);
    const closeBtn = this.add.rectangle(220, H / 2 + 130, 160, 36, 0x3a2a0a)
      .setDepth(31).setInteractive({ useHandCursor: true });
    const closeTxt = this.add.text(220, H / 2 + 130, 'Close [I]', {
      fontSize: '13px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5).setDepth(32);

    closeBtn.on('pointerover', () => closeBtn.setFillStyle(0x5a3a10));
    closeBtn.on('pointerout', () => closeBtn.setFillStyle(0x3a2a0a));
    closeBtn.on('pointerdown', () => this.closeInventory());

    this.inventoryGroup.push(closeBorder, closeBtn, closeTxt);
  }

  closeInventory() {
    if (!this.inventoryOpen) return;
    this.inventoryOpen = false;
    this.isPaused = false;
    this.physics.resume();

    if (this.inventoryGroup) {
      this.inventoryGroup.forEach(obj => {
        if (obj && obj.destroy) obj.destroy();
      });
      this.inventoryGroup = [];
    }
  }

  useInventoryItem(item, inventory, index) {
    const consumables = ['Bread Roll', 'Health Potion'];
    if (!consumables.includes(item.type)) return;

    let healAmount = 0;
    if (item.type === 'Bread Roll') healAmount = 15;
    if (item.type === 'Health Potion') healAmount = 30;

    this.health = Math.min(this.maxHealth, this.health + healAmount);
    this.updateHealthBar();

    inventory[index].amount -= 1;
    if (inventory[index].amount <= 0) inventory.splice(index, 1);
    localStorage.setItem('bimbly_inventory', JSON.stringify(inventory));

    const W = this.scale.width;
    const H = this.scale.height;
    const msg = this.add.text(W / 2, H / 2 - 40, `+${healAmount} HP`, {
      fontSize: '22px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#00ff88',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5).setDepth(40);

    this.tweens.add({
      targets: msg,
      y: msg.y - 40,
      alpha: 0,
      duration: 1000,
      onComplete: () => msg.destroy()
    });

    this.closeInventory();
    this.time.delayedCall(100, () => this.openInventory());
  }

  update() {
    if (Phaser.Input.Keyboard.JustDown(this.iKey)) {
      this.inventoryOpen ? this.closeInventory() : this.openInventory();
      return;
    }

    if (this.isPaused || this.inCombat) return;

    const onGround = this.bimbly.body.blocked.down;
    const speed = 220;
    const W = this.scale.width;
    const H = this.scale.height;

    // Movement
    if (this.cursors.left.isDown || this.wasd.left.isDown) {
      this.bimbly.setVelocityX(-speed);
      this.bimbly.setFlipX(true);
    } else if (this.cursors.right.isDown || this.wasd.right.isDown) {
      this.bimbly.setVelocityX(speed);
      this.bimbly.setFlipX(false);
    } else {
      this.bimbly.setVelocityX(0);
    }

    // Jump
    if ((this.cursors.up.isDown || this.wasd.up.isDown) && onGround) {
      this.bimbly.setVelocityY(-660);
    }

    // Exit right edge
    if (this.enemyDefeated && this.bonesLooted && this.bimbly.x > W - 40) {
      this.inCombat = true;
      if (this.ambientMusic) this.ambientMusic.stop();
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('Room2Scene', {
          playerHealth: this.health,
          xp: this.xp,
          level: this.level
        });
      });
    }

    // Exit arrow visibility
    if (this.exitPrompt) {
      this.exitPrompt.setVisible(this.enemyDefeated && this.bonesLooted);
    }

    // Ghoul encounter
    if (!this.enemyDefeated) {
      if (!this.ghoulTriggered && this.bimbly.x > W / 2) {
        this.triggerGhoulEntrance(W, H);
      }

      if (this.ghoulArrived && Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
        this.inCombat = true;
        this.combatPrompt.setVisible(false);
        if (this.ambientMusic) this.ambientMusic.stop();
        this.cameras.main.fadeOut(400, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('CombatScene', {
            playerHealth: this.health,
            playerMaxHealth: this.maxHealth,
            xp: this.xp,
            level: this.level,
            enemy: 'shadeghoul'
          });
        });
      }
    }

    // Bones looting
    if (this.enemyDefeated && this.bones && !this.bonesLooted) {
      const dist = Phaser.Math.Distance.Between(
        this.bimbly.x, this.bimbly.y,
        this.bones.x, this.bones.y
      );
      const near = dist < 120;
      if (this.lootPrompt) this.lootPrompt.setVisible(near);

      if (near && Phaser.Input.Keyboard.JustDown(this.tKey)) {
        this.bonesLooted = true;
        if (this.lootPrompt) this.lootPrompt.setVisible(false);
        if (this.bones) this.bones.setAlpha(0.3);

        if (this.pendingLoot && this.pendingLoot.length > 0) {
          this.showLootBag(this.pendingLoot);
        } else {
          const lootMsg = this.add.text(W / 2, H * 0.7, '✦ Nothing of value... ✦', {
            fontSize: '15px',
            fontFamily: '"Cinzel Decorative", serif',
            color: '#f5a800',
            stroke: '#000000',
            strokeThickness: 4,
          }).setOrigin(0.5).setDepth(6);

          this.tweens.add({
            targets: lootMsg,
            y: lootMsg.y - 30,
            alpha: 0,
            duration: 2000,
            onComplete: () => lootMsg.destroy()
          });
        }

        if (this.exitPrompt) this.exitPrompt.setVisible(true);
      }
    }
  }
}