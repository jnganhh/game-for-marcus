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

const SAVE_CODE_PREFIX = '416SAVE1-';
const VALID_ARCHETYPES: ArchetypeId[] = ['sprinter', 'sketcher', 'strategist'];

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function sanitizeStringList(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return Array.from(new Set(val.filter((item): item is string => typeof item === 'string' && item.length <= 64)));
}

export function hydratePlayerState(parsed: Partial<PlayerState> | null | undefined): PlayerState | null {
  if (!parsed || typeof parsed !== 'object') return null;
  if (!parsed.archetypeId || !VALID_ARCHETYPES.includes(parsed.archetypeId)) return null;
  if (!parsed.strandStats || typeof parsed.strandStats !== 'object') return null;

  const baseStats = emptyStrandStats();
  const strands: StrandId[] = ['B', 'C', 'D', 'E', 'F'];
  const hydratedStrands = { ...baseStats };
  for (const s of strands) {
    const existing = parsed.strandStats[s];
    if (existing && typeof existing === 'object') {
      const attempted = clampInt(existing.attempted, 0, 100000, 0);
      const correct = clampInt(existing.correct, 0, attempted, 0);
      hydratedStrands[s] = {
        attempted,
        correct,
        bestStreak: clampInt(existing.bestStreak, 0, 10000, 0),
        currentStreak: clampInt(existing.currentStreak, 0, 10000, 0),
        totalDurationSec:
          typeof existing.totalDurationSec === 'number' && Number.isFinite(existing.totalDurationSec)
            ? Math.max(0, Math.min(1000000, Number(existing.totalDurationSec.toFixed(1))))
            : 0,
      };
    }
  }

  const safeName =
    typeof parsed.name === 'string' && parsed.name.trim().length > 0
      ? parsed.name.trim().slice(0, 28)
      : 'Maya';

  const base = createInitialPlayer(parsed.archetypeId, safeName);
  const defeatedList = sanitizeStringList(parsed.defeatedEncounters);
  const savedEncountered = sanitizeStringList(parsed.encounteredEnemies);
  const mergedEncountered = Array.from(new Set([...savedEncountered, ...defeatedList]));

  const sanitizedInventory: Record<string, number> = {};
  if (parsed.inventory && typeof parsed.inventory === 'object') {
    for (const [k, v] of Object.entries(parsed.inventory)) {
      if (typeof k === 'string' && k.length <= 40) {
        sanitizedInventory[k] = clampInt(v, 0, 99, 0);
      }
    }
  }

  const sanitizedHistory = Array.isArray(parsed.attemptHistory)
    ? parsed.attemptHistory
        .filter(
          (entry) =>
            entry &&
            typeof entry === 'object' &&
            strands.includes(entry.strand) &&
            typeof entry.correct === 'boolean'
        )
        .slice(-120)
        .map((entry, idx) => ({
          id: clampInt(entry.id, 1, 10000000, idx + 1),
          timestamp:
            typeof entry.timestamp === 'number' && Number.isFinite(entry.timestamp)
              ? entry.timestamp
              : Date.now(),
          strand: entry.strand,
          topic: typeof entry.topic === 'string' ? entry.topic.slice(0, 60) : 'Grade 8 Math',
          correct: entry.correct,
          durationSec:
            typeof entry.durationSec === 'number' && Number.isFinite(entry.durationSec)
              ? Math.max(0.5, Math.min(300, Number(entry.durationSec.toFixed(1))))
              : 10,
          usedHint: Boolean(entry.usedHint),
        }))
    : [];

  const totalAttempted = clampInt(parsed.totalAttempted, 0, 1000000, 0);
  const totalSolved = clampInt(parsed.totalSolved, 0, totalAttempted, 0);
  const highestCombo = clampInt(parsed.highestCombo, 0, 10000, 0);
  const bestGlobalStreak = Math.max(clampInt(parsed.bestGlobalStreak, 0, 10000, 0), highestCombo);

  const candidate: PlayerState = {
    ...base,
    level: clampInt(parsed.level, 1, 99, 1),
    xp: clampInt(parsed.xp, 0, 100000, 0),
    loonies: clampInt(parsed.loonies, 0, 999999, base.loonies),
    equippedGear: sanitizeStringList(parsed.equippedGear),
    inventory: Object.keys(sanitizedInventory).length > 0 ? sanitizedInventory : base.inventory,
    encounteredEnemies: mergedEncountered,
    defeatedEncounters: defeatedList,
    clearedDistricts: sanitizeStringList(parsed.clearedDistricts),
    strandStats: hydratedStrands,
    totalSolved,
    totalAttempted,
    highestCombo,
    globalStreak: clampInt(parsed.globalStreak, 0, 10000, 0),
    bestGlobalStreak,
    perfectVictories: clampInt(parsed.perfectVictories, 0, 10000, 0),
    finishersUsed: clampInt(parsed.finishersUsed, 0, 10000, 0),
    unlockedAchievements: sanitizeStringList(parsed.unlockedAchievements),
    attemptHistory: sanitizedHistory,
    championSeen: Boolean(parsed.championSeen),
  };

  const derived = computePlayerStats(candidate);
  return {
    ...candidate,
    maxHp: derived.maxHp,
    maxFocus: derived.maxFocus,
    hp: clampInt(parsed.hp, 1, derived.maxHp, derived.maxHp),
    focus: clampInt(parsed.focus, 0, derived.maxFocus, derived.maxFocus),
  };
}

export function loadSavedPlayer(): PlayerState | null {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PlayerState>;
    return hydratePlayerState(parsed);
  } catch {
    return null;
  }
}

function encodeBase64Utf8(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeBase64Utf8(b64: string): string {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function exportSaveCode(player: PlayerState): string {
  const payload = {
    v: 1,
    game: '416-chronicles',
    exportedAt: Date.now(),
    player,
  };
  return `${SAVE_CODE_PREFIX}${encodeBase64Utf8(JSON.stringify(payload))}`;
}

export function exportSaveJson(player: PlayerState): string {
  return JSON.stringify(
    {
      v: 1,
      game: '416-chronicles',
      exportedAt: new Date().toISOString(),
      player,
    },
    null,
    2
  );
}

export function importSaveData(raw: string): { player: PlayerState } | { error: string } {
  const trimmed = raw.trim();
  if (!trimmed) {
    return { error: 'Please paste a save code or choose a backup file first.' };
  }

  try {
    let jsonText = trimmed;
    if (trimmed.startsWith(SAVE_CODE_PREFIX)) {
      const encoded = trimmed.slice(SAVE_CODE_PREFIX.length).replace(/\s+/g, '');
      jsonText = decodeBase64Utf8(encoded);
    }

    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    const candidate =
      parsed && typeof parsed === 'object' && 'player' in parsed && parsed.player
        ? (parsed.player as Partial<PlayerState>)
        : (parsed as Partial<PlayerState>);

    const hydrated = hydratePlayerState(candidate);
    if (!hydrated) {
      return {
        error: 'That save code is not a valid 416 Chronicles save. Make sure the entire code was copied.',
      };
    }

    return { player: hydrated };
  } catch {
    return {
      error: 'Could not read that save code. Double-check that no characters were cut off.',
    };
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
