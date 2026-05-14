export const DIFFICULTY = {
  easy: {
    enemyHpMult: 0.7,
    enemyDamageMult: 0.6,
    playerDamageMult: 1.3,
    regenRate: 5,
    lootMult: 1.5,
  },
  normal: {
    enemyHpMult: 1.0,
    enemyDamageMult: 1.0,
    playerDamageMult: 1.0,
    regenRate: 2,
    lootMult: 1.0,
  },
  hard: {
    enemyHpMult: 1.5,
    enemyDamageMult: 1.6,
    playerDamageMult: 0.8,
    regenRate: 0,
    lootMult: 0.6,
  },
};

export function getDifficulty() {
  const saved = localStorage.getItem('bimbly_difficulty') || 'normal';
  return DIFFICULTY[saved];
}