import { RegionId } from './types';

const BASE = import.meta.env.BASE_URL;

export const GAME_IMAGES = {
  titleSkyline: `${BASE}src/assets/images/title_toronto_skyline_1795759847449.jpg`,
  torontoMap: `${BASE}src/assets/images/map_toronto_districts_1795759848888.jpg`,
  gtaExpandedMap: `${BASE}src/assets/images/map_gta_expanded_1795841728061.jpg`,
  battleStageDowntown: `${BASE}src/assets/images/battle_toronto_stage_1795759849014.jpg`,
  battleStageWest: `${BASE}src/assets/images/battle_mississauga_vaughan_1795841728673.jpg`,
  battleStageYork: `${BASE}src/assets/images/battle_york_region_1795841728448.jpg`,
  bgMississauga: `${BASE}src/assets/images/battle_mississauga_vaughan_1795841728673.jpg`,
  bgVaughan: `${BASE}src/assets/images/bg_vaughan_1795842267126.jpg`,
  bgThornhill: `${BASE}src/assets/images/bg_thornhill_1795842265149.jpg`,
  bgMarkham: `${BASE}src/assets/images/bg_markham_1795842263429.jpg`,
  bgRichmondHill: `${BASE}src/assets/images/bg_richmond_hill_1795842262462.jpg`,
  bgAurora: `${BASE}src/assets/images/bg_aurora_1795842268012.jpg`,
  bgNewmarket: `${BASE}src/assets/images/bg_newmarket_1795842269199.jpg`,
  heroPortrait: `${BASE}src/assets/images/hero_toronto_student_1795759849573.jpg`,
  raccoonBoss: `${BASE}src/assets/images/boss_raccoon_bandit_1795759850574.jpg`,
  conductorBoss: `${BASE}src/assets/images/boss_subway_conductor_1795841731242.jpg`,
  gooseBoss: `${BASE}src/assets/images/boss_canada_goose_1795841731832.jpg`,
  dragonBoss: `${BASE}src/assets/images/boss_northern_dragon_1795841732509.jpg`,
} as const;

const DISTRICT_BACKGROUNDS: Record<string, string> = {
  mississauga: GAME_IMAGES.bgMississauga,
  vaughan: GAME_IMAGES.bgVaughan,
  thornhill: GAME_IMAGES.bgThornhill,
  markham: GAME_IMAGES.bgMarkham,
  'richmond-hill': GAME_IMAGES.bgRichmondHill,
  aurora: GAME_IMAGES.bgAurora,
  newmarket: GAME_IMAGES.bgNewmarket,
};

export function getDistrictBackground(districtId: string, battleStage: RegionId): string {
  if (DISTRICT_BACKGROUNDS[districtId]) {
    return DISTRICT_BACKGROUNDS[districtId];
  }
  if (battleStage === 'york') return GAME_IMAGES.battleStageYork;
  if (battleStage === 'west') return GAME_IMAGES.battleStageWest;
  return GAME_IMAGES.battleStageDowntown;
}
