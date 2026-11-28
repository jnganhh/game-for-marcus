import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  Coins,
  Crown,
  Eye,
  Heart,
  HelpCircle,
  MapPin,
  Shield,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';
import { BestiaryRecord, getAllBestiaryRecords } from '../game/bestiary';
import { getScaledEnemy } from '../game/storage';
import { PlayerState, RegionId } from '../game/types';
import { REGION_META, STRAND_META } from '../game/worldData';
import { EnemyPortrait } from './ComicArt';

interface BestiaryPanelProps {
  player: PlayerState;
  onPracticeDistrict: (districtId: string) => void;
}

type RegionFilter = 'all' | RegionId;

export const BestiaryPanel: React.FC<BestiaryPanelProps> = ({ player, onPracticeDistrict }) => {
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const [encounteredOnly, setEncounteredOnly] = useState<boolean>(false);

  const allRecords = useMemo(() => getAllBestiaryRecords(), []);

  const encounteredSet = useMemo(() => {
    const merged = new Set<string>(player.encounteredEnemies ?? []);
    for (const id of player.defeatedEncounters ?? []) {
      merged.add(id);
    }
    return merged;
  }, [player.encounteredEnemies, player.defeatedEncounters]);

  const defeatedSet = useMemo(
    () => new Set<string>(player.defeatedEncounters ?? []),
    [player.defeatedEncounters]
  );

  const totalCount = allRecords.length;
  const encounteredCount = allRecords.filter((r) => encounteredSet.has(r.enemy.id)).length;
  const defeatedCount = allRecords.filter((r) => defeatedSet.has(r.enemy.id)).length;
  const bossTotal = allRecords.filter((r) => r.enemy.isBoss).length;
  const bossEncountered = allRecords.filter(
    (r) => r.enemy.isBoss && encounteredSet.has(r.enemy.id)
  ).length;
  const discoveryPct = totalCount > 0 ? Math.round((encounteredCount / totalCount) * 100) : 0;

  const filteredRecords = useMemo(() => {
    return allRecords.filter((rec) => {
      if (regionFilter !== 'all' && rec.district.region !== regionFilter) return false;
      if (encounteredOnly && !encounteredSet.has(rec.enemy.id)) return false;
      return true;
    });
  }, [allRecords, regionFilter, encounteredOnly, encounteredSet]);

  const clearedCount = player.clearedDistricts.length;

  return (
    <div className="flex flex-col gap-3.5">
      {/* Bestiary Summary & Discovery Bar */}
      <div className="bg-white comic-panel-sm rounded-xl p-4 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookMarked className="w-4 h-4 text-[#DA291C]" />
            <span className="font-display font-extrabold text-sm text-[#111827]">
              Toronto & GTA Field Guide
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold font-mono-num text-[#475569]">
            <span className="text-[#111827]">
              Encountered {encounteredCount}/{totalCount}
            </span>
            <span className="text-[#15803D]">
              Defeated {defeatedCount}/{totalCount}
            </span>
            <span className="text-[#B45309]">
              Bosses {bossEncountered}/{bossTotal}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-2.5 bg-[#E2E8F0] rounded-sm border border-[#111827] overflow-hidden">
            <div
              className="h-full bg-[#DA291C] transition-all duration-200"
              style={{ width: `${discoveryPct}%` }}
            />
          </div>
          <span className="font-mono-num text-xs font-bold text-[#111827] w-10 text-right">
            {discoveryPct}%
          </span>
        </div>
      </div>

      {/* Region Filter + Discovered Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `All GTA (${totalCount})` },
              { id: 'downtown', label: REGION_META.downtown.label },
              { id: 'west', label: REGION_META.west.label },
              { id: 'york', label: REGION_META.york.label },
            ] as { id: RegionFilter; label: string }[]
          ).map((tab) => {
            const active = regionFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRegionFilter(tab.id)}
                className={`comic-btn px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  active ? 'bg-[#111827] text-[#FAF7F0]' : 'bg-white text-[#111827]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setEncounteredOnly((prev) => !prev)}
          className={`comic-btn px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
            encounteredOnly ? 'bg-[#DA291C] text-white' : 'bg-white text-[#111827]'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{encounteredOnly ? 'Showing Encountered' : 'Encountered Only'}</span>
        </button>
      </div>

      {/* Empty State when Encountered Only is active and none match */}
      {filteredRecords.length === 0 ? (
        <div className="bg-white comic-panel-sm rounded-xl p-6 text-center flex flex-col items-center gap-2.5">
          <HelpCircle className="w-8 h-8 text-[#94A3B8]" />
          <div className="font-display font-extrabold text-base text-[#111827]">
            No Enemies Logged in This Region Yet
          </div>
          <p className="text-xs text-[#475569] max-w-md leading-relaxed">
            Start a battle in any Toronto or GTA district to automatically record that enemy’s
            stats, Ontario math strand weaknesses, and local lore in your Bestiary.
          </p>
          <button
            type="button"
            onClick={() => {
              setEncounteredOnly(false);
              setRegionFilter('all');
            }}
            className="comic-btn bg-[#F2B705] text-[#111827] px-4 py-2 rounded-lg text-xs font-bold cursor-pointer mt-1"
          >
            Show Full Field Guide
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredRecords.map((record) => {
            const isEncountered = encounteredSet.has(record.enemy.id);
            const isDefeated = defeatedSet.has(record.enemy.id);

            return isEncountered ? (
              <EncounteredBestiaryCard
                key={record.enemy.id}
                record={record}
                isDefeated={isDefeated}
                clearedCount={clearedCount}
                onPracticeDistrict={onPracticeDistrict}
              />
            ) : (
              <UndiscoveredBestiaryCard
                key={record.enemy.id}
                record={record}
                onPracticeDistrict={onPracticeDistrict}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

interface EncounteredCardProps {
  record: BestiaryRecord;
  isDefeated: boolean;
  clearedCount: number;
  onPracticeDistrict: (districtId: string) => void;
}

const EncounteredBestiaryCard: React.FC<EncounteredCardProps> = ({
  record,
  isDefeated,
  clearedCount,
  onPracticeDistrict,
}) => {
  const { enemy, district, meta } = record;
  const scaled = getScaledEnemy(enemy, district, clearedCount);
  const dmgValues = scaled.enemy.intents.map((i) => i.damage);
  const minDmg = Math.min(...dmgValues);
  const maxDmg = Math.max(...dmgValues);
  const isMixed = meta.weaknessStrands.length > 1;
  const primaryStrandMeta = STRAND_META[meta.weaknessStrands[0]];

  return (
    <article className="bg-white comic-panel-sm rounded-xl p-4 flex flex-col gap-3">
      {/* Top Row: Portrait + Identity + District CTA */}
      <div className="flex flex-col sm:flex-row gap-3.5">
        {/* Comic Portrait */}
        <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden border-[2.5px] border-[#111827] shadow-[3px_3px_0_#111827] bg-[#141B2D] shrink-0 self-start">
          <EnemyPortrait enemy={enemy} className="w-full h-full" />
          {enemy.isBoss && (
            <div className="absolute top-1 left-1 bg-[#F2B705] text-[#111827] border border-[#111827] rounded px-1.5 py-0.5 text-[10px] font-display font-extrabold flex items-center gap-0.5 leading-none">
              <Crown className="w-2.5 h-2.5" />
              <span>BOSS</span>
            </div>
          )}
        </div>

        {/* Name, Habitat, Status & Weakness */}
        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display font-extrabold text-base sm:text-lg text-[#111827] leading-tight">
                    {enemy.name}
                  </h3>
                  {isDefeated ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15803D]">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Defeated
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#B45309]">
                      <Eye className="w-3.5 h-3.5" /> Encountered
                    </span>
                  )}
                </div>
                <div className="text-xs font-semibold text-[#475569] mt-0.5">
                  {enemy.role} ·{' '}
                  <span style={{ color: REGION_META[district.region].color }}>
                    {district.name}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onPracticeDistrict(district.id)}
                className="comic-btn bg-[#FAF7F0] hover:bg-[#F2B705] text-[#111827] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>Rematch</span>
              </button>
            </div>

            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#475569]">
              <MapPin className="w-3.5 h-3.5 text-[#DA291C] shrink-0" />
              <span>{meta.habitat}</span>
            </div>
          </div>

          {/* Math Strand Weakness Bar */}
          <div className="bg-[#FAF7F0] border-2 border-[#111827] rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
              <span className="text-[#475569] uppercase tracking-wide text-[10px]">
                Weak to Math Strand:
              </span>
              {isMixed ? (
                <span className="font-display font-extrabold text-[#111827]">
                  All Strands B–F (Mixed Gauntlet)
                </span>
              ) : (
                <span
                  className="font-display font-extrabold"
                  style={{ color: primaryStrandMeta.color }}
                >
                  {primaryStrandMeta.code} — {primaryStrandMeta.name}
                </span>
              )}
            </div>
            <span className="text-[11px] font-semibold text-[#334155]">{meta.weaknessFocus}</span>
          </div>
        </div>
      </div>

      {/* Combat Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="bg-[#FAF7F0] border border-[#CBD5E1] rounded-lg px-2.5 py-2">
          <div className="text-[10px] font-bold uppercase tracking-wide text-[#475569] flex items-center gap-1">
            <Heart className="w-3 h-3 text-[#DA291C] fill-[#DA291C]" /> Max HP
          </div>
          <div className="font-mono-num font-extrabold text-sm text-[#111827] mt-0.5">
            {scaled.enemy.maxHp}
            {scaled.hpBonusPct > 0 && (
              <span className="text-[10px] font-bold text-[#B45309] ml-1">
                (base {enemy.maxHp})
              </span>
            )}
          </div>
        </div>

        <div className="bg-[#FAF7F0] border border-[#CBD5E1] rounded-lg px-2.5 py-2">
          <div className="text-[10px] font-bold uppercase tracking-wide text-[#475569] flex items-center gap-1">
            <Zap className="w-3 h-3 text-[#D97706]" /> Attack DMG
          </div>
          <div className="font-mono-num font-extrabold text-sm text-[#111827] mt-0.5">
            {minDmg === maxDmg ? `${maxDmg}` : `${minDmg}–${maxDmg}`}
            {scaled.dmgBonusPct > 0 && (
              <span className="text-[10px] font-bold text-[#B45309] ml-1">
                +{scaled.dmgBonusPct}%
              </span>
            )}
          </div>
        </div>

        <div className="bg-[#FAF7F0] border border-[#CBD5E1] rounded-lg px-2.5 py-2">
          <div className="text-[10px] font-bold uppercase tracking-wide text-[#475569] flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#0E7490]" /> XP Reward
          </div>
          <div className="font-mono-num font-extrabold text-sm text-[#0E7490] mt-0.5">
            +{scaled.enemy.xpReward} XP
          </div>
        </div>

        <div className="bg-[#FAF7F0] border border-[#CBD5E1] rounded-lg px-2.5 py-2">
          <div className="text-[10px] font-bold uppercase tracking-wide text-[#475569] flex items-center gap-1">
            <Coins className="w-3 h-3 text-[#B45309]" /> Loonies
          </div>
          <div className="font-mono-num font-extrabold text-sm text-[#B45309] mt-0.5">
            +${scaled.enemy.loonieReward} CAD
          </div>
        </div>
      </div>

      {/* Signature Moves / Telegraphed Intents */}
      <div className="flex flex-wrap items-center gap-2 text-[11px]">
        <span className="font-bold uppercase tracking-wide text-[#475569] text-[10px]">
          Moves:
        </span>
        {scaled.enemy.intents.map((intent) => (
          <span
            key={intent.id}
            className="inline-flex items-center gap-1 bg-[#F8FAFC] border border-[#CBD5E1] rounded-md px-2 py-0.5 font-semibold text-[#1E293B]"
            title={intent.description}
          >
            <span>{intent.name}</span>
            <span className="font-mono-num font-bold text-[#DA291C]">{intent.damage}</span>
            {intent.effect === 'heavy' && (
              <span className="text-[10px] font-extrabold text-[#DA291C]">HEAVY</span>
            )}
            {intent.effect === 'drain_focus' && (
              <span className="text-[10px] font-extrabold text-[#0E7490]">-1 FOCUS</span>
            )}
            {intent.effect === 'shield' && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-[#15803D]">
                <Shield className="w-2.5 h-2.5" /> BRACE
              </span>
            )}
          </span>
        ))}
      </div>

      {/* Toronto-District Lore & Tactical Tip */}
      <div className="border-t border-[#E2E8F0] pt-2.5 flex flex-col gap-1.5">
        <p className="text-xs text-[#1E293B] leading-relaxed">{meta.lore}</p>
        <p className="text-[11px] font-semibold text-[#0E7490] leading-snug">
          Battle Tip: {meta.tacticTip}
        </p>
      </div>
    </article>
  );
};

interface UndiscoveredCardProps {
  record: BestiaryRecord;
  onPracticeDistrict: (districtId: string) => void;
}

const UndiscoveredBestiaryCard: React.FC<UndiscoveredCardProps> = ({
  record,
  onPracticeDistrict,
}) => {
  const { enemy, district, meta } = record;
  const isMixed = meta.weaknessStrands.length > 1;
  const primaryStrandMeta = STRAND_META[meta.weaknessStrands[0]];

  return (
    <div className="bg-[#F1F5F9]/90 comic-panel-sm rounded-xl p-3.5 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative w-14 h-14 rounded-lg overflow-hidden border-2 border-[#111827] bg-[#1E293B] shrink-0 flex items-center justify-center">
          <div className="w-full h-full brightness-0 opacity-35 pointer-events-none">
            <EnemyPortrait enemy={enemy} className="w-full h-full" />
          </div>
          <HelpCircle className="w-5 h-5 text-[#FAF7F0] absolute" />
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display font-extrabold text-sm text-[#334155]">
              ??? — Undiscovered {enemy.isBoss ? 'District Boss' : 'Foe'}
            </span>
            {enemy.isBoss && (
              <span className="text-[10px] font-display font-extrabold text-[#B45309] uppercase">
                Boss
              </span>
            )}
          </div>
          <div className="text-xs text-[#475569] font-medium mt-0.5">
            Spotted in <strong className="text-[#111827]">{district.name}</strong> · Suspected
            weakness:{' '}
            <strong style={{ color: isMixed ? '#111827' : primaryStrandMeta.color }}>
              {isMixed ? 'All Strands B–F' : `${primaryStrandMeta.code} (${primaryStrandMeta.name})`}
            </strong>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onPracticeDistrict(district.id)}
        className="comic-btn bg-white hover:bg-[#F2B705] text-[#111827] px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shrink-0 whitespace-nowrap"
      >
        Visit District
      </button>
    </div>
  );
};
