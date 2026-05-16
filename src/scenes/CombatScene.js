import Phaser from 'phaser';
import { getDifficulty } from '../data/difficulty.js';

export default class CombatScene extends Phaser.Scene {
  constructor() {
    super({ key: 'CombatScene' });
  }

  init(data) {
    this.playerHealth = data.playerHealth || 100;
    this.playerMaxHealth = data.playerMaxHealth || 100;
    this.xp = data.xp || 0;
    this.level = data.level || 1;
    this.defending = false;
    this.busy = false;
    this.playerTurn = true;
    this.maxXp = 100;

    const diff = getDifficulty();
    this.enemyHealth = Math.floor(100 * diff.enemyHpMult);
    this.enemyMaxHealth = this.enemyHealth;
    this.enemyDamageMult = diff.enemyDamageMult;
    this.playerDamageMult = diff.playerDamageMult;
  }

  preload() {
    this.load.image('bimbly1', '/assets/sprites/bimbly1.png');
    this.load.image('bimbly2', '/assets/sprites/bimbly2.png');
    this.load.image('bimbly3', '/assets/sprites/bimbly3.png');
    this.load.image('shadeghoul', '/assets/sprites/shadeghoul.png');
    this.load.image('shadowball', '/assets/sprites/shadowball.png');
    this.load.image('burst', '/assets/sprites/burst.png');
    this.load.image('pasta', '/assets/sprites/pasta.png');
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    // Background
    this.add.rectangle(W / 2, H / 2, W, H, 0x0d0d1a);
    this.add.rectangle(W / 2, H - 40, W, 80, 0x2a1a0a);
    this.add.rectangle(W / 2, H - 78, W, 4, 0x4a3a1a);
    for (let y = 40; y < H * 0.75; y += 40) {
      this.add.rectangle(W / 2, y, W, 1, 0x1a1a2e);
    }

    // Torch glows
    const glowL = this.add.graphics();
    glowL.fillStyle(0xff8800, 0.05);
    for (let r = 160; r > 0; r -= 20) glowL.fillCircle(60, H * 0.5, r);
    const glowR = this.add.graphics();
    glowR.fillStyle(0xff8800, 0.05);
    for (let r = 160; r > 0; r -= 20) glowR.fillCircle(W - 60, H * 0.5, r);

    // Bimbly
    this.bimblySprite = this.add.image(200, H - 130, 'bimbly1');
    this.bimblySprite.setScale(0.07);

    // Shadeghoul
    this.ghoulSprite = this.add.image(W - 150, H - 130, 'shadeghoul');
    this.ghoulSprite.setScale(0.06);

    this.tweens.add({
      targets: this.ghoulSprite,
      y: this.ghoulSprite.y - 10,
      duration: 1000,
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1
    });

    // Player health bar
    this.add.text(55, 30, 'Bimbly', {
      fontSize: '20px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#f5a800',
      stroke: '#000000',
      strokeThickness: 3,
    });
    this.add.rectangle(160, 26, 204, 16, 0x000000);
    this.add.rectangle(160, 26, 200, 12, 0x8b0000);
    this.playerHPBar = this.add.rectangle(61, 26, 200, 12, 0x00cc44).setOrigin(0, 0.5);

    // Enemy health bar
    this.add.text(W - 55, 30, 'Shadeghoul', {
      fontSize: '20px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#ff2222',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(1, 0);
    this.add.rectangle(W - 160, 26, 204, 16, 0x000000);
    this.add.rectangle(W - 160, 26, 200, 12, 0x8b0000);
    this.enemyHPBar = this.add.rectangle(W - 61, 26, 200, 12, 0x9900cc).setOrigin(1, 0.5);

    // Turn label
    this.turnText = this.add.text(W / 2, 16, 'Your Turn', {
      fontSize: '15px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#ffffff',
      stroke: '#000000',
      strokeThickness: 4,
    }).setOrigin(0.5, 0);

    // Battle log
    this.logText = this.add.text(W / 2, H * 0.4, '', {
      fontSize: '20px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#cccccc',
      stroke: '#000000',
      strokeThickness: 3,
      align: 'center',
    }).setOrigin(0.5);

    // Key hints
    this.add.text(W / 2, H * 0.93, '[1] Attack    [2] Defend    [H] Health Potion', {
      fontSize: '14px',
      fontFamily: '"Cinzel Decorative", serif',
      color: '#888888',
      stroke: '#000000',
      strokeThickness: 3,
    }).setOrigin(0.5);

    // Input
    this.key1 = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE);
    this.key2 = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO);
    this.keyH = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.H);

    // Only start battle music if not already playing from GameScene
    if (!this.sound.get('battle') || !this.sound.get('battle').isPlaying) {
      this.battleMusic = this.sound.add('battle', { loop: true, volume: 0.6 });
      this.battleMusic.play();
    } else {
      this.battleMusic = this.sound.get('battle');
  }

    this.cameras.main.fadeIn(600, 0, 0, 0);
  }

  setLog(msg, color = '#cccccc') {
    this.logText.setText(msg);
    this.logText.setColor(color);
  }

  updateBars() {
    this.playerHPBar.width = Math.max(0, (this.playerHealth / this.playerMaxHealth) * 200);
    this.enemyHPBar.width = Math.max(0, (this.enemyHealth / this.enemyMaxHealth) * 200);
  }

  update() {
    if (this.busy || !this.playerTurn) return;
    if (Phaser.Input.Keyboard.JustDown(this.key1)) this.playerAttack();
    else if (Phaser.Input.Keyboard.JustDown(this.key2)) this.playerDefend();
    else if (Phaser.Input.Keyboard.JustDown(this.keyH)) this.useHealthPotion();
  }

  playerAttack() {
    this.busy = true;
    this.playerTurn = false;
    this.turnText.setText('Attacking...');

    this.bimblySprite.setTexture('bimbly1');
    this.time.delayedCall(150, () => this.bimblySprite.setTexture('bimbly2'));
    this.time.delayedCall(200, () => this.bimblySprite.setTexture('bimbly3'));
    this.time.delayedCall(250, () => this.bimblySprite.setTexture('bimbly1'));
    this.time.delayedCall(200, () => this.launchSauce());

    this.time.delayedCall(300, () => {
      const dmg = Math.floor(Phaser.Math.Between(12, 22) * this.playerDamageMult);
      this.enemyHealth = Math.max(0, this.enemyHealth - dmg);
      this.updateBars();

      this.ghoulSprite.setTint(0xff0000);
      this.time.delayedCall(200, () => this.ghoulSprite.clearTint());
      this.setLog(`Bimbly flings a spicy meatball for ${dmg} damage!`, '#f5a800');

      if (this.enemyHealth <= 0) {
        this.time.delayedCall(600, () => this.endCombat(true));
      } else {
        this.time.delayedCall(800, () => this.enemyTurn());
      }
    });
  }

  launchSauce() {
    const W = this.scale.width;
    const H = this.scale.height;

    const sauce = this.add.image(240, H - 145, 'pasta');
    sauce.setScale(0.04);

    this.tweens.add({
      targets: sauce,
      x: W - 180,
      y: H - 160,
      duration: 500,
      ease: 'Linear',
      onComplete: () => {
        this.tweens.add({
          targets: sauce,
          scaleX: 0.15,
          scaleY: 0.15,
          alpha: 0,
          duration: 250,
          ease: 'Power2',
          onComplete: () => sauce.destroy()
        });
      }
    });
  }

  playerDefend() {
    this.busy = true;
    this.playerTurn = false;
    this.defending = true;
    this.setLog('Bimbly raises his pan shield! Damage reduced by 20%.', '#4488ff');
    this.turnText.setText('Defending...');
    this.time.delayedCall(800, () => this.enemyTurn());
  }

  useHealthPotion() {
    const inventory = JSON.parse(localStorage.getItem('bimbly_inventory') || '[]');
    const potionIndex = inventory.findIndex(i => i.type === 'Health Potion');

    if (potionIndex === -1) {
      this.setLog('No health potions in your bag!', '#ff4444');
      return;
    }

    this.busy = true;
    this.playerTurn = false;

    inventory[potionIndex].amount -= 1;
    if (inventory[potionIndex].amount <= 0) inventory.splice(potionIndex, 1);
    localStorage.setItem('bimbly_inventory', JSON.stringify(inventory));

    const heal = 30;
    this.playerHealth = Math.min(this.playerMaxHealth, this.playerHealth + heal);
    this.updateBars();
    this.setLog(`Bimbly drinks a health potion and recovers ${heal} HP!`, '#00cc44');
    this.turnText.setText('Used Item...');

    this.time.delayedCall(800, () => this.enemyTurn());
  }

  enemyTurn() {
    this.turnText.setText("Shadeghoul's Turn...");
    const W = this.scale.width;
    const H = this.scale.height;

    const ball = this.add.image(W - 200, H - 150, 'shadowball');
    ball.setScale(0.06);

    this.tweens.add({
      targets: ball,
      x: 200,
      duration: 600,
      ease: 'Linear',
      onComplete: () => {
        ball.destroy();

        const baseDmg = Phaser.Math.Between(10, 18);
        let dmg = Math.floor(baseDmg * this.enemyDamageMult);
        if (this.defending) {
          dmg = Math.floor(dmg * 0.8);
          this.defending = false;
        }

        this.playerHealth = Math.max(0, this.playerHealth - dmg);
        this.updateBars();

        this.bimblySprite.setTint(0xff4444);
        this.time.delayedCall(200, () => this.bimblySprite.clearTint());
        this.setLog(`Shadeghoul hurls a shadowball for ${dmg} damage!`, '#cc44ff');

        if (this.playerHealth <= 0) {
          this.time.delayedCall(600, () => this.endCombat(false));
        } else {
          this.time.delayedCall(800, () => {
            this.playerTurn = true;
            this.busy = false;
            this.turnText.setText('Your Turn — [1] Attack  [2] Defend  [H] Potion');
          });
        }
      }
    });
  }

  endCombat(playerWon) {
    this.busy = true;
    this.playerTurn = false;
    this.battleMusic.stop();

    if (playerWon) {
      const xpGain = 10;
      this.xp = Math.min(this.maxXp, this.xp + xpGain);
      this.setLog(`Victory! +${xpGain} XP`, '#f5a800');
      this.turnText.setText('');

      const W = this.scale.width;
      const H = this.scale.height;

      this.ghoulSprite.setVisible(false);

      const burst = this.add.image(W - 150, H - 130, 'burst');
      burst.setScale(0.12);

      this.tweens.add({
        targets: burst,
        angle: 720,
        scaleX: 0,
        scaleY: 0,
        duration: 1400,
        ease: 'Power2',
        onComplete: () => {
          burst.destroy();
          this.loot = this.generateLoot();
          this.time.delayedCall(400, () => {
            this.cameras.main.fadeOut(400, 0, 0, 0);
            this.cameras.main.once('camerafadeoutcomplete', () => {
              this.scene.start('GameScene', {
                playerHealth: this.playerHealth,
                enemyDefeated: true,
                xp: this.xp,
                level: this.level,
                loot: this.loot
              });
            });
          });
        }
      });

    } else {
      this.setLog('Bimbly has fallen... The kitchen grows cold.', '#ff4444');
      this.bimblySprite.setAlpha(0.3);
      this.time.delayedCall(1500, () => {
        this.cameras.main.fadeOut(600, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.start('TitleScene');
        });
      });
    }
  }

  generateLoot() {
    const diff = getDifficulty();
    const mult = diff.lootMult;
    const loot = [];

    const coins = Math.floor(Phaser.Math.Between(5, 15) * mult);
    loot.push({ type: 'Coins', amount: coins, icon: '🪙' });

    if (Math.random() < 0.7 * mult) {
      loot.push({ type: 'Bread Roll', amount: 1, icon: '🍞' });
    }

    if (Math.random() < 0.3 * mult) {
      loot.push({ type: 'Health Potion', amount: 1, icon: '🧪' });
    }

    return loot;
  }
}