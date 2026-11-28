import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Backpack,
  CheckCircle2,
  Coins,
  Flame,
  Heart,
  HelpCircle,
  Pause,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from 'lucide-react';
import { getDistrictBackground } from '../game/assets';
import { soundFx } from '../game/audio';
import { DialogueTrigger, pickEnemyDialogue, SpeechMood } from '../game/dialogue';
import { checkAnswer, generateMathQuestion } from '../game/mathEngine';
import { applyXpAndRewards, computePlayerStats, getScaledEnemy } from '../game/storage';
import {
  CombatActionType,
  DistrictDef,
  EnemyDef,
  EnemyIntent,
  FloatingCallout,
  MathQuestion,
  PlayerState,
  StrandId,
} from '../game/types';
import { SHOP_ITEMS, STRAND_META } from '../game/worldData';
import {
  AttackEffectOverlay,
  AttackVfxType,
  CinematicCutIn,
  CorrectAnswerSparkle,
  CriticalHitFlashOverlay,
  CriticalImpactRing,
  CutInBannerData,
  EnemyPortrait,
  HeroPortrait,
  MathDiagramView,
  SolveFxKind,
} from './ComicArt';

type BattlePhase =
  | 'SELECT_ACTION'
  | 'BACKPACK'
  | 'SOLVING_MATH'
  | 'ANIMATING'
  | 'MISS_COACHING'
  | 'BATTLE_WON'
  | 'BATTLE_LOST';

interface BattleViewProps {
  player: PlayerState;
  district: DistrictDef;
  enemy: EnemyDef;
  muted: boolean;
  onToggleMute: () => void;
  onOpenPause: () => void;
  onUpdatePlayer: (updater: (prev: PlayerState) => PlayerState) => void;
  onExitToMap: (checkChampion?: boolean) => void;
}

function getComboTier(meter: number): {
  multiplier: number;
  label: string;
  barColor: string;
  isMax: boolean;
} {
  if (meter >= 100) {
    return { multiplier: 1.65, label: 'MAX · FINISHER READY', barColor: '#DA291C', isMax: true };
  }
  if (meter >= 75) {
    return { multiplier: 1.5, label: 'OVERDRIVE', barColor: '#EA580C', isMax: false };
  }
  if (meter >= 50) {
    return { multiplier: 1.3, label: 'LOCKED IN', barColor: '#F2B705', isMax: false };
  }
  if (meter >= 25) {
    return { multiplier: 1.15, label: 'BUILDING', barColor: '#0E7490', isMax: false };
  }
  return { multiplier: 1.0, label: 'BASE', barColor: '#64748B', isMax: false };
}

export const BattleView: React.FC<BattleViewProps> = ({
  player,
  district,
  enemy,
  muted,
  onToggleMute,
  onOpenPause,
  onUpdatePlayer,
  onExitToMap,
}) => {
  const stats = computePlayerStats(player);

  // Snapshot cleared districts at battle start so enemy max HP stays stable mid-encounter
  const initialClearedRef = useRef<number>(player.clearedDistricts.length);
  const scaling = useMemo(
    () => getScaledEnemy(enemy, district, initialClearedRef.current),
    [enemy, district]
  );
  const activeEnemy = scaling.enemy;

  const [bgFailed, setBgFailed] = useState(false);
  const [phase, setPhase] = useState<BattlePhase>('SELECT_ACTION');
  const [enemyHp, setEnemyHp] = useState<number>(activeEnemy.maxHp);
  const [enemyShielded, setEnemyShielded] = useState<boolean>(false);
  const [intentIdx, setIntentIdx] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [comboMeter, setComboMeter] = useState<number>(0);
  const [hadMissInBattle, setHadMissInBattle] = useState<boolean>(false);
  const [perfectCapRewarded, setPerfectCapRewarded] = useState<boolean>(false);
  const [solveFx, setSolveFx] = useState<{ id: number; kind: SolveFxKind } | null>(null);
  const [arenaShake, setArenaShake] = useState<boolean>(false);
  const [cutIn, setCutIn] = useState<CutInBannerData | null>(null);
  const [heroVfx, setHeroVfx] = useState<{ id: number; type: AttackVfxType } | null>(null);
  const [enemyVfx, setEnemyVfx] = useState<{ id: number; type: AttackVfxType } | null>(null);
  const [freeHintsLeft, setFreeHintsLeft] = useState<number>(stats.freeHintPerBattle);

  const [activeAction, setActiveAction] = useState<CombatActionType>('strike');
  const [question, setQuestion] = useState<MathQuestion | null>(null);
  const [typedInput, setTypedInput] = useState<string>('');
  const [hintTier, setHintTier] = useState<0 | 1 | 2>(0);
  const [missedAnswerGiven, setMissedAnswerGiven] = useState<string>('');
  const [lastSolvedCorrect, setLastSolvedCorrect] = useState<boolean | null>(null);
  const [narrative, setNarrative] = useState<string>(enemy.taunt);
  const [enemySpeech, setEnemySpeech] = useState<{
    id: number;
    text: string;
    mood: SpeechMood;
  }>(() => {
    const initial = pickEnemyDialogue({
      districtId: district.id,
      region: district.region,
      isBoss: enemy.isBoss,
      trigger: 'intro',
      combo: 0,
      enemyHpPct: 100,
    });
    return { id: 1, ...initial };
  });

  // Visual combat feedback states
  const [heroAnim, setHeroAnim] = useState<'' | 'lunge' | 'hit'>('');
  const [enemyAnim, setEnemyAnim] = useState<'' | 'lunge' | 'hit'>('');
  const [callouts, setCallouts] = useState<FloatingCallout[]>([]);

  // Victory summary snapshot
  const [victoryInfo, setVictoryInfo] = useState<{
    xpGain: number;
    loonieGain: number;
    leveledUp: boolean;
    newLevel: number;
    districtJustCleared: boolean;
    perfectStreak: boolean;
    perfectBonusXp: number;
    perfectBonusLoonies: number;
  } | null>(null);

  const inputRef = useRef<HTMLInputElement | null>(null);
  const timeoutsRef = useRef<number[]>([]);
  const calloutIdRef = useRef<number>(1);
  const questionStartRef = useRef<number>(Date.now());

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timeoutsRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      timeoutsRef.current.forEach((id) => window.clearTimeout(id));
      timeoutsRef.current = [];
    };
  }, []);

  const currentIntent: EnemyIntent = activeEnemy.intents[intentIdx % activeEnemy.intents.length];

  const pushCallout = useCallback(
    (target: 'hero' | 'enemy', text: string, tone: FloatingCallout['tone']) => {
      const id = calloutIdRef.current++;
      setCallouts((prev) => [...prev, { id, target, text, tone }]);
      schedule(() => {
        setCallouts((prev) => prev.filter((c) => c.id !== id));
      }, 1050);
    },
    [schedule]
  );

  const triggerVfx = useCallback(
    (target: 'hero' | 'enemy', type: AttackVfxType) => {
      const id = calloutIdRef.current++;
      const duration = type === 'finisher' ? 580 : 520;
      if (target === 'hero') {
        setHeroVfx({ id, type });
        schedule(() => {
          setHeroVfx((prev) => (prev?.id === id ? null : prev));
        }, duration);
      } else {
        setEnemyVfx({ id, type });
        schedule(() => {
          setEnemyVfx((prev) => (prev?.id === id ? null : prev));
        }, duration);
      }
    },
    [schedule]
  );

  // Focus typed input automatically when entering SOLVING_MATH
  useEffect(() => {
    if (phase === 'SOLVING_MATH' && question?.inputMode === 'typed') {
      schedule(() => inputRef.current?.focus(), 60);
    }
  }, [phase, question, schedule]);

  const comboTier = getComboTier(comboMeter);
  // +5% Attack Power per consecutive correct answer, capped at +50%
  const streakBonusPct = Math.min(50, combo * 5);
  const effectiveAtk = Math.round(stats.atk * (1 + streakBonusPct / 100));

  const triggerCutIn = useCallback(
    (title: string, subtitle: string, accent: CutInBannerData['accent']) => {
      const id = calloutIdRef.current++;
      setCutIn({ id, title, subtitle, accent });
      schedule(() => {
        setCutIn((prev) => (prev?.id === id ? null : prev));
      }, 720);
    },
    [schedule]
  );

  const triggerArenaShake = useCallback(() => {
    setArenaShake(true);
    schedule(() => setArenaShake(false), 290);
  }, [schedule]);

  const speakEnemy = useCallback(
    (trigger: DialogueTrigger, nextCombo: number, nextEnemyHp: number) => {
      const nextHpPct = Math.round((nextEnemyHp / activeEnemy.maxHp) * 100);
      setEnemySpeech((prev) => {
        const picked = pickEnemyDialogue({
          districtId: district.id,
          region: district.region,
          isBoss: enemy.isBoss,
          trigger,
          combo: nextCombo,
          enemyHpPct: nextHpPct,
          lastLine: prev.text,
        });
        return { id: prev.id + 1, ...picked };
      });
    },
    [activeEnemy.maxHp, district.id, district.region, enemy.isBoss]
  );

  const startCombatAction = useCallback(
    (action: CombatActionType) => {
      if (action === 'power' && player.focus < 1) {
        soundFx.playMiss();
        return;
      }
      if (action === 'finisher' && comboMeter < 100) {
        soundFx.playMiss();
        return;
      }
      soundFx.playSelect();
      setActiveAction(action);
      const difficulty =
        action === 'power' || action === 'finisher' || enemy.isBoss ? 'challenge' : 'standard';
      const allStrands: StrandId[] = ['B', 'C', 'D', 'E', 'F'];
      const chosenStrand: StrandId = district.mixedStrands
        ? allStrands[Math.floor(Math.random() * allStrands.length)]
        : district.strand;
      const q = generateMathQuestion(chosenStrand, difficulty);
      questionStartRef.current = Date.now();
      setQuestion(q);
      setTypedInput('');
      setHintTier(0);
      setMissedAnswerGiven('');
      setLastSolvedCorrect(null);
      setPhase('SOLVING_MATH');
    },
    [comboMeter, district.mixedStrands, district.strand, enemy.isBoss, player.focus]
  );

  const handleRevealHint = useCallback(() => {
    if (phase !== 'SOLVING_MATH' || hintTier >= 2) return;
    soundFx.playHint();
    if (hintTier === 0 && freeHintsLeft > 0) {
      setFreeHintsLeft((n) => Math.max(0, n - 1));
    }
    setHintTier((prev) => (prev === 0 ? 1 : 2));
  }, [phase, hintTier, freeHintsLeft]);

  const executeEnemyTurn = useCallback(
    (guardActive: boolean, incomingPlayerHp: number, incomingFocus: number, afterMissCoaching: boolean) => {
      const intent = currentIntent;
      setEnemyAnim('lunge');
      schedule(() => setEnemyAnim(''), 300);

      const rawDmg = Math.max(4, intent.damage - Math.floor(stats.def * 0.65));
      const finalDmg = guardActive ? Math.max(2, Math.round(rawDmg * 0.4)) : rawDmg;

      if (guardActive) {
        soundFx.playShield();
        triggerVfx('hero', 'guard');
        pushCallout('hero', `BLOCKED -${finalDmg}`, 'shield');
      } else {
        soundFx.playEnemyHit();
        setHeroAnim('hit');
        triggerVfx('hero', 'enemy_hit');
        if (intent.effect === 'heavy') {
          triggerArenaShake();
        }
        schedule(() => setHeroAnim(''), 320);
        pushCallout('hero', `-${finalDmg} HP`, 'damage');
      }

      const nextHp = Math.max(0, incomingPlayerHp - finalDmg);
      const focusDelta = intent.effect === 'drain_focus' && !guardActive ? -1 : 0;
      const nextFocus = Math.max(0, incomingFocus + focusDelta);

      if (intent.effect === 'shield') {
        setEnemyShielded(true);
      }

      onUpdatePlayer((prev) => ({
        ...prev,
        hp: nextHp,
        focus: nextFocus,
      }));

      setNarrative(
        guardActive
          ? `${enemy.name} used ${intent.name}, but your Guard reduced it to ${finalDmg} DMG!`
          : `${enemy.name} used ${intent.name} for ${finalDmg} DMG!${
              focusDelta < 0 ? ' (-1 Focus)' : ''
            }`
      );
      if (
        !afterMissCoaching &&
        combo < 3 &&
        comboMeter < 100 &&
        Math.round((enemyHp / activeEnemy.maxHp) * 100) > 35
      ) {
        speakEnemy('enemy_attack', combo, enemyHp);
      }

      setIntentIdx((idx) => idx + 1);

      schedule(() => {
        if (nextHp <= 0) {
          soundFx.playMiss();
          setPhase('BATTLE_LOST');
        } else if (afterMissCoaching) {
          setPhase('MISS_COACHING');
        } else {
          setPhase('SELECT_ACTION');
        }
      }, 620);
    },
    [
      currentIntent,
      enemy.name,
      onUpdatePlayer,
      pushCallout,
      schedule,
      stats.def,
      triggerArenaShake,
      triggerVfx,
      speakEnemy,
      combo,
      comboMeter,
      enemyHp,
      activeEnemy.maxHp,
    ]
  );

  const handleSubmitAnswer = useCallback(
    (answerValue: string) => {
      if (phase !== 'SOLVING_MATH' || !question) return;
      if (!answerValue.trim()) return;

      const isCorrect = checkAnswer(question, answerValue);
      const elapsedSec = Math.max(
        0.5,
        Math.min(180, Number(((Date.now() - questionStartRef.current) / 1000).toFixed(1)))
      );
      const attemptTimestamp = Date.now();
      setLastSolvedCorrect(isCorrect);
      setPhase('ANIMATING');

      const nextCombo = isCorrect ? combo + 1 : 0;
      setCombo(nextCombo);

      // Record Strand B–F curriculum analytics, timing, & achievement streaks immediately
      onUpdatePlayer((prev) => {
        const strandEntry = prev.strandStats[question.strand];
        const nextStreak = isCorrect ? strandEntry.currentStreak + 1 : 0;
        const nextGlobalStreak = isCorrect ? (prev.globalStreak ?? 0) + 1 : 0;
        const nextBestGlobal = Math.max(prev.bestGlobalStreak ?? 0, nextGlobalStreak);
        const nextFocusAfterCost =
          activeAction === 'power' ? Math.max(0, prev.focus - 1) : prev.focus;
        const prevHistory = Array.isArray(prev.attemptHistory) ? prev.attemptHistory : [];
        const nextEntry = {
          id: (prevHistory[prevHistory.length - 1]?.id ?? 0) + 1,
          timestamp: attemptTimestamp,
          strand: question.strand,
          topic: question.topic,
          correct: isCorrect,
          durationSec: elapsedSec,
          usedHint: hintTier > 0,
        };
        const nextHistory = [...prevHistory, nextEntry].slice(-120);

        return {
          ...prev,
          focus: isCorrect && activeAction !== 'power'
            ? Math.min(stats.maxFocus, nextFocusAfterCost + (nextCombo % 2 === 0 ? 1 : 0))
            : nextFocusAfterCost,
          totalAttempted: prev.totalAttempted + 1,
          totalSolved: prev.totalSolved + (isCorrect ? 1 : 0),
          highestCombo: Math.max(prev.highestCombo, nextCombo, nextBestGlobal),
          globalStreak: nextGlobalStreak,
          bestGlobalStreak: nextBestGlobal,
          finishersUsed:
            isCorrect && activeAction === 'finisher'
              ? (prev.finishersUsed ?? 0) + 1
              : (prev.finishersUsed ?? 0),
          attemptHistory: nextHistory,
          strandStats: {
            ...prev.strandStats,
            [question.strand]: {
              attempted: strandEntry.attempted + 1,
              correct: strandEntry.correct + (isCorrect ? 1 : 0),
              currentStreak: nextStreak,
              bestStreak: Math.max(strandEntry.bestStreak, nextStreak),
              totalDurationSec: Number(
                ((strandEntry.totalDurationSec ?? 0) + elapsedSec).toFixed(1)
              ),
            },
          },
        };
      });

      const playerFocusAfterSpend =
        activeAction === 'power'
          ? Math.max(0, player.focus - 1)
          : isCorrect && nextCombo % 2 === 0
            ? Math.min(stats.maxFocus, player.focus + 1)
            : player.focus;

      if (isCorrect) {
        const isFinisher = activeAction === 'finisher';
        const prevMeter = comboMeter;

        // +5% Attack Power per consecutive correct answer up to a maximum of +50%
        const nextStreakBonusPct = Math.min(50, nextCombo * 5);
        const streakAtkMult = 1 + nextStreakBonusPct / 100;
        const hitPerfectStreakCap = nextStreakBonusPct >= 50 && !perfectCapRewarded;

        // Calculate Combo Meter gain (or consume on Finisher)
        let nextMeter = prevMeter;
        if (isFinisher) {
          nextMeter = 0;
        } else {
          const baseGain = activeAction === 'power' ? 40 : 25;
          const cleanSolveBonus = hintTier === 0 ? 10 : 0;
          const sprinterBonus = player.archetypeId === 'sprinter' ? 10 : 0;
          nextMeter = Math.min(100, prevMeter + baseGain + cleanSolveBonus + sprinterBonus);
        }
        setComboMeter(nextMeter);

        if (hitPerfectStreakCap) {
          setPerfectCapRewarded(true);
          schedule(() => soundFx.playLevelUp(), 220);
          onUpdatePlayer((prev) => ({
            ...prev,
            hp: Math.min(stats.maxHp, prev.hp + 15),
            focus: Math.min(stats.maxFocus, prev.focus + 1),
          }));
          pushCallout('hero', 'PERFECT STREAK +50%! +15 HP', 'heal');
        } else if (!isFinisher && prevMeter < 100 && nextMeter >= 100) {
          schedule(() => soundFx.playMeterFull(), 260);
        }

        // Compute comic RPG damage with +5%/streak ATK scaling (max +50%), Combo Meter & Finisher
        const activeTier = getComboTier(isFinisher ? 100 : nextMeter);
        const actionMult = isFinisher
          ? hintTier === 0
            ? 2.85
            : 2.5
          : activeAction === 'power'
            ? 1.75
            : activeAction === 'guard'
              ? 0.72
              : 1.0;

        const meterDamageMult = isFinisher ? 1.0 + stats.critBonus : activeTier.multiplier;
        const isCrit = !isFinisher && nextCombo >= 2 && hintTier < 2;
        const critExtra = isCrit ? 1.0 + stats.critBonus : 1.0;
        const hintFactor = hintTier === 2 ? 0.85 : 1.0;
        // Finisher pierces enemy shields cleanly!
        const shieldMult = !isFinisher && enemyShielded ? 0.7 : 1.0;

        const boostedAtk = stats.atk * streakAtkMult;
        const dmg = Math.max(
          8,
          Math.round(boostedAtk * actionMult * meterDamageMult * critExtra * hintFactor * shieldMult)
        );

        const solveFxKind: SolveFxKind = isFinisher
          ? 'finisher'
          : activeAction === 'power'
            ? 'power'
            : isCrit
              ? 'crit'
              : 'correct';
        const solveFxId = calloutIdRef.current++;
        setSolveFx({ id: solveFxId, kind: solveFxKind });
        schedule(() => {
          setSolveFx((prev) => (prev?.id === solveFxId ? null : prev));
        }, 720);

        setHeroAnim('lunge');
        setEnemyAnim('hit');
        setEnemyShielded(false);

        if (isFinisher) {
          soundFx.playFinisher();
          triggerVfx('enemy', 'finisher');
          triggerArenaShake();
          triggerCutIn('416 FINISHER!', `${district.name} Final Blow · -${dmg} DMG`, 'red');
          pushCallout('enemy', `416 FINISHER! -${dmg}`, 'finisher');
        } else if (activeAction === 'power') {
          soundFx.playCrit();
          triggerVfx('enemy', 'power');
          triggerArenaShake();
          triggerCutIn('POWER SURGE!', `+${nextStreakBonusPct}% ATK Streak · -${dmg} DMG`, 'gold');
          pushCallout('enemy', `POWER +${nextStreakBonusPct}% · -${dmg}`, 'crit');
        } else if (activeAction === 'guard') {
          soundFx.playShield();
          triggerVfx('hero', 'guard');
          triggerVfx('enemy', 'strike');
          pushCallout('enemy', `COUNTER -${dmg}`, 'shield');
        } else if (isCrit) {
          soundFx.playCrit();
          triggerVfx('enemy', 'strike');
          pushCallout('enemy', `CRIT +${nextStreakBonusPct}% · -${dmg}`, 'crit');
        } else {
          soundFx.playHit();
          triggerVfx('enemy', 'strike');
          pushCallout('enemy', `SOLVED +${nextStreakBonusPct}% · -${dmg}`, 'damage');
        }

        schedule(() => {
          setHeroAnim('');
          setEnemyAnim('');
        }, 320);

        const nextEnemyHp = Math.max(0, enemyHp - dmg);
        setEnemyHp(nextEnemyHp);

        if (nextEnemyHp <= 0) {
          // Battle Won! Check Perfect Streak Reward (zero missed questions in battle)
          const isPerfectStreak = !hadMissInBattle;
          const baseXp = activeEnemy.xpReward;
          const baseLoonies = Math.round(activeEnemy.loonieReward * (1 + stats.loonieBonus));
          const perfectBonusXp = isPerfectStreak ? Math.round(baseXp * 0.25) : 0;
          const perfectBonusLoonies = isPerfectStreak ? Math.round(baseLoonies * 0.25) : 0;
          const totalXpGain = baseXp + perfectBonusXp;
          const totalLoonieGain = baseLoonies + perfectBonusLoonies;

          setNarrative(
            isFinisher
              ? `Final Blow! Your 416 Finisher knocked out ${enemy.name} for ${dmg} DMG!`
              : isPerfectStreak
                ? `Perfect Streak victory! ${enemy.defeatLine}`
                : enemy.defeatLine
          );

          schedule(() => {
            onUpdatePlayer((prev) => {
              const res = applyXpAndRewards(
                prev,
                totalXpGain,
                totalLoonieGain,
                enemy.id,
                district.id,
                enemy.isBoss
              );
              setVictoryInfo({
                xpGain: totalXpGain,
                loonieGain: totalLoonieGain,
                leveledUp: res.leveledUp,
                newLevel: res.newLevel,
                districtJustCleared: res.districtJustCleared,
                perfectStreak: isPerfectStreak,
                perfectBonusXp,
                perfectBonusLoonies,
              });
              if (res.leveledUp || isPerfectStreak) {
                soundFx.playLevelUp();
              } else {
                soundFx.playVictory();
              }
              return {
                ...res.nextPlayer,
                perfectVictories:
                  (res.nextPlayer.perfectVictories ?? 0) + (isPerfectStreak ? 1 : 0),
              };
            });
            setPhase('BATTLE_WON');
          }, 560);
          return;
        }

        const meterFullNotice =
          !isFinisher && prevMeter < 100 && nextMeter >= 100
            ? ' Combo Meter FULL — 416 Finisher unlocked!'
            : '';
        const streakNotice = hitPerfectStreakCap
          ? ' MAX +50% Perfect Streak reached (+15 HP, +1 Focus)!'
          : ` (+${nextStreakBonusPct}% ATK streak)`;

        setNarrative(
          isFinisher
            ? `Unleashed 416 Finisher for ${dmg} massive DMG!${streakNotice}`
            : activeAction === 'guard'
              ? `Guard braced! Counter-solved for ${dmg} DMG${streakNotice}.${meterFullNotice}`
              : `Dealt ${dmg} DMG to ${enemy.name}${streakNotice}!${meterFullNotice}`
        );

        const nextEnemyHpPct = Math.round((nextEnemyHp / activeEnemy.maxHp) * 100);
        if (!isFinisher && prevMeter < 100 && nextMeter >= 100) {
          speakEnemy('finisher_ready', nextCombo, nextEnemyHp);
        } else if (nextEnemyHpPct <= 35) {
          speakEnemy('enemy_low_hp', nextCombo, nextEnemyHp);
        } else if (nextCombo >= 3 || activeAction === 'power' || isFinisher) {
          speakEnemy('player_streak', nextCombo, nextEnemyHp);
        } else {
          speakEnemy('player_hit', nextCombo, nextEnemyHp);
        }

        schedule(() => {
          executeEnemyTurn(
            activeAction === 'guard',
            hitPerfectStreakCap ? Math.min(stats.maxHp, player.hp + 15) : player.hp,
            hitPerfectStreakCap
              ? Math.min(stats.maxFocus, playerFocusAfterSpend + 1)
              : playerFocusAfterSpend,
            false
          );
        }, 640);
      } else {
        // Missed answer -> reset streak ATK bonus, drop Combo Meter by 40% & show worked coaching
        setHadMissInBattle(true);
        setComboMeter((prev) => Math.max(0, prev - 40));
        setMissedAnswerGiven(answerValue);
        soundFx.playMiss();
        pushCallout('enemy', 'MISSED!', 'miss');
        speakEnemy('player_miss', 0, enemyHp);
        setNarrative(`Streak reset & Combo Meter dropped! Review the worked solution below.`);

        schedule(() => {
          executeEnemyTurn(false, player.hp, playerFocusAfterSpend, true);
        }, 560);
      }
    },
    [
      phase,
      question,
      combo,
      comboMeter,
      hadMissInBattle,
      perfectCapRewarded,
      onUpdatePlayer,
      activeAction,
      stats.maxHp,
      stats.maxFocus,
      stats.atk,
      stats.critBonus,
      stats.loonieBonus,
      player.archetypeId,
      player.focus,
      player.hp,
      hintTier,
      enemyShielded,
      enemyHp,
      enemy.defeatLine,
      activeEnemy.loonieReward,
      activeEnemy.xpReward,
      enemy.id,
      enemy.isBoss,
      enemy.name,
      district.id,
      district.name,
      pushCallout,
      triggerArenaShake,
      triggerCutIn,
      triggerVfx,
      speakEnemy,
      activeEnemy.maxHp,
      schedule,
      executeEnemyTurn,
    ]
  );

  // Keyboard shortcuts during SOLVING_MATH & MISS_COACHING
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'SOLVING_MATH' && question) {
        if (
          question.inputMode === 'mcq' &&
          question.choices &&
          ['1', '2', '3', '4'].includes(e.key)
        ) {
          const idx = Number(e.key) - 1;
          if (question.choices[idx]) {
            e.preventDefault();
            handleSubmitAnswer(question.choices[idx]);
          }
          return;
        }
        if ((e.key === 'h' || e.key === 'H') && document.activeElement !== inputRef.current) {
          e.preventDefault();
          handleRevealHint();
        }
      } else if (phase === 'MISS_COACHING' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        setPhase('SELECT_ACTION');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, question, handleSubmitAnswer, handleRevealHint]);

  const handleUseItem = (itemId: string) => {
    const item = SHOP_ITEMS.find((i) => i.id === itemId);
    const qty = player.inventory[itemId] ?? 0;
    if (!item || qty <= 0) return;

    soundFx.playHeal();
    const hpGain = item.hpRestore ?? 0;
    const focusGain = item.focusRestore ?? 0;

    onUpdatePlayer((prev) => ({
      ...prev,
      hp: Math.min(stats.maxHp, prev.hp + hpGain),
      focus: Math.min(stats.maxFocus, prev.focus + focusGain),
      inventory: {
        ...prev.inventory,
        [itemId]: Math.max(0, (prev.inventory[itemId] ?? 1) - 1),
      },
    }));

    pushCallout(
      'hero',
      hpGain > 0 && focusGain > 0
        ? `+${hpGain} HP · +${focusGain} Focus`
        : `+${hpGain} HP`,
      'heal'
    );
    setNarrative(`Used ${item.name}! Ready to strike.`);
    setPhase('SELECT_ACTION');
  };

  const handleRetryBattle = () => {
    soundFx.playSelect();
    onUpdatePlayer((prev) => ({
      ...prev,
      hp: stats.maxHp,
      focus: stats.maxFocus,
    }));
    setEnemyHp(activeEnemy.maxHp);
    setEnemyShielded(false);
    setCombo(0);
    setComboMeter(0);
    setHadMissInBattle(false);
    setPerfectCapRewarded(false);
    setHeroVfx(null);
    setEnemyVfx(null);
    setSolveFx(null);
    setCutIn(null);
    setArenaShake(false);
    setIntentIdx(0);
    setFreeHintsLeft(stats.freeHintPerBattle);
    setNarrative(enemy.taunt);
    speakEnemy('intro', 0, activeEnemy.maxHp);
    setPhase('SELECT_ACTION');
  };

  const heroHpPct = Math.max(0, Math.min(100, Math.round((player.hp / stats.maxHp) * 100)));
  const enemyHpPct = Math.max(0, Math.min(100, Math.round((enemyHp / activeEnemy.maxHp) * 100)));
  const consumables = SHOP_ITEMS.filter((i) => i.category === 'consumable');

  const stageImage = getDistrictBackground(district.id, district.battleStage);

  useEffect(() => {
    setBgFailed(false);
  }, [stageImage]);

  return (
    <div
      className={`relative w-screen h-[100dvh] bg-[#141B2D] text-[#FAF7F0] flex flex-col overflow-hidden select-none ${
        arenaShake ? 'anim-arena-shake' : ''
      }`}
    >
      {/* Full-bleed regional comic GTA battle stage backdrop */}
      {!bgFailed ? (
        <img
          src={stageImage}
          alt={`${district.name} twilight comic-book battleground`}
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center opacity-80"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-[#141B2D] to-[#1E293B] halftone-dark" />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-[#141B2D]/68 via-[#141B2D]/22 to-[#141B2D]/92 pointer-events-none" />
      {solveFx && solveFx.kind !== 'correct' && (
        <CriticalHitFlashOverlay key={solveFx.id} variant={solveFx.kind} />
      )}
      {cutIn && <CinematicCutIn key={cutIn.id} data={cutIn} />}

      {/* Top Low-Occlusion Perimeter HUD + Comic Combo Meter */}
      <header className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 pt-3 pb-2 shrink-0">
        <div className="bg-[#FAF7F0] text-[#111827] comic-panel-sm rounded-lg px-3.5 py-1.5 flex items-center gap-2.5 text-xs sm:text-sm font-bold">
          <span>{district.name}</span>
          <span className="text-[#94A3B8]" aria-hidden="true">
            ·
          </span>
          <span style={{ color: STRAND_META[district.strand].color }}>
            {district.mixedStrands
              ? 'All Strands B–F'
              : `${STRAND_META[district.strand].code}: ${STRAND_META[district.strand].name}`}
          </span>
        </div>

        {/* Interactive Combo Meter Gauge */}
        <div
          className={`text-[#111827] comic-panel-sm rounded-lg px-3.5 py-1.5 flex items-center gap-3 min-w-[235px] sm:min-w-[290px] ${
            comboTier.isMax ? 'bg-[#F2B705] anim-finisher-ready' : 'bg-[#FAF7F0]'
          } ${solveFx ? 'anim-combo-pop' : ''}`}
          role="status"
          aria-label={`Combo Meter ${comboMeter} percent, ${comboTier.multiplier}x damage multiplier`}
        >
          <div className="flex items-center gap-1.5 shrink-0">
            <Flame
              className={`w-4 h-4 ${
                comboTier.isMax
                  ? 'text-[#DA291C] fill-[#DA291C]'
                  : comboMeter >= 50
                    ? 'text-[#EA580C]'
                    : 'text-[#475569]'
              }`}
            />
            <span className="font-display font-extrabold text-xs tracking-wide whitespace-nowrap">
              COMBO
            </span>
          </div>

          <div className="flex-1 flex flex-col gap-0.5 min-w-[115px]">
            <div className="flex items-center justify-between text-[11px] font-bold font-mono-num leading-none gap-2">
              <span>
                {comboTier.multiplier.toFixed(2).replace(/0$/, '')}× · +{streakBonusPct}% ATK
              </span>
              <span>{comboMeter}%</span>
            </div>
            <div className="relative h-2.5 w-full bg-[#E2E8F0] rounded-sm border border-[#111827] overflow-hidden">
              <div
                className="h-full transition-all duration-200"
                style={{
                  width: `${comboMeter}%`,
                  backgroundColor: comboTier.barColor,
                }}
              />
              {/* Quarter-meter comic notches at 25%, 50%, 75% */}
              <div className="absolute inset-0 flex pointer-events-none">
                <div className="w-1/4 border-r border-[#111827]/35" />
                <div className="w-1/4 border-r border-[#111827]/35" />
                <div className="w-1/4 border-r border-[#111827]/35" />
                <div className="w-1/4" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="comic-btn bg-[#FAF7F0] text-[#111827] p-2 rounded-lg cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenPause}
            aria-label="Pause battle"
            className="comic-btn bg-[#FAF7F0] text-[#111827] p-2 rounded-lg cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Active Combat Arena Stage (Hero Left vs. Enemy Right) */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-8 lg:px-14 min-h-0">
        <div className="w-full max-w-5xl grid grid-cols-2 gap-4 sm:gap-10 items-center">
          {/* HERO SIDE */}
          <div className="relative flex flex-col items-center">
            {/* Floating Callouts over Hero */}
            {callouts
              .filter((c) => c.target === 'hero')
              .map((c) => (
                <div
                  key={c.id}
                  className={`anim-pop-burst pointer-events-none absolute -top-6 z-30 comic-panel-sm px-3 py-1 rounded-md font-display font-extrabold text-sm sm:text-base whitespace-nowrap ${
                    c.tone === 'heal'
                      ? 'bg-[#15803D] text-white'
                      : c.tone === 'shield'
                        ? 'bg-[#0E7490] text-white'
                        : 'bg-[#DA291C] text-white'
                  }`}
                >
                  {c.text}
                </div>
              ))}

            {/* Hero Comic Portrait Frame */}
            <div className="relative">
              <div
                className={`w-36 h-36 sm:w-48 sm:h-48 lg:w-56 lg:h-56 rounded-2xl overflow-hidden comic-panel-lg bg-[#FAF7F0] ${
                  heroAnim === 'lunge'
                    ? 'anim-lunge-right'
                    : heroAnim === 'hit'
                      ? 'anim-hit-shake'
                      : 'anim-bob'
                }`}
              >
                <HeroPortrait className="w-full h-full" />
              </div>
              {solveFx && <CorrectAnswerSparkle key={solveFx.id} variant={solveFx.kind} />}
              {heroVfx && <AttackEffectOverlay key={heroVfx.id} effect={heroVfx.type} />}
            </div>

            {/* Hero Vitals Plate */}
            <div className="mt-3 w-full max-w-[260px] bg-[#FAF7F0] text-[#111827] comic-panel-sm rounded-xl p-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="font-display text-sm">{player.name}</span>
                <span className="font-mono-num text-[#475569]">Lv.{player.level}</span>
              </div>

              {/* HP Bar */}
              <div className="mt-2">
                <div className="flex items-center justify-between text-[11px] font-bold font-mono-num">
                  <span className="flex items-center gap-1 text-[#15803D]">
                    <Heart className="w-3.5 h-3.5 fill-[#15803D]" /> HP
                  </span>
                  <span>
                    {player.hp}/{stats.maxHp}
                  </span>
                </div>
                <div className="mt-1 h-2.5 w-full bg-[#E2E8F0] rounded-sm border border-[#111827] overflow-hidden">
                  <div
                    className="h-full bg-[#15803D] transition-all duration-200"
                    style={{ width: `${heroHpPct}%` }}
                  />
                </div>
              </div>

              {/* Focus Pips */}
              <div className="mt-2 flex items-center justify-between text-[11px] font-bold font-mono-num">
                <span className="flex items-center gap-1 text-[#0E7490]">
                  <Sparkles className="w-3.5 h-3.5" /> Focus
                </span>
                <div className="flex items-center gap-1">
                  {Array.from({ length: stats.maxFocus }).map((_, idx) => (
                    <span
                      key={idx}
                      className={`w-3.5 h-2.5 rounded-[2px] border border-[#111827] ${
                        idx < player.focus ? 'bg-[#0E7490]' : 'bg-[#E2E8F0]'
                      }`}
                    />
                  ))}
                  <span className="ml-1">
                    {player.focus}/{stats.maxFocus}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* ENEMY SIDE */}
          <div className="relative flex flex-col items-center">
            {/* Floating Callouts over Enemy */}
            {callouts
              .filter((c) => c.target === 'enemy')
              .map((c) => (
                <div
                  key={c.id}
                  className={`anim-pop-burst pointer-events-none absolute -top-6 z-30 comic-panel-sm px-3.5 py-1 rounded-md font-display font-extrabold text-sm sm:text-lg whitespace-nowrap ${
                    c.tone === 'finisher'
                      ? 'bg-[#F2B705] text-[#DA291C] text-base sm:text-xl'
                      : c.tone === 'crit'
                        ? 'bg-[#F2B705] text-[#111827]'
                        : c.tone === 'miss'
                          ? 'bg-[#475569] text-white'
                          : 'bg-[#DA291C] text-white'
                  }`}
                >
                  {c.text}
                </div>
              ))}

            {/* Dynamic Toronto Comic Speech Bubble */}
            <div
              key={enemySpeech.id}
              className={`relative mb-2.5 max-w-[270px] sm:max-w-[300px] px-3 py-1.5 rounded-xl border-2 border-[#111827] shadow-[2px_2px_0_#111827] text-[11px] sm:text-xs font-bold leading-snug text-center ${
                enemySpeech.mood === 'nervous'
                  ? 'bg-[#FEF2F2] text-[#991B1B]'
                  : enemySpeech.mood === 'hyped'
                    ? 'bg-[#FEF9C3] text-[#111827]'
                    : enemySpeech.mood === 'playful'
                      ? 'bg-[#ECFEFF] text-[#111827]'
                      : 'bg-[#FAF7F0] text-[#111827]'
              }`}
              aria-live="polite"
            >
              <span className="line-clamp-2">&ldquo;{enemySpeech.text}&rdquo;</span>
              <span
                aria-hidden="true"
                className={`absolute left-1/2 -bottom-[6px] -translate-x-1/2 w-2.5 h-2.5 rotate-45 border-r-2 border-b-2 border-[#111827] ${
                  enemySpeech.mood === 'nervous'
                    ? 'bg-[#FEF2F2]'
                    : enemySpeech.mood === 'hyped'
                      ? 'bg-[#FEF9C3]'
                      : enemySpeech.mood === 'playful'
                        ? 'bg-[#ECFEFF]'
                        : 'bg-[#FAF7F0]'
                }`}
              />
            </div>

            {/* Visible Enemy Telegraph Banner */}
            <div
              className={`mb-2 px-3 py-1 rounded-md border-2 border-[#111827] shadow-[2px_2px_0_#111827] text-xs font-bold flex items-center gap-1.5 ${
                currentIntent.effect === 'heavy'
                  ? 'bg-[#DA291C] text-white'
                  : 'bg-[#F2B705] text-[#111827]'
              }`}
              title={currentIntent.description}
            >
              <Zap className="w-3.5 h-3.5 shrink-0" />
              <span className="whitespace-nowrap">
                Next: {currentIntent.name} · {currentIntent.damage} DMG
              </span>
            </div>

            {/* Enemy Comic Portrait Frame */}
            <div className="relative">
              {solveFx && solveFx.kind !== 'correct' && (
                <CriticalImpactRing key={`ring-${solveFx.id}`} variant={solveFx.kind} />
              )}
              <div
                className={`relative w-36 h-36 sm:w-48 sm:h-48 lg:w-56 lg:h-56 rounded-2xl overflow-hidden comic-panel-lg bg-[#1E293B] ${
                  enemyAnim === 'lunge'
                    ? 'anim-lunge-left'
                    : enemyAnim === 'hit'
                      ? 'anim-hit-shake'
                      : ''
                }`}
              >
                <EnemyPortrait enemy={enemy} className="w-full h-full" />
                {solveFx && solveFx.kind !== 'correct' && (
                  <div
                    key={`flash-${solveFx.id}`}
                    aria-hidden="true"
                    className={`anim-enemy-flash pointer-events-none absolute inset-0 ${
                      solveFx.kind === 'finisher' ? 'bg-[#FEF08A]' : 'bg-white'
                    }`}
                  />
                )}
              </div>
              {enemyVfx && <AttackEffectOverlay key={enemyVfx.id} effect={enemyVfx.type} />}
            </div>

            {/* Enemy Vitals Plate */}
            <div className="mt-3 w-full max-w-[260px] bg-[#FAF7F0] text-[#111827] comic-panel-sm rounded-xl p-3">
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className="font-display text-sm truncate">{enemy.name}</span>
                {enemy.isBoss && (
                  <span className="text-[11px] font-extrabold text-[#DA291C] shrink-0">BOSS</span>
                )}
              </div>
              <div className="text-[11px] text-[#475569] font-medium mt-0.5 flex items-center justify-between gap-1">
                <span className="truncate">{enemy.role}</span>
                {enemyShielded ? (
                  <span className="font-bold text-[#0E7490] shrink-0">BRACED</span>
                ) : scaling.hpBonusPct > 0 ? (
                  <span
                    className="font-mono-num font-bold text-[#B45309] shrink-0"
                    title={`Scaled for ${district.name} (${scaling.clearedDistrictsUsed} cleared districts)`}
                  >
                    +{scaling.hpBonusPct}% HP · +{scaling.dmgBonusPct}% DMG
                  </span>
                ) : null}
              </div>

              <div className="mt-2">
                <div className="flex items-center justify-between text-[11px] font-bold font-mono-num">
                  <span className="text-[#DA291C]">HP</span>
                  <span>
                    {enemyHp}/{activeEnemy.maxHp}
                  </span>
                </div>
                <div className="mt-1 h-2.5 w-full bg-[#E2E8F0] rounded-sm border border-[#111827] overflow-hidden">
                  <div
                    className="h-full bg-[#DA291C] transition-all duration-200"
                    style={{ width: `${enemyHpPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Interactive Comic Console */}
      <div className="relative z-20 px-4 sm:px-6 pb-4 pt-2 shrink-0 flex justify-center">
        <div
          className={`relative overflow-hidden w-full max-w-4xl bg-[#FAF7F0] text-[#111827] comic-panel-lg rounded-2xl p-4 sm:p-5 ${
            solveFx ? 'anim-solve-pop' : ''
          }`}
        >
          {solveFx && (
            <div
              key={`shimmer-${solveFx.id}`}
              aria-hidden="true"
              className="anim-solve-shimmer pointer-events-none absolute inset-y-0 left-0 w-2/5 z-30"
              style={{
                background:
                  solveFx.kind === 'correct'
                    ? 'linear-gradient(90deg, transparent, rgba(34, 197, 94, 0.34), rgba(242, 183, 5, 0.25), transparent)'
                    : 'linear-gradient(90deg, transparent, rgba(242, 183, 5, 0.45), rgba(255, 255, 255, 0.6), transparent)',
              }}
            />
          )}
          {/* SELECT_ACTION PHASE */}
          {(phase === 'SELECT_ACTION' || phase === 'ANIMATING') && (
            <div className="flex flex-col gap-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-semibold text-[#1E293B]">
                <span>{narrative}</span>
                <span className="text-xs font-mono-num text-[#475569]">
                  ATK {effectiveAtk}
                  {streakBonusPct > 0 ? ` (+${streakBonusPct}%)` : ''} · DEF {stats.def} ·{' '}
                  {hadMissInBattle ? 'Streak Broken' : 'Perfect Streak Active'}
                </span>
              </div>

              {/* 416 Finisher Special Banner when Combo Meter hits 100% */}
              {comboTier.isMax && (
                <button
                  type="button"
                  disabled={phase === 'ANIMATING'}
                  onClick={() => startCombatAction('finisher')}
                  className="comic-btn anim-finisher-ready w-full bg-[#111827] hover:bg-[#1E293B] text-[#FAF7F0] rounded-xl px-4 py-3 flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3 text-left">
                    <div className="w-9 h-9 rounded-lg bg-[#F2B705] text-[#111827] border-2 border-[#FAF7F0] flex items-center justify-center shrink-0">
                      <Zap className="w-5 h-5 fill-[#DA291C] text-[#DA291C]" />
                    </div>
                    <div>
                      <div className="font-display font-extrabold text-base text-[#F2B705] leading-tight">
                        416 Finisher — CN Tower Final Blow
                      </div>
                      <div className="text-xs text-[#FAF7F0]/85 font-medium">
                        Consumes 100% Combo Meter · Pierces shields · Up to 2.85× massive damage (0 Focus)
                      </div>
                    </div>
                  </div>
                  <span className="bg-[#DA291C] text-white font-display font-extrabold text-xs px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0">
                    Unleash
                  </span>
                </button>
              )}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
                <button
                  type="button"
                  disabled={phase === 'ANIMATING'}
                  onClick={() => startCombatAction('strike')}
                  className="comic-btn bg-[#DA291C] hover:bg-[#B91C1C] text-white rounded-xl p-3 text-left flex flex-col justify-between min-h-[76px] cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-base">Strike</span>
                    <Swords className="w-4 h-4" />
                  </div>
                  <span className="text-xs text-white/90 font-medium">
                    Standard math · +25–35% Combo
                  </span>
                </button>

                <button
                  type="button"
                  disabled={phase === 'ANIMATING' || player.focus < 1}
                  onClick={() => startCombatAction('power')}
                  className="comic-btn bg-[#F2B705] hover:bg-[#E0A800] text-[#111827] rounded-xl p-3 text-left flex flex-col justify-between min-h-[76px] cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-base">Power Move</span>
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <span className="text-xs text-[#111827]/80 font-semibold">
                    1 Focus · 1.75× · +40–50% Combo
                  </span>
                </button>

                <button
                  type="button"
                  disabled={phase === 'ANIMATING'}
                  onClick={() => startCombatAction('guard')}
                  className="comic-btn bg-[#0E7490] hover:bg-[#0B5E75] text-white rounded-xl p-3 text-left flex flex-col justify-between min-h-[76px] cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-base">Guard & Counter</span>
                    <Shield className="w-4 h-4" />
                  </div>
                  <span className="text-xs text-white/90 font-medium">
                    Block 60% DMG + counter
                  </span>
                </button>

                <button
                  type="button"
                  disabled={phase === 'ANIMATING'}
                  onClick={() => {
                    soundFx.playSelect();
                    setPhase('BACKPACK');
                  }}
                  className="comic-btn bg-white hover:bg-[#F8FAFC] text-[#111827] rounded-xl p-3 text-left flex flex-col justify-between min-h-[76px] cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-base">Backpack</span>
                    <Backpack className="w-4 h-4" />
                  </div>
                  <span className="text-xs text-[#475569] font-medium">
                    Use Toronto snacks (free)
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* BACKPACK PHASE */}
          {phase === 'BACKPACK' && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg">Backpack Snacks</h3>
                <button
                  type="button"
                  onClick={() => setPhase('SELECT_ACTION')}
                  className="comic-btn bg-white px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer"
                >
                  Back
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {consumables.map((item) => {
                  const qty = player.inventory[item.id] ?? 0;
                  return (
                    <div
                      key={item.id}
                      className="bg-white comic-panel-sm rounded-xl p-3 flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-display font-bold text-sm">
                          {item.name}{' '}
                          <span className="font-mono-num text-xs text-[#475569]">×{qty}</span>
                        </div>
                        <div className="text-xs text-[#15803D] font-semibold mt-0.5">
                          {item.effectLabel}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={qty <= 0}
                        onClick={() => handleUseItem(item.id)}
                        className="comic-btn bg-[#15803D] text-white px-3.5 py-2 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                      >
                        Use
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SOLVING_MATH PHASE */}
          {phase === 'SOLVING_MATH' && question && (
            <div className="flex flex-col gap-3.5">
              {/* Top Question Metadata & Hint Button */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-[#475569]">
                  <span style={{ color: STRAND_META[question.strand].color }}>
                    {STRAND_META[question.strand].code}
                  </span>{' '}
                  · {question.topic} ·{' '}
                  {activeAction === 'finisher'
                    ? '416 Finisher (Up to 2.85× Final Blow)'
                    : activeAction === 'power'
                      ? 'Power Move (1.75×)'
                      : activeAction === 'guard'
                        ? 'Guard & Counter'
                        : 'Strike'}{' '}
                  · {question.inputMode === 'typed' ? 'Type Answer' : 'Multiple Choice (1–4)'}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={hintTier >= 2}
                    onClick={handleRevealHint}
                    className="comic-btn bg-[#0E7490] text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>
                      {hintTier === 0
                        ? freeHintsLeft > 0
                          ? 'Free Hint (H)'
                          : 'Hint 1: Formula (H)'
                        : hintTier === 1
                          ? 'Hint 2: First Step (H)'
                          : 'All Hints Shown'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPhase('SELECT_ACTION')}
                    className="comic-btn bg-white text-[#111827] px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap"
                  >
                    Cancel
                  </button>
                </div>
              </div>

              {/* Prompt + Optional Geometry / Scatter SVG Diagram */}
              <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm sm:text-base font-bold text-[#111827] leading-snug">
                    {question.prompt}
                  </p>
                  {question.expression && (
                    <div className="mt-2 inline-block bg-white border-2 border-[#111827] rounded-lg px-3.5 py-2 font-mono-num text-base sm:text-lg font-bold text-[#111827]">
                      {question.expression}
                    </div>
                  )}
                </div>
                {question.diagram && <MathDiagramView diagram={question.diagram} />}
              </div>

              {/* Revealed 2-Tier Hints */}
              {hintTier >= 1 && (
                <div className="bg-[#ECFEFF] border-2 border-[#0E7490] rounded-lg p-3 text-xs sm:text-sm text-[#111827] flex flex-col gap-1.5">
                  <div>
                    <strong className="text-[#0E7490]">Hint 1 (Strategy):</strong> {question.hint1}
                  </div>
                  {hintTier >= 2 && (
                    <div className="pt-1 border-t border-[#0E7490]/25">
                      <strong className="text-[#0E7490]">Hint 2 (Setup):</strong> {question.hint2}
                    </div>
                  )}
                </div>
              )}

              {/* Answer Controls: Multiple Choice OR Typed Input */}
              {question.inputMode === 'mcq' && question.choices ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {question.choices.map((choice, idx) => (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => handleSubmitAnswer(choice)}
                      className="comic-btn bg-white hover:bg-[#F2B705] text-[#111827] rounded-xl px-4 py-3 text-left flex items-center gap-3 min-h-[48px] cursor-pointer"
                    >
                      <span className="w-6 h-6 rounded-md bg-[#111827] text-[#FAF7F0] font-mono-num text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span className="font-mono-num font-bold text-sm sm:text-base leading-snug">
                        {choice}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSubmitAnswer(typedInput);
                  }}
                  className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={typedInput}
                    onChange={(e) => setTypedInput(e.target.value)}
                    placeholder={
                      question.unitHint
                        ? `Type your answer (${question.unitHint})`
                        : 'Type your answer...'
                    }
                    className="flex-1 bg-white border-[2.5px] border-[#111827] rounded-xl px-4 py-3 font-mono-num font-bold text-base text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#F2B705]"
                  />
                  <button
                    type="submit"
                    disabled={!typedInput.trim()}
                    className="comic-btn bg-[#DA291C] hover:bg-[#B91C1C] text-white font-display font-bold text-base px-6 py-3 rounded-xl cursor-pointer whitespace-nowrap"
                  >
                    Submit Answer
                  </button>
                </form>
              )}
            </div>
          )}

          {/* MISS_COACHING PHASE: Concise Worked Solution before next turn */}
          {phase === 'MISS_COACHING' && question && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#DA291C] font-display font-extrabold text-base">
                  <XCircle className="w-5 h-5" />
                  <span>Worked Solution · {question.topic}</span>
                </div>
                <span className="text-xs font-mono-num text-[#475569]">
                  Your answer: {missedAnswerGiven} · Correct: {question.answerDisplay}
                </span>
              </div>

              <div className="bg-white border-2 border-[#111827] rounded-xl p-3.5 text-sm text-[#111827] leading-relaxed">
                <span className="font-bold text-[#15803D]">How to solve it: </span>
                {question.workedSolution}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setPhase('SELECT_ACTION')}
                  className="comic-btn bg-[#F2B705] text-[#111827] font-display font-bold text-sm px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  Next Turn (Enter)
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* VICTORY MODAL OVERLAY */}
      {phase === 'BATTLE_WON' && victoryInfo && (
        <div className="fixed inset-0 z-40 bg-[#111827]/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#FAF7F0] text-[#111827] comic-panel-lg rounded-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-[#15803D] text-white comic-panel-sm flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div>
                <div className="text-xs font-bold text-[#15803D] uppercase tracking-wider">
                  Encounter Cleared
                </div>
                <h2 className="font-display font-extrabold text-2xl">{enemy.name} Defeated!</h2>
              </div>
            </div>

            <p className="text-sm text-[#1E293B] italic">&ldquo;{enemy.defeatLine}&rdquo;</p>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white comic-panel-sm rounded-xl p-3">
                <div className="text-xs font-semibold text-[#475569]">Experience</div>
                <div className="font-mono-num font-bold text-xl text-[#0E7490] mt-0.5">
                  +{victoryInfo.xpGain} XP
                </div>
              </div>
              <div className="bg-white comic-panel-sm rounded-xl p-3">
                <div className="text-xs font-semibold text-[#475569]">Reward</div>
                <div className="font-mono-num font-bold text-xl text-[#B45309] mt-0.5 flex items-center gap-1">
                  <Coins className="w-5 h-5" /> +${victoryInfo.loonieGain}
                </div>
              </div>
            </div>

            {victoryInfo.perfectStreak && (
              <div className="bg-[#ECFEFF] border-2 border-[#0E7490] rounded-xl p-3.5 text-sm font-bold text-[#111827] flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs uppercase tracking-wider text-[#0E7490]">
                    Perfect Streak Reward
                  </div>
                  <div>Zero missed answers! +25% bonus loot earned.</div>
                </div>
                <span className="font-mono-num text-xs text-[#0E7490] whitespace-nowrap">
                  +{victoryInfo.perfectBonusXp} XP · +${victoryInfo.perfectBonusLoonies}
                </span>
              </div>
            )}

            {victoryInfo.leveledUp && (
              <div className="bg-[#F2B705] comic-panel-sm rounded-xl p-3.5 text-sm font-bold text-[#111827]">
                Level Up! You reached Level {victoryInfo.newLevel} — HP & Focus fully restored,
                Attack & Defense increased!
              </div>
            )}

            {victoryInfo.districtJustCleared && (
              <div className="bg-[#15803D] text-white comic-panel-sm rounded-xl p-3.5 flex items-center gap-2.5 text-sm font-bold">
                <Trophy className="w-5 h-5 shrink-0 text-[#F2B705]" />
                <span>Unlocked {district.badgeName}!</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => onExitToMap(true)}
              className="w-full comic-btn bg-[#DA291C] hover:bg-[#B91C1C] text-white font-display font-bold text-base py-3 rounded-xl cursor-pointer"
            >
              Return to Toronto Map
            </button>
          </div>
        </div>
      )}

      {/* DEFEAT MODAL OVERLAY */}
      {phase === 'BATTLE_LOST' && (
        <div className="fixed inset-0 z-40 bg-[#111827]/80 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#FAF7F0] text-[#111827] comic-panel-lg rounded-2xl p-6 flex flex-col gap-4">
            <h2 className="font-display font-extrabold text-2xl text-[#DA291C]">
              Knocked Out on {district.neighborhoodTag}!
            </h2>
            <p className="text-sm text-[#1E293B] leading-relaxed">
              Every great Grade 8 mathematician learns from tough rounds. Catch your breath—your
              XP, Loonies, and Badges are completely safe.
            </p>
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleRetryBattle}
                className="flex-1 comic-btn bg-[#DA291C] text-white font-display font-bold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry Battle (Full HP)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onUpdatePlayer((prev) => ({
                    ...prev,
                    hp: stats.maxHp,
                    focus: stats.maxFocus,
                  }));
                  onExitToMap(false);
                }}
                className="flex-1 comic-btn bg-white text-[#111827] font-display font-bold text-sm py-3 px-4 rounded-xl cursor-pointer"
              >
                Back to Map
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Suppress unused variable lint if lastSolvedCorrect is read for debugging/extension */}
      {lastSolvedCorrect === null && null}
    </div>
  );
};
