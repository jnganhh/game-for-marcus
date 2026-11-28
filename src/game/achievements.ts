import { AchievementDef, PlayerState, StrandId } from './types';
import { DISTRICTS } from './worldData';

const DOWNTOWN_IDS = DISTRICTS.filter((d) => d.region === 'downtown').map((d) => d.id);
const OUTER_IDS = DISTRICTS.filter((d) => d.region !== 'downtown').map((d) => d.id);
const ALL_STRANDS: StrandId[] = ['B', 'C', 'D', 'E', 'F'];

function getBestStreak(player: PlayerState): number {
  return Math.max(player.bestGlobalStreak ?? 0, player.highestCombo ?? 0);
}

function countClearedFrom(player: PlayerState, ids: string[]): number {
  return ids.filter((id) => player.clearedDistricts.includes(id)).length;
}

function countMasteredStrands(player: PlayerState, minCorrect: number): number {
  return ALL_STRANDS.filter((s) => (player.strandStats[s]?.correct ?? 0) >= minCorrect).length;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'warm-up-scholar',
    title: 'Warm-Up Scholar',
    description: 'Solve 5 Ontario Grade 8 math questions correctly.',
    rewardLoonies: 15,
    accentColor: '#0E7490',
    icon: 'star',
    category: 'mastery',
    check: (p) => p.totalSolved >= 5,
    progress: (p) => ({ current: Math.min(5, p.totalSolved), target: 5 }),
  },
  {
    id: 'math-whiz',
    title: 'Math Whiz',
    description: 'Answer 10 math questions correctly in a row.',
    rewardLoonies: 35,
    accentColor: '#DA291C',
    icon: 'flame',
    category: 'streak',
    check: (p) => getBestStreak(p) >= 10,
    progress: (p) => ({ current: Math.min(10, getBestStreak(p)), target: 10 }),
  },
  {
    id: 'unstoppable-equation',
    title: 'Unstoppable Equation',
    description: 'Reach a streak of 20 correct math answers in a row.',
    rewardLoonies: 60,
    accentColor: '#EA580C',
    icon: 'flame',
    category: 'streak',
    check: (p) => getBestStreak(p) >= 20,
    progress: (p) => ({ current: Math.min(20, getBestStreak(p)), target: 20 }),
  },
  {
    id: 'district-defender',
    title: 'District Defender',
    description: 'Defeat a district boss and clear your first GTA district.',
    rewardLoonies: 30,
    accentColor: '#15803D',
    icon: 'shield',
    category: 'exploration',
    check: (p) => p.clearedDistricts.length >= 1,
    progress: (p) => ({ current: Math.min(1, p.clearedDistricts.length), target: 1 }),
  },
  {
    id: 'flawless-solver',
    title: 'Flawless Solver',
    description: 'Win a battle with a Perfect Streak (zero missed answers).',
    rewardLoonies: 25,
    accentColor: '#0E7490',
    icon: 'sparkles',
    category: 'combat',
    check: (p) => (p.perfectVictories ?? 0) >= 1,
    progress: (p) => ({ current: Math.min(1, p.perfectVictories ?? 0), target: 1 }),
  },
  {
    id: 'finisher-pro',
    title: 'CN Tower Finisher',
    description: 'Fill the Combo Meter to 100% and unleash a 416 Finisher.',
    rewardLoonies: 25,
    accentColor: '#D97706',
    icon: 'zap',
    category: 'combat',
    check: (p) => (p.finishersUsed ?? 0) >= 1,
    progress: (p) => ({ current: Math.min(1, p.finishersUsed ?? 0), target: 1 }),
  },
  {
    id: 'downtown-captain',
    title: '416 Core Captain',
    description: 'Clear all 5 Downtown Toronto districts.',
    rewardLoonies: 60,
    accentColor: '#DA291C',
    icon: 'trophy',
    category: 'exploration',
    check: (p) => countClearedFrom(p, DOWNTOWN_IDS) >= DOWNTOWN_IDS.length,
    progress: (p) => ({
      current: countClearedFrom(p, DOWNTOWN_IDS),
      target: DOWNTOWN_IDS.length,
    }),
  },
  {
    id: 'gta-trailblazer',
    title: '905 Trailblazer',
    description: 'Clear 3 outer GTA districts (Peel, Vaughan, or York Region).',
    rewardLoonies: 50,
    accentColor: '#15803D',
    icon: 'compass',
    category: 'exploration',
    check: (p) => countClearedFrom(p, OUTER_IDS) >= 3,
    progress: (p) => ({ current: Math.min(3, countClearedFrom(p, OUTER_IDS)), target: 3 }),
  },
  {
    id: 'five-strand-ace',
    title: 'Five-Strand Ace',
    description: 'Solve at least 3 questions in every Grade 8 strand (B, C, D, E & F).',
    rewardLoonies: 55,
    accentColor: '#3730A3',
    icon: 'book',
    category: 'mastery',
    check: (p) => countMasteredStrands(p, 3) >= 5,
    progress: (p) => ({ current: countMasteredStrands(p, 3), target: 5 }),
  },
  {
    id: 'gta-legend',
    title: 'Grand GTA Legend',
    description: `Clear all ${DISTRICTS.length} districts from Lake Ontario to Newmarket.`,
    rewardLoonies: 100,
    accentColor: '#B45309',
    icon: 'crown',
    category: 'exploration',
    check: (p) => p.clearedDistricts.length >= DISTRICTS.length,
    progress: (p) => ({
      current: Math.min(DISTRICTS.length, p.clearedDistricts.length),
      target: DISTRICTS.length,
    }),
  },
];

export function evaluateAchievements(player: PlayerState): {
  nextPlayer: PlayerState;
  newlyUnlocked: AchievementDef[];
} {
  const alreadyUnlocked = new Set(player.unlockedAchievements ?? []);
  const newlyUnlocked: AchievementDef[] = [];
  let bonusLoonies = 0;

  for (const ach of ACHIEVEMENTS) {
    if (!alreadyUnlocked.has(ach.id) && ach.check(player)) {
      alreadyUnlocked.add(ach.id);
      newlyUnlocked.push(ach);
      bonusLoonies += ach.rewardLoonies;
    }
  }

  if (newlyUnlocked.length === 0) {
    return { nextPlayer: player, newlyUnlocked: [] };
  }

  return {
    nextPlayer: {
      ...player,
      loonies: player.loonies + bonusLoonies,
      unlockedAchievements: Array.from(alreadyUnlocked),
    },
    newlyUnlocked,
  };
}
