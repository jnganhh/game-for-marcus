import { ArchetypeId, DistrictDef, EnemyDef, PlayerState, StrandId, StrandStat } from './types';
import { DISTRICTS, getArchetypeById, SHOP_ITEMS } from './worldData';

const SAVE_KEY = 'toronto_416_chronicles_save_v1';

export interface EnemyScalingInfo {
  enemy: EnemyDef;
  hpMultiplier: number;
  dmgMultiplier: number;
  hpBonusPct: number;
  dmgBonusPct: number;
  clearedDistrictsUsed: number;
  isOuterDistrict: boolean;
}

/**
 * Scales enemy HP, intent damage, and bonus rewards gently based on:
 * 1) The number of GTA districts the player has already cleared
 * 2) Outer/newer district progression (Peel & Vaughan, and York Region North such as Markham & Richmond Hill)
 */
export function getScaledEnemy(
  enemy: EnemyDef,
  district: DistrictDef,
  clearedDistrictCount: number
): EnemyScalingInfo {
  const cleared = Math.min(11, Math.max(0, clearedDistrictCount));
  const isOuterDistrict = district.region !== 'downtown';

  const regionHpBase =
    district.region === 'york'
      ? 0.08 + Math.max(0, district.order - 8) * 0.02
      : district.region === 'west'
        ? 0.05
        : 0;

  const regionDmgBase =
    district.region === 'york'
      ? 0.06 + Math.max(0, district.order - 8) * 0.015
      : district.region === 'west'
        ? 0.04
        : 0;

  const hpPerCleared =
    district.region === 'york' ? 0.055 : district.region === 'west' ? 0.045 : 0.035;
  const dmgPerCleared =
    district.region === 'york' ? 0.04 : district.region === 'west' ? 0.035 : 0.025;

  const hpMultiplier = Math.min(1.85, 1 + regionHpBase + cleared * hpPerCleared);
  const dmgMultiplier = Math.min(1.65, 1 + regionDmgBase + cleared * dmgPerCleared);
  const rewardMultiplier = 1 + (hpMultiplier - 1) * 0.5;

  const scaledEnemy: EnemyDef = {
    ...enemy,
    maxHp: Math.round(enemy.maxHp * hpMultiplier),
    xpReward: Math.round(enemy.xpReward * rewardMultiplier),
    loonieReward: Math.round(enemy.loonieReward * rewardMultiplier),
    intents: enemy.intents.map((intent) => ({
      ...intent,
      damage: Math.max(intent.damage, Math.round(intent.damage * dmgMultiplier)),
    })),
  };

  return {
    enemy: scaledEnemy,
    hpMultiplier,
    dmgMultiplier,
    hpBonusPct: Math.round((hpMultiplier - 1) * 100),
    dmgBonusPct: Math.round((dmgMultiplier - 1) * 100),
    clearedDistrictsUsed: cleared,
    isOuterDistrict,
  };
}

function emptyStrandStats(): Record<StrandId, StrandStat> {
  return {
    B: { attempted: 0, correct: 0, bestStreak: 0, currentStreak: 0, totalDurationSec: 0 },
    C: { attempted: 0, correct: 0, bestStreak: 0, currentStreak: 0, totalDurationSec: 0 },
    D: { attempted: 0, correct: 0, bestStreak: 0, currentStreak: 0, totalDurationSec: 0 },
    E: { attempted: 0, correct: 0, bestStreak: 0, currentStreak: 0, totalDurationSec: 0 },
    F: { attempted: 0, correct: 0, bestStreak: 0, currentStreak: 0, totalDurationSec: 0 },
  };
}

export function xpForNextLevel(level: number): number {
  return 80 + (level - 1) * 45;
}

export function computePlayerStats(player: PlayerState): {
  maxHp: number;
  maxFocus: number;
  atk: number;
  def: number;
  critBonus: number;
  loonieBonus: number;
  freeHintPerBattle: number;
} {
  const arch = getArchetypeById(player.archetypeId);
  const levelBonusHp = (player.level - 1) * 12;
  const levelBonusAtk = (player.level - 1) * 3;
  const levelBonusDef = Math.floor((player.level - 1) * 1.5);

  let gearHp = 0;
  let gearFocus = 0;
  let gearAtk = 0;
  let gearDef = 0;

  for (const gearId of player.equippedGear) {
    const item = SHOP_ITEMS.find((i) => i.id === gearId);
    if (!item) continue;
    gearHp += item.maxHpBonus ?? 0;
    gearFocus += item.maxFocusBonus ?? 0;
    gearAtk += item.atkBonus ?? 0;
    gearDef += item.defBonus ?? 0;
  }

  return {
    maxHp: arch.baseMaxHp + levelBonusHp + gearHp,
    maxFocus: arch.baseMaxFocus + gearFocus,
    atk: arch.baseAtk + levelBonusAtk + gearAtk,
    def: arch.baseDef + levelBonusDef + gearDef,
    critBonus: arch.critBonus,
    loonieBonus: arch.loonieBonus,
    freeHintPerBattle: arch.freeHintPerBattle,
  };
}

export function createInitialPlayer(archetypeId: ArchetypeId, name = 'Maya'): PlayerState {
  const arch = getArchetypeById(archetypeId);
  return {
    archetypeId,
    name,
    level: 1,
    xp: 0,
    hp: arch.baseMaxHp,
    maxHp: arch.baseMaxHp,
    focus: arch.baseMaxFocus,
    maxFocus: arch.baseMaxFocus,
    loonies: 30,
    equippedGear: [],
    inventory: {
      'butter-tart': 2,
      'maple-cocoa': 1,
    },
    encounteredEnemies: [],
    defeatedEncounters: [],
    clearedDistricts: [],
    strandStats: emptyStrandStats(),
    totalSolved: 0,
    totalAttempted: 0,
    highestCombo: 0,
    globalStreak: 0,
    bestGlobalStreak: 0,
    perfectVictories: 0,
    finishersUsed: 0,
    unlockedAchievements: [],
    attemptHistory: [],
    championSeen: false,
  };
}

export function savePlayer(player: PlayerState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(player));
  } catch {
    // ignore quota errors
  }
}

export function loadSavedPlayer(): PlayerState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    if (!parsed || !parsed.archetypeId || !parsed.strandStats) return null;

    const baseStats = emptyStrandStats();
    const strands: StrandId[] = ['B', 'C', 'D', 'E', 'F'];
    const hydratedStrands = { ...baseStats };
    for (const s of strands) {
      const existing = parsed.strandStats[s];
      if (existing) {
        hydratedStrands[s] = {
          attempted: existing.attempted ?? 0,
          correct: existing.correct ?? 0,
          bestStreak: existing.bestStreak ?? 0,
          currentStreak: existing.currentStreak ?? 0,
          totalDurationSec: existing.totalDurationSec ?? 0,
        };
      }
    }

    const defeatedList = Array.isArray(parsed.defeatedEncounters) ? parsed.defeatedEncounters : [];
    const savedEncountered = Array.isArray(parsed.encounteredEnemies)
      ? parsed.encounteredEnemies
      : [];
    const mergedEncountered = Array.from(new Set([...savedEncountered, ...defeatedList]));

    return {
      ...createInitialPlayer(parsed.archetypeId, parsed.name ?? 'Maya'),
      ...parsed,
      encounteredEnemies: mergedEncountered,
      defeatedEncounters: defeatedList,
      strandStats: hydratedStrands,
      globalStreak: parsed.globalStreak ?? 0,
      bestGlobalStreak: Math.max(parsed.bestGlobalStreak ?? 0, parsed.highestCombo ?? 0),
      perfectVictories: parsed.perfectVictories ?? 0,
      finishersUsed: parsed.finishersUsed ?? 0,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      attemptHistory: Array.isArray(parsed.attemptHistory) ? parsed.attemptHistory : [],
    };
  } catch {
    return null;
  }
}

export function clearSavedPlayer(): void {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {
    // ignore
  }
}

export function isDistrictUnlocked(_player: PlayerState, districtId: string): boolean {
  return DISTRICTS.some((d) => d.id === districtId);
}

export function applyXpAndRewards(
  player: PlayerState,
  xpGain: number,
  loonieGain: number,
  encounterId: string,
  districtId: string,
  isBoss: boolean
): { nextPlayer: PlayerState; leveledUp: boolean; newLevel: number; districtJustCleared: boolean } {
  let xp = player.xp + xpGain;
  let level = player.level;
  let leveledUp = false;

  while (xp >= xpForNextLevel(level)) {
    xp -= xpForNextLevel(level);
    level += 1;
    leveledUp = true;
  }

  const encounteredEnemies = (player.encounteredEnemies ?? []).includes(encounterId)
    ? player.encounteredEnemies
    : [...(player.encounteredEnemies ?? []), encounterId];

  const defeatedEncounters = player.defeatedEncounters.includes(encounterId)
    ? player.defeatedEncounters
    : [...player.defeatedEncounters, encounterId];

  const districtJustCleared = isBoss && !player.clearedDistricts.includes(districtId);
  const clearedDistricts = districtJustCleared
    ? [...player.clearedDistricts, districtId]
    : player.clearedDistricts;

  const updatedBase: PlayerState = {
    ...player,
    level,
    xp,
    loonies: player.loonies + loonieGain,
    encounteredEnemies,
    defeatedEncounters,
    clearedDistricts,
  };

  const derived = computePlayerStats(updatedBase);
  // Restore HP & Focus nicely on level-up or partial heal on victory
  const nextHp = leveledUp
    ? derived.maxHp
    : Math.min(derived.maxHp, updatedBase.hp + Math.round(derived.maxHp * 0.25));
  const nextFocus = derived.maxFocus;

  return {
    nextPlayer: {
      ...updatedBase,
      maxHp: derived.maxHp,
      maxFocus: derived.maxFocus,
      hp: nextHp,
      focus: nextFocus,
    },
    leveledUp,
    newLevel: level,
    districtJustCleared,
  };
}
