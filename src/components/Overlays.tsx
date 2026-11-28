import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  BarChart3,
  BookMarked,
  BookOpen,
  Check,
  Coins,
  Compass,
  Copy,
  Crown,
  Download,
  Flame,
  Lock,
  RotateCcw,
  Save,
  Shield,
  ShoppingBag,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Upload,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../game/achievements';
import { getAllBestiaryRecords } from '../game/bestiary';
import {
  computePlayerStats,
  exportSaveCode,
  exportSaveJson,
  importSaveData,
  isDistrictUnlocked,
} from '../game/storage';
import { AchievementDef, AchievementIcon, PlayerState, StrandId } from '../game/types';
import { DISTRICTS, SHOP_ITEMS, STRAND_META } from '../game/worldData';
import { BestiaryPanel } from './BestiaryPanel';
import { ProgressDashboard } from './ProgressDashboard';

function renderAchievementIcon(icon: AchievementIcon, className = 'w-5 h-5') {
  switch (icon) {
    case 'flame':
      return <Flame className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'book':
      return <BookOpen className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'star':
    default:
      return <Star className={className} />;
  }
}

// ============================================================
// ACHIEVEMENT UNLOCKED COMIC TOAST BANNER
// ============================================================
interface AchievementToastProps {
  achievement: AchievementDef;
  onInspect: () => void;
  onDismiss: () => void;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({
  achievement,
  onInspect,
  onDismiss,
}) => {
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-2rem)] max-w-md pointer-events-auto"
    >
      <div className="bg-[#FAF7F0] text-[#111827] comic-panel-lg rounded-2xl p-3.5 flex items-center gap-3.5">
        <button
          type="button"
          onClick={onInspect}
          className="w-12 h-12 rounded-xl border-[2.5px] border-[#111827] shadow-[2px_2px_0_#111827] text-white flex items-center justify-center shrink-0 cursor-pointer"
          style={{ backgroundColor: achievement.accentColor }}
          aria-label={`View ${achievement.title} achievement`}
        >
          {renderAchievementIcon(achievement.icon, 'w-6 h-6')}
        </button>

        <button
          type="button"
          onClick={onInspect}
          className="flex-1 min-w-0 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#B45309]">
            <span>Badge Unlocked!</span>
            <span className="font-mono-num text-[#15803D]">+${achievement.rewardLoonies} Loonies</span>
          </div>
          <div className="font-display font-extrabold text-base text-[#111827] leading-tight truncate">
            {achievement.title}
          </div>
          <div className="text-xs text-[#475569] leading-snug truncate">
            {achievement.description}
          </div>
        </button>

        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss achievement notification"
          className="p-1.5 rounded-lg hover:bg-[#E2E8F0] text-[#475569] cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// ============================================================
// ST. LAWRENCE SUPPLY SHOP MODAL
// ============================================================
interface ShopModalProps {
  player: PlayerState;
  onBuyItem: (itemId: string) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({ player, onBuyItem, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-[#111827]/75 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl max-h-[88dvh] bg-[#FAF7F0] text-[#111827] comic-panel-lg rounded-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#F2B705] border-b-[2.5px] border-[#111827] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-6 h-6" />
            <div>
              <h2 className="font-display font-extrabold text-xl leading-tight">
                St. Lawrence Supply Shop
              </h2>
              <div className="text-xs font-bold text-[#111827]/80">
                Front St E · Toronto Snacks & Permanent Gear
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="bg-[#FAF7F0] comic-panel-sm px-3 py-1 rounded-lg font-mono-num text-sm font-bold flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-[#B45309]" /> ${player.loonies}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close shop"
              className="comic-btn bg-white p-1.5 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {SHOP_ITEMS.map((item) => {
            const ownedGear =
              item.category === 'gear' && player.equippedGear.includes(item.id);
            const qty = item.category === 'consumable' ? player.inventory[item.id] ?? 0 : 0;
            const canAfford = player.loonies >= item.cost;

            return (
              <div
                key={item.id}
                className="bg-white comic-panel-sm rounded-xl p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-base">{item.name}</span>
                    <span className="text-xs font-bold text-[#475569] uppercase">
                      {item.category === 'gear' ? 'Gear' : `Owned: ${qty}`}
                    </span>
                  </div>
                  <p className="text-xs text-[#475569] mt-1 leading-relaxed">{item.summary}</p>
                  <div className="text-xs font-bold text-[#15803D] mt-2">{item.effectLabel}</div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]">
                  <span className="font-mono-num font-bold text-sm text-[#B45309]">
                    ${item.cost} Loonies
                  </span>
                  <button
                    type="button"
                    disabled={ownedGear || !canAfford}
                    onClick={() => onBuyItem(item.id)}
                    className={`comic-btn px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap ${
                      ownedGear
                        ? 'bg-[#15803D] text-white'
                        : canAfford
                          ? 'bg-[#DA291C] text-white'
                          : 'bg-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    {ownedGear ? (
                      <span className="flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" /> Equipped
                      </span>
                    ) : (
                      'Buy'
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// ONTARIO GRADE 8 MASTERY, PROGRESS & ACHIEVEMENTS MODAL
// ============================================================
export type MasteryJournalTab = 'mastery' | 'progress' | 'bestiary' | 'achievements';

interface MasteryJournalModalProps {
  player: PlayerState;
  initialTab?: MasteryJournalTab;
  onPracticeDistrict: (districtId: string) => void;
  onClose: () => void;
}

export const MasteryJournalModal: React.FC<MasteryJournalModalProps> = ({
  player,
  initialTab = 'mastery',
  onPracticeDistrict,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<MasteryJournalTab>(initialTab);

  const stats = computePlayerStats(player);
  const overallAcc =
    player.totalAttempted > 0
      ? Math.round((player.totalSolved / player.totalAttempted) * 100)
      : 0;
  const bestStreak = Math.max(player.bestGlobalStreak ?? 0, player.highestCombo ?? 0);
  const unlockedIds = new Set(player.unlockedAchievements ?? []);
  const totalBestiary = getAllBestiaryRecords().length;
  const encounteredCount = new Set([
    ...(player.encounteredEnemies ?? []),
    ...(player.defeatedEncounters ?? []),
  ]).size;

  const strandOrder: StrandId[] = ['B', 'C', 'D', 'E', 'F'];

  return (
    <div className="fixed inset-0 z-50 bg-[#111827]/75 flex items-center justify-center p-4">
      <div className="w-full max-w-3xl max-h-[90dvh] bg-[#FAF7F0] text-[#111827] comic-panel-lg rounded-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#141B2D] text-[#FAF7F0] border-b-[2.5px] border-[#111827] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Award className="w-6 h-6 text-[#F2B705]" />
            <div>
              <h2 className="font-display font-extrabold text-xl leading-tight">
                Mastery Journal & Progress
              </h2>
              <div className="text-xs text-[#FAF7F0]/80">
                Accuracy {overallAcc}% · Solved {player.totalSolved}/{player.totalAttempted} · Best
                Streak {bestStreak}× · Current Streak {player.globalStreak ?? 0}×
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close mastery journal"
            className="comic-btn bg-[#FAF7F0] text-[#111827] p-1.5 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="px-5 pt-3.5 pb-2 bg-[#FAF7F0] border-b border-[#E2E8F0] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('mastery')}
            className={`comic-btn px-3.5 py-2 rounded-lg text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'mastery'
                ? 'bg-[#111827] text-[#FAF7F0]'
                : 'bg-white text-[#111827]'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Ontario Strands (B–F)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('progress')}
            className={`comic-btn px-3.5 py-2 rounded-lg text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'progress'
                ? 'bg-[#0E7490] text-white'
                : 'bg-white text-[#111827]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Progress Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('bestiary')}
            className={`comic-btn px-3.5 py-2 rounded-lg text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'bestiary'
                ? 'bg-[#DA291C] text-white'
                : 'bg-white text-[#111827]'
            }`}
          >
            <BookMarked className="w-3.5 h-3.5" />
            <span>
              Bestiary ({encounteredCount}/{totalBestiary})
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('achievements')}
            className={`comic-btn px-3.5 py-2 rounded-lg text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'achievements'
                ? 'bg-[#F2B705] text-[#111827]'
                : 'bg-white text-[#111827]'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            <span>
              Achievement Badges ({unlockedIds.size}/{ACHIEVEMENTS.length})
            </span>
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex flex-col gap-3">
          {activeTab === 'progress' ? (
            <ProgressDashboard player={player} onPracticeDistrict={onPracticeDistrict} />
          ) : activeTab === 'bestiary' ? (
            <BestiaryPanel player={player} onPracticeDistrict={onPracticeDistrict} />
          ) : activeTab === 'mastery' ? (
            <>
              {/* Player Combat Stats Line */}
              <div className="bg-white comic-panel-sm rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold font-mono-num">
                <span>Level {player.level}</span>
                <span>Max HP {stats.maxHp}</span>
                <span>ATK {stats.atk}</span>
                <span>DEF {stats.def}</span>
                <span>
                  Districts {player.clearedDistricts.length}/{DISTRICTS.length}
                </span>
              </div>

              {strandOrder.map((sId) => {
                const meta = STRAND_META[sId];
                const dist = DISTRICTS.find((d) => d.id === meta.districtId)!;
                const st = player.strandStats[sId];
                const pct = st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : 0;
                const unlocked = isDistrictUnlocked(player, dist.id);
                const hasBadge = player.clearedDistricts.includes(dist.id);

                return (
                  <div
                    key={sId}
                    className="bg-white comic-panel-sm rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <span style={{ color: meta.color }}>{meta.code}</span>
                        <span className="text-[#94A3B8]">·</span>
                        <span>{dist.name}</span>
                        {hasBadge && (
                          <>
                            <span className="text-[#94A3B8]">·</span>
                            <span className="text-[#15803D]">{dist.badgeName}</span>
                          </>
                        )}
                      </div>
                      <div className="font-display font-bold text-base mt-0.5">{meta.name}</div>
                      <div className="mt-2 flex items-center gap-3">
                        <div className="flex-1 h-2.5 bg-[#E2E8F0] rounded-sm border border-[#111827] overflow-hidden">
                          <div
                            className="h-full transition-all duration-200"
                            style={{ width: `${pct}%`, backgroundColor: meta.color }}
                          />
                        </div>
                        <span className="font-mono-num text-xs font-bold w-28 text-right">
                          {st.attempted > 0
                            ? `${pct}% (${st.correct}/${st.attempted})`
                            : 'Not started'}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!unlocked}
                      onClick={() => onPracticeDistrict(dist.id)}
                      className="comic-btn bg-[#FAF7F0] hover:bg-[#F2B705] text-[#111827] px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Swords className="w-3.5 h-3.5" />
                      <span>{unlocked ? 'Go to District' : 'Locked'}</span>
                    </button>
                  </div>
                );
              })}
            </>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {ACHIEVEMENTS.map((ach) => {
                const isUnlocked = unlockedIds.has(ach.id);
                const prog = ach.progress(player);
                const pct = Math.min(100, Math.round((prog.current / prog.target) * 100));

                return (
                  <div
                    key={ach.id}
                    className={`rounded-xl p-3.5 comic-panel-sm flex flex-col justify-between gap-2.5 ${
                      isUnlocked ? 'bg-white' : 'bg-[#F1F5F9]/85'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-lg border-2 border-[#111827] flex items-center justify-center shrink-0 ${
                          isUnlocked ? 'text-white shadow-[2px_2px_0_#111827]' : 'bg-[#CBD5E1] text-[#64748B]'
                        }`}
                        style={isUnlocked ? { backgroundColor: ach.accentColor } : undefined}
                      >
                        {isUnlocked ? (
                          renderAchievementIcon(ach.icon, 'w-5 h-5')
                        ) : (
                          <Lock className="w-4 h-4" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="font-display font-extrabold text-sm text-[#111827] truncate">
                            {ach.title}
                          </span>
                          <span
                            className={`font-mono-num text-[11px] font-bold shrink-0 ${
                              isUnlocked ? 'text-[#15803D]' : 'text-[#B45309]'
                            }`}
                          >
                            {isUnlocked ? 'Earned' : `+$${ach.rewardLoonies}`}
                          </span>
                        </div>
                        <p className="text-xs text-[#475569] leading-snug mt-0.5">
                          {ach.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-[#E2E8F0] rounded-sm border border-[#111827] overflow-hidden">
                        <div
                          className="h-full transition-all duration-200"
                          style={{
                            width: `${isUnlocked ? 100 : pct}%`,
                            backgroundColor: isUnlocked ? '#15803D' : ach.accentColor,
                          }}
                        />
                      </div>
                      <span className="font-mono-num text-[11px] font-bold text-[#475569] shrink-0">
                        {isUnlocked ? `${prog.target}/${prog.target}` : `${prog.current}/${prog.target}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// PAUSE MENU MODAL
// ============================================================
interface PauseModalProps {
  inBattle: boolean;
  muted: boolean;
  onResume: () => void;
  onToggleMute: () => void;
  onOpenSaveTransfer: () => void;
  onRetreatToMap: () => void;
  onReturnTitle: () => void;
  onResetSave: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  inBattle,
  muted,
  onResume,
  onToggleMute,
  onOpenSaveTransfer,
  onRetreatToMap,
  onReturnTitle,
  onResetSave,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="fixed inset-0 z-50 bg-[#111827]/75 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#FAF7F0] text-[#111827] comic-panel-lg rounded-2xl p-6 flex flex-col gap-3">
        <h2 className="font-display font-extrabold text-2xl text-center">Game Paused</h2>
        <p className="text-xs text-center text-[#475569] font-medium">
          Your progress saves automatically in this browser.
        </p>

        <button
          type="button"
          onClick={onResume}
          className="comic-btn bg-[#DA291C] text-white font-display font-bold py-3 rounded-xl cursor-pointer mt-1"
        >
          Resume Game
        </button>

        <button
          type="button"
          onClick={onOpenSaveTransfer}
          className="comic-btn bg-[#0E7490] text-white font-display font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer text-sm"
        >
          <Save className="w-4 h-4" />
          <span>Save / Transfer Progress</span>
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          className="comic-btn bg-white text-[#111827] font-display font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 cursor-pointer text-sm"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          <span>{muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}</span>
        </button>

        {inBattle && (
          <button
            type="button"
            onClick={onRetreatToMap}
            className="comic-btn bg-[#F2B705] text-[#111827] font-display font-bold py-2.5 rounded-xl cursor-pointer text-sm"
          >
            Retreat to Toronto Map
          </button>
        )}

        <button
          type="button"
          onClick={onReturnTitle}
          className="comic-btn bg-white text-[#111827] font-display font-bold py-2.5 rounded-xl cursor-pointer text-sm"
        >
          Title Screen
        </button>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="text-xs font-bold text-[#DA291C] hover:underline pt-2 cursor-pointer"
          >
            Reset All Save Data
          </button>
        ) : (
          <div className="bg-white comic-panel-sm rounded-xl p-3 mt-1 flex flex-col gap-2 text-center">
            <div className="text-xs font-bold text-[#111827]">
              Erase badges, level, and stats?
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onResetSave}
                className="flex-1 comic-btn bg-[#DA291C] text-white text-xs font-bold py-2 rounded-lg cursor-pointer"
              >
                Yes, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 comic-btn bg-[#FAF7F0] text-[#111827] text-xs font-bold py-2 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================
// GRAND TORONTO CHAMPION CELEBRATION SCREEN
// ============================================================
interface ChampionScreenProps {
  player: PlayerState;
  onContinueExploring: () => void;
  onStartFresh: () => void;
}

export const ChampionScreen: React.FC<ChampionScreenProps> = ({
  player,
  onContinueExploring,
  onStartFresh,
}) => {
  const accuracy =
    player.totalAttempted > 0
      ? Math.round((player.totalSolved / player.totalAttempted) * 100)
      : 100;

  return (
    <div className="w-screen h-[100dvh] bg-[#141B2D] halftone-dark flex items-center justify-center p-6">
      <div className="w-full max-w-xl bg-[#FAF7F0] text-[#111827] comic-panel-lg rounded-2xl p-7 sm:p-8 flex flex-col gap-5 text-center">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-[#F2B705] comic-panel flex items-center justify-center">
          <Trophy className="w-9 h-9 text-[#111827]" />
        </div>

        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#DA291C]">
            All {DISTRICTS.length} Greater Toronto Area Districts Cleared
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl mt-1">
            Math Champion of the 416 & 905!
          </h1>
          <p className="text-sm text-[#475569] mt-2 leading-relaxed">
            You conquered every city from Downtown Toronto and Mississauga up through Vaughan,
            Thornhill, Markham, Richmond Hill, Aurora, and Newmarket—mastering all five Ontario
            Grade 8 Mathematics strands!
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white comic-panel-sm rounded-xl p-3">
            <div className="text-xs font-semibold text-[#475569]">Accuracy</div>
            <div className="font-mono-num font-bold text-2xl text-[#15803D]">{accuracy}%</div>
          </div>
          <div className="bg-white comic-panel-sm rounded-xl p-3">
            <div className="text-xs font-semibold text-[#475569]">Solved</div>
            <div className="font-mono-num font-bold text-2xl text-[#0E7490]">
              {player.totalSolved}
            </div>
          </div>
          <div className="bg-white comic-panel-sm rounded-xl p-3">
            <div className="text-xs font-semibold text-[#475569]">Best Streak</div>
            <div className="font-mono-num font-bold text-2xl text-[#B45309]">
              {player.highestCombo}×
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <button
            type="button"
            onClick={onContinueExploring}
            className="flex-1 comic-btn bg-[#DA291C] text-white font-display font-bold py-3.5 px-5 rounded-xl cursor-pointer"
          >
            Free-Roam & Practice
          </button>
          <button
            type="button"
            onClick={onStartFresh}
            className="flex-1 comic-btn bg-white text-[#111827] font-display font-bold py-3.5 px-5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// SAVE & TRANSFER PROGRESS MODAL (EXPORT / IMPORT SAVE CODE)
// ============================================================
interface SaveTransferModalProps {
  player: PlayerState | null;
  onImportPlayer: (imported: PlayerState) => void;
  onClose: () => void;
}

export const SaveTransferModal: React.FC<SaveTransferModalProps> = ({
  player,
  onImportPlayer,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [importText, setImportText] = useState('');
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'error'; message: string } | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const exportCodeRef = useRef<HTMLTextAreaElement | null>(null);

  const saveCode = useMemo(() => (player ? exportSaveCode(player) : ''), [player]);

  const handleCopyCode = async () => {
    if (!saveCode) return;
    try {
      await navigator.clipboard.writeText(saveCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      if (exportCodeRef.current) {
        exportCodeRef.current.focus();
        exportCodeRef.current.select();
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2400);
      }
    }
  };

  const handleDownloadFile = () => {
    if (!player) return;
    const json = exportSaveJson(player);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `416-chronicles-lv${player.level}-save.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2400);
  };

  const handleImportSubmit = (rawText: string) => {
    const result = importSaveData(rawText);
    if ('error' in result) {
      setFeedback({ kind: 'error', message: result.error });
      return;
    }
    onImportPlayer(result.player);
    setImportText('');
    setFeedback({
      kind: 'success',
      message: `Loaded Lv. ${result.player.level} save (${result.player.clearedDistricts.length}/${DISTRICTS.length} districts cleared, $${result.player.loonies} Loonies)!`,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      handleImportSubmit(content);
    };
    reader.onerror = () => {
      setFeedback({ kind: 'error', message: 'Could not read that file. Please try again.' });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#111827]/75 flex items-center justify-center p-4">
      <div className="w-full max-w-xl max-h-[90dvh] bg-[#FAF7F0] text-[#111827] comic-panel-lg rounded-2xl flex flex-col overflow-hidden">
        <div className="px-6 py-4 bg-[#0E7490] text-white border-b-[2.5px] border-[#111827] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Save className="w-6 h-6 text-[#F2B705]" />
            <div>
              <h2 className="font-display font-extrabold text-xl leading-tight">
                Save & Transfer Progress
              </h2>
              <div className="text-xs text-white/85">
                Move your quest safely across devices, browsers, or new website links
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close save transfer window"
            className="comic-btn bg-[#FAF7F0] text-[#111827] p-1.5 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex flex-col gap-4">
          {/* SECTION 1: BACKUP / EXPORT */}
          {player && (
            <div className="bg-white comic-panel-sm rounded-xl p-4 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display font-extrabold text-base text-[#111827]">
                    1. Back Up Current Progress
                  </h3>
                  <div className="text-xs text-[#475569] font-medium mt-0.5">
                    Lv. {player.level} · ${player.loonies} Loonies ·{' '}
                    {player.clearedDistricts.length}/{DISTRICTS.length} Districts ·{' '}
                    {(player.unlockedAchievements ?? []).length} Badges
                  </div>
                </div>
              </div>

              <textarea
                ref={exportCodeRef}
                readOnly
                value={saveCode}
                rows={3}
                aria-label="Your exportable save code"
                onClick={(e) => e.currentTarget.select()}
                className="w-full rounded-lg border-2 border-[#111827] bg-[#F8FAFC] p-2.5 text-[11px] font-mono-num text-[#334155] break-all resize-none focus:outline-none focus:ring-2 focus:ring-[#0E7490]"
              />

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className={`comic-btn px-4 py-2 rounded-lg text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer ${
                    copied ? 'bg-[#15803D] text-white' : 'bg-[#F2B705] text-[#111827]'
                  }`}
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Save Code Copied!' : 'Copy Save Code'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadFile}
                  className={`comic-btn px-4 py-2 rounded-lg text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer ${
                    downloaded ? 'bg-[#15803D] text-white' : 'bg-white text-[#111827]'
                  }`}
                >
                  {downloaded ? <Check className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                  <span>{downloaded ? 'Backup Downloaded!' : 'Download .json File'}</span>
                </button>
              </div>
            </div>
          )}

          {/* SECTION 2: RESTORE / IMPORT */}
          <div className="bg-white comic-panel-sm rounded-xl p-4 flex flex-col gap-3">
            <div>
              <h3 className="font-display font-extrabold text-base text-[#111827]">
                {player ? '2. Load a Save Code or File' : 'Load a Save Code or File'}
              </h3>
              <p className="text-xs text-[#475569] mt-0.5 leading-relaxed">
                Paste a <span className="font-mono-num font-bold">416SAVE1-...</span> code from
                another browser or link, or upload a saved <span className="font-mono-num">.json</span>{' '}
                backup file.
              </p>
            </div>

            <textarea
              value={importText}
              onChange={(e) => {
                setImportText(e.target.value);
                if (feedback) setFeedback(null);
              }}
              rows={3}
              placeholder="Paste your 416SAVE1-... save code here"
              aria-label="Paste save code to import"
              className="w-full rounded-lg border-2 border-[#111827] bg-white p-2.5 text-xs font-mono-num text-[#111827] placeholder:text-[#94A3B8] resize-none focus:outline-none focus:ring-2 focus:ring-[#DA291C]"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleImportSubmit(importText)}
                disabled={!importText.trim()}
                className="comic-btn bg-[#DA291C] text-white px-4 py-2 rounded-lg text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Load Save Code</span>
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="comic-btn bg-[#FAF7F0] hover:bg-white text-[#111827] px-4 py-2 rounded-lg text-xs font-display font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Upload className="w-4 h-4" />
                <span>Upload .json File</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json,text/plain"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {feedback && (
              <div
                role="status"
                className={`rounded-lg border-2 border-[#111827] px-3 py-2 text-xs font-bold ${
                  feedback.kind === 'success'
                    ? 'bg-[#DCFCE7] text-[#14532D]'
                    : 'bg-[#FEE2E2] text-[#991B1B]'
                }`}
              >
                {feedback.message}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
