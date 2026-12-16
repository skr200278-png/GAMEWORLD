export interface OfflineGame {
  id: string;
  title: string;
  category: string;
  categoryName: string;
  description: string;
  color: string;
  type: 'runner' | 'clicker' | 'memory' | 'catch';
}

export const BUILTIN_OFFLINE_GAMES: OfflineGame[] = [
  {
    id: 'offline-runner',
    title: 'Cyber Runner',
    category: 'skill-games',
    categoryName: 'Skill Games',
    description: 'Jump over obstacles in this classic endless cyberpunk runner. Play offline anytime!',
    color: 'from-blue-600 to-indigo-700',
    type: 'runner',
  },
  {
    id: 'offline-clicker',
    title: 'Coin Tap Turbo',
    category: 'casual',
    categoryName: 'Casual',
    description: 'Tap as fast as you can to rack up coin multipliers and high scores offline!',
    color: 'from-amber-500 to-orange-600',
    type: 'clicker',
  },
  {
    id: 'offline-memory',
    title: 'Neon Match',
    category: 'puzzle',
    categoryName: 'Puzzle',
    description: 'Test your memory by matching glowing emoji pairs in this offline puzzle challenge.',
    color: 'from-purple-600 to-pink-600',
    type: 'memory',
  },
  {
    id: 'offline-catch',
    title: 'Star Catcher',
    category: 'arcade',
    categoryName: 'Arcade',
    description: 'Catch falling star crystals with your basket without losing a single one!',
    color: 'from-emerald-600 to-teal-700',
    type: 'catch',
  },
];
