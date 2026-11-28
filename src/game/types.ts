export type GameScreen = 'TITLE_MENU' | 'WORLD_MAP' | 'BATTLE' | 'CHAMPION';

export type StrandId = 'B' | 'C' | 'D' | 'E' | 'F';

export type RegionId = 'downtown' | 'west' | 'york';

export type ArchetypeId = 'sprinter' | 'sketcher' | 'strategist';

export interface ArchetypeDef {
  id: ArchetypeId;
  name: string;
  title: string;
  perkLabel: string;
  perkDetail: string;
  baseMaxHp: number;
  baseMaxFocus: number;
  baseAtk: number;
  baseDef: number;
  critBonus: number;
  loonieBonus: number;
  freeHintPerBattle: number;
  accentColor: string;
}

export interface StrandStat {
  attempted: number;
  correct: number;
  bestStreak: number;
  currentStreak: number;
  totalDurationSec?: number;
}

export interface AttemptLogEntry {
  id: number;
  timestamp: number;
  strand: StrandId;
  topic: string;
  correct: boolean;
  durationSec: number;
  usedHint: boolean;
}

export type AchievementIcon =
  | 'flame'
  | 'shield'
  | 'trophy'
  | 'zap'
  | 'sparkles'
  | 'compass'
  | 'book'
  | 'crown'
  | 'star';

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  rewardLoonies: number;
  accentColor: string;
  icon: AchievementIcon;
  category: 'streak' | 'combat' | 'exploration' | 'mastery';
  check: (player: PlayerState) => boolean;
  progress: (player: PlayerState) => { current: number; target: number };
}

export interface PlayerState {
  archetypeId: ArchetypeId;
  name: string;
  level: number;
  xp: number;
  hp: number;
  maxHp: number;
  focus: number;
  maxFocus: number;
  loonies: number;
  equippedGear: string[];
  inventory: Record<string, number>;
  encounteredEnemies: string[];
  defeatedEncounters: string[];
  clearedDistricts: string[];
  strandStats: Record<StrandId, StrandStat>;
  totalSolved: number;
  totalAttempted: number;
  highestCombo: number;
  globalStreak: number;
  bestGlobalStreak: number;
  perfectVictories: number;
  finishersUsed: number;
  unlockedAchievements: string[];
  attemptHistory: AttemptLogEntry[];
  championSeen: boolean;
}

export interface EnemyIntent {
  id: string;
  name: string;
  damage: number;
  effect?: 'drain_focus' | 'shield' | 'heavy';
  description: string;
}

export interface EnemyDef {
  id: string;
  districtId: string;
  name: string;
  role: string;
  isBoss: boolean;
  maxHp: number;
  xpReward: number;
  loonieReward: number;
  portraitType:
    | 'raccoon_art'
    | 'conductor_art'
    | 'goose_art'
    | 'dragon_art'
    | 'streetcar_sprite'
    | 'turnstile_bot'
    | 'signal_specter'
    | 'line1_conductor'
    | 'canada_goose'
    | 'sakura_sprite'
    | 'pond_oracle'
    | 'compass_golem'
    | 'edgewalk_drone'
    | 'cn_archon'
    | 'ticker_bot'
    | 'fee_phantom'
    | 'interest_tycoon';
  taunt: string;
  defeatLine: string;
  intents: EnemyIntent[];
}

export interface DistrictDef {
  id: string;
  order: number;
  name: string;
  region: RegionId;
  battleStage: RegionId;
  recommendedLevel: number;
  neighborhoodTag: string;
  strand: StrandId;
  mixedStrands?: boolean;
  strandTitle: string;
  curriculumTopics: string[];
  badgeName: string;
  lineColor: string;
  lineLabel: string;
  /** Position on the Expanded GTA regional map (percentage 0..100) */
  mapX: number;
  mapY: number;
  /** Optional position on the zoomed Downtown 416 map (percentage 0..100) */
  downtownX?: number;
  downtownY?: number;
  flavorIntro: string;
  encounters: EnemyDef[];
}

export interface ShopItem {
  id: string;
  name: string;
  category: 'consumable' | 'gear';
  cost: number;
  summary: string;
  effectLabel: string;
  hpRestore?: number;
  focusRestore?: number;
  atkBonus?: number;
  defBonus?: number;
  maxHpBonus?: number;
  maxFocusBonus?: number;
  icon: 'tart' | 'coffee' | 'presto' | 'protractor' | 'calculator' | 'tuque';
}

export type QuestionInputMode = 'mcq' | 'typed';

export type QuestionDiagram =
  | {
      type: 'right-triangle';
      a: string;
      b: string;
      c: string;
    }
  | {
      type: 'circle';
      radiusLabel: string;
      mode: 'radius' | 'diameter';
    }
  | {
      type: 'cylinder';
      radiusLabel: string;
      heightLabel: string;
    }
  | {
      type: 'angles';
      givenAngle: number;
      relation: 'supplementary' | 'complementary' | 'vertical';
    }
  | {
      type: 'scatter';
      trend: 'positive' | 'negative' | 'none';
      xLabel: string;
      yLabel: string;
    };

export interface MathQuestion {
  id: string;
  strand: StrandId;
  topic: string;
  difficulty: 'standard' | 'challenge';
  inputMode: QuestionInputMode;
  prompt: string;
  expression?: string;
  unitHint?: string;
  answerDisplay: string;
  numericValue?: number;
  tolerance?: number;
  acceptedStrings?: string[];
  choices?: string[];
  hint1: string;
  hint2: string;
  workedSolution: string;
  diagram?: QuestionDiagram;
}

export type CombatActionType = 'strike' | 'power' | 'guard' | 'finisher';

export interface FloatingCallout {
  id: number;
  target: 'hero' | 'enemy';
  text: string;
  tone: 'damage' | 'crit' | 'heal' | 'shield' | 'miss' | 'finisher';
}
