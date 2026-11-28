/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { BattleView } from './components/BattleView';
import {
  AchievementToast,
  ChampionScreen,
  MasteryJournalModal,
  MasteryJournalTab,
  PauseModal,
  SaveTransferModal,
  ShopModal,
} from './components/Overlays';
import { TitleScreen } from './components/TitleScreen';
import { WorldMapView } from './components/WorldMapView';
import { evaluateAchievements } from './game/achievements';
import { soundFx } from './game/audio';
import {
  clearSavedPlayer,
  computePlayerStats,
  createInitialPlayer,
  loadSavedPlayer,
  savePlayer,
} from './game/storage';
import {
  AchievementDef,
  ArchetypeId,
  DistrictDef,
  EnemyDef,
  GameScreen,
  PlayerState,
} from './game/types';
import { DISTRICTS, SHOP_ITEMS } from './game/worldData';

export default function App() {
  const [savedSnapshot, setSavedSnapshot] = useState<PlayerState | null>(() => loadSavedPlayer());
  const [player, setPlayer] = useState<PlayerState>(() => savedSnapshot ?? createInitialPlayer('sprinter'));
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [selectedDistrictId, setSelectedDistrictId] = useState<string>(DISTRICTS[0].id);

  const [activeBattle, setActiveBattle] = useState<{
    district: DistrictDef;
    enemy: EnemyDef;
  } | null>(null);

  const [shopOpen, setShopOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [journalTab, setJournalTab] = useState<MasteryJournalTab>('mastery');
  const [saveTransferOpen, setSaveTransferOpen] = useState(false);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [muted, setMuted] = useState<boolean>(() => soundFx.isMuted());
  const [toastQueue, setToastQueue] = useState<AchievementDef[]>([]);

  const updatePlayer = useCallback((updater: (prev: PlayerState) => PlayerState) => {
    setPlayer((prev) => {
      const updated = updater(prev);
      const { nextPlayer, newlyUnlocked } = evaluateAchievements(updated);
      savePlayer(nextPlayer);
      setSavedSnapshot(nextPlayer);
      if (newlyUnlocked.length > 0) {
        soundFx.playLevelUp();
        setToastQueue((queue) => [...queue, ...newlyUnlocked]);
      }
      return nextPlayer;
    });
  }, []);

  // Auto-advance achievement toast queue every 4.5 seconds
  const activeToast = toastQueue[0] ?? null;
  useEffect(() => {
    if (!activeToast) return;
    const timer = window.setTimeout(() => {
      setToastQueue((queue) => queue.slice(1));
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [activeToast]);

  // Global Esc shortcut for Pause / Closing modals
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (saveTransferOpen) {
        setSaveTransferOpen(false);
        return;
      }
      if (shopOpen) {
        setShopOpen(false);
        return;
      }
      if (journalOpen) {
        setJournalOpen(false);
        return;
      }
      if (screen === 'WORLD_MAP' || screen === 'BATTLE') {
        setPauseOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, shopOpen, journalOpen, saveTransferOpen]);

  const handleToggleMute = useCallback(() => {
    const nextMuted = soundFx.toggleMute();
    setMuted(nextMuted);
  }, []);

  const handleStartNew = useCallback((archetypeId: ArchetypeId) => {
    soundFx.playSelect();
    const fresh = createInitialPlayer(archetypeId);
    savePlayer(fresh);
    setPlayer(fresh);
    setSavedSnapshot(fresh);
    setSelectedDistrictId(DISTRICTS[0].id);
    setActiveBattle(null);
    setPauseOpen(false);
    setScreen('WORLD_MAP');
  }, []);

  const handleContinue = useCallback(() => {
    soundFx.playSelect();
    if (savedSnapshot) {
      setPlayer(savedSnapshot);
    }
    setPauseOpen(false);
    setScreen('WORLD_MAP');
  }, [savedSnapshot]);

  const handleStartEncounter = useCallback(
    (district: DistrictDef, enemy: EnemyDef) => {
      soundFx.playSelect();
      updatePlayer((prev) => {
        const current = prev.encounteredEnemies ?? [];
        if (current.includes(enemy.id)) return prev;
        return {
          ...prev,
          encounteredEnemies: [...current, enemy.id],
        };
      });
      setActiveBattle({ district, enemy });
      setScreen('BATTLE');
    },
    [updatePlayer]
  );

  const handleExitBattleToMap = useCallback(
    (checkChampion = false) => {
      setActiveBattle(null);
      if (
        checkChampion &&
        player.clearedDistricts.length >= DISTRICTS.length &&
        !player.championSeen
      ) {
        updatePlayer((prev) => ({ ...prev, championSeen: true }));
        setScreen('CHAMPION');
        return;
      }
      setScreen('WORLD_MAP');
    },
    [player.clearedDistricts.length, player.championSeen, updatePlayer]
  );

  const handleRestHeal = useCallback(() => {
    soundFx.playHeal();
    updatePlayer((prev) => {
      const derived = computePlayerStats(prev);
      return {
        ...prev,
        hp: derived.maxHp,
        focus: derived.maxFocus,
        maxHp: derived.maxHp,
        maxFocus: derived.maxFocus,
      };
    });
  }, [updatePlayer]);

  const handleBuyItem = useCallback(
    (itemId: string) => {
      const item = SHOP_ITEMS.find((i) => i.id === itemId);
      if (!item) return;

      updatePlayer((prev) => {
        if (prev.loonies < item.cost) return prev;
        if (item.category === 'gear' && prev.equippedGear.includes(item.id)) return prev;

        soundFx.playHeal();
        if (item.category === 'gear') {
          const nextWithGear: PlayerState = {
            ...prev,
            loonies: prev.loonies - item.cost,
            equippedGear: [...prev.equippedGear, item.id],
          };
          const derived = computePlayerStats(nextWithGear);
          return {
            ...nextWithGear,
            maxHp: derived.maxHp,
            maxFocus: derived.maxFocus,
            hp: Math.min(derived.maxHp, prev.hp + (item.maxHpBonus ?? 0)),
            focus: Math.min(derived.maxFocus, prev.focus + (item.maxFocusBonus ?? 0)),
          };
        }

        return {
          ...prev,
          loonies: prev.loonies - item.cost,
          inventory: {
            ...prev.inventory,
            [item.id]: (prev.inventory[item.id] ?? 0) + 1,
          },
        };
      });
    },
    [updatePlayer]
  );

  const handleImportPlayer = useCallback((imported: PlayerState) => {
    soundFx.playLevelUp();
    savePlayer(imported);
    setPlayer(imported);
    setSavedSnapshot(imported);
    setActiveBattle(null);
    setPauseOpen(false);
    setScreen('WORLD_MAP');
  }, []);

  const handleResetSave = useCallback(() => {
    clearSavedPlayer();
    const fresh = createInitialPlayer('sprinter');
    setPlayer(fresh);
    setSavedSnapshot(null);
    setActiveBattle(null);
    setPauseOpen(false);
    setShopOpen(false);
    setJournalOpen(false);
    setSaveTransferOpen(false);
    setScreen('TITLE_MENU');
  }, []);

  return (
    <main className="w-screen h-[100dvh] overflow-hidden">
      {screen === 'TITLE_MENU' && (
        <TitleScreen
          savedPlayer={savedSnapshot}
          muted={muted}
          modalOpen={saveTransferOpen}
          onToggleMute={handleToggleMute}
          onOpenSaveTransfer={() => {
            soundFx.playSelect();
            setSaveTransferOpen(true);
          }}
          onStartNew={handleStartNew}
          onContinue={handleContinue}
        />
      )}

      {screen === 'WORLD_MAP' && (
        <WorldMapView
          player={player}
          selectedDistrictId={selectedDistrictId}
          muted={muted}
          onSelectDistrict={(id) => {
            soundFx.playSelect();
            setSelectedDistrictId(id);
          }}
          onStartEncounter={handleStartEncounter}
          onOpenShop={() => {
            soundFx.playSelect();
            setShopOpen(true);
          }}
          onOpenJournal={() => {
            soundFx.playSelect();
            setJournalTab('mastery');
            setJournalOpen(true);
          }}
          onOpenAchievements={() => {
            soundFx.playSelect();
            setJournalTab('achievements');
            setJournalOpen(true);
          }}
          onOpenSaveTransfer={() => {
            soundFx.playSelect();
            setSaveTransferOpen(true);
          }}
          onOpenPause={() => setPauseOpen(true)}
          onToggleMute={handleToggleMute}
          onRestHeal={handleRestHeal}
        />
      )}

      {screen === 'BATTLE' && activeBattle && (
        <BattleView
          key={activeBattle.enemy.id}
          player={player}
          district={activeBattle.district}
          enemy={activeBattle.enemy}
          muted={muted}
          onToggleMute={handleToggleMute}
          onOpenPause={() => setPauseOpen(true)}
          onUpdatePlayer={updatePlayer}
          onExitToMap={handleExitBattleToMap}
        />
      )}

      {screen === 'CHAMPION' && (
        <ChampionScreen
          player={player}
          onContinueExploring={() => setScreen('WORLD_MAP')}
          onStartFresh={handleResetSave}
        />
      )}

      {shopOpen && (
        <ShopModal
          player={player}
          onBuyItem={handleBuyItem}
          onClose={() => setShopOpen(false)}
        />
      )}

      {journalOpen && (
        <MasteryJournalModal
          key={journalTab}
          player={player}
          initialTab={journalTab}
          onPracticeDistrict={(distId) => {
            setSelectedDistrictId(distId);
            setJournalOpen(false);
          }}
          onClose={() => setJournalOpen(false)}
        />
      )}

      {pauseOpen && (
        <PauseModal
          inBattle={screen === 'BATTLE'}
          muted={muted}
          onResume={() => setPauseOpen(false)}
          onToggleMute={handleToggleMute}
          onOpenSaveTransfer={() => {
            soundFx.playSelect();
            setPauseOpen(false);
            setSaveTransferOpen(true);
          }}
          onRetreatToMap={() => {
            setPauseOpen(false);
            setActiveBattle(null);
            setScreen('WORLD_MAP');
          }}
          onReturnTitle={() => {
            setPauseOpen(false);
            setActiveBattle(null);
            setScreen('TITLE_MENU');
          }}
          onResetSave={handleResetSave}
        />
      )}

      {saveTransferOpen && (
        <SaveTransferModal
          player={screen === 'TITLE_MENU' ? savedSnapshot : player}
          onImportPlayer={handleImportPlayer}
          onClose={() => setSaveTransferOpen(false)}
        />
      )}

      {activeToast && (
        <AchievementToast
          achievement={activeToast}
          onInspect={() => {
            setToastQueue((queue) => queue.slice(1));
            if (screen === 'WORLD_MAP') {
              setJournalTab('achievements');
              setJournalOpen(true);
            }
          }}
          onDismiss={() => setToastQueue((queue) => queue.slice(1))}
        />
      )}
    </main>
  );
}
