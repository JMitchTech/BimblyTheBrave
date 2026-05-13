import Phaser from 'phaser';
import TitleScene from './scenes/TitleScene.js';

const config = {
  type: Phaser.AUTO,
  width: 960,
  height: 540,
  backgroundColor: '#000000',
  parent: 'game',
  scene: [TitleScene]
};

const game = new Phaser.Game(config);