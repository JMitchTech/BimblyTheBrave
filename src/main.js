import Phaser from 'phaser';
import TitleScene from './scenes/TitleScene.js';
import DifficultyScene from './scenes/DifficultyScene.js';
import LoadingScene from './scenes/LoadingScene.js';
import GameScene from './scenes/GameScene.js';

const config = {
  type: Phaser.AUTO,
  width: 960,
  height: 540,
  backgroundColor: '#000000',
  parent: 'game',
  pixelArt: true,
  roundPixels: true,
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { y: 0 },
      debug: false
    }
  },
  scene: [TitleScene, DifficultyScene, LoadingScene, GameScene]
};

const game = new Phaser.Game(config);