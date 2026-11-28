import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX, ArrowRight, ArrowLeft, RotateCcw, Save } from 'lucide-react';
import { GAME_IMAGES } from '../game/assets';
import { ARCHETYPES } from '../game/worldData';
import { ArchetypeId, PlayerState } from '../game/types';
import { TitleLockupSvg } from './ComicArt';

interface TitleScreenProps {
  savedPlayer: PlayerState | null;
  muted: boolean;
  modalOpen?: boolean;
  onToggleMute: () => void;
  onOpenSaveTransfer: () => void;
  onStartNew: (archetypeId: ArchetypeId) => void;
  onContinue: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  savedPlayer,
  muted,
  modalOpen = false,
  onToggleMute,
  onOpenSaveTransfer,
  onStartNew,
  onContinue,
}) => {
  const [selectedArch, setSelectedArch] = useState<ArchetypeId>(
    savedPlayer?.archetypeId ?? 'sprinter'
  );
  const [bgFailed, setBgFailed] = useState(false);

  useEffect(() => {
    if (modalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (savedPlayer) {
          onContinue();
        } else {
          onStartNew(selectedArch);
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [modalOpen, savedPlayer, selectedArch, onContinue, onStartNew]);

  return (
    <div className="relative w-screen h-[100dvh] overflow-hidden bg-[#141B2D] select-none flex flex-col justify-between">
      {/* Full-bleed illustrated Toronto skyline key art */}
      {!bgFailed ? (
        <img
          src={GAME_IMAGES.titleSkyline}
          alt="Illustrated comic-book sunset view of Toronto with streetcar and CN Tower"
          referrerPolicy="no-referrer"
          onError={() => setBgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-b from-[#141B2D] via-[#2A3352] to-[#C25D36] halftone-dark" />
      )}

      {/* Measured contrast scrim preserving the upper-right CN Tower & streetcar artwork */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(105deg, rgba(20, 27, 45, 0.86) 0%, rgba(20, 27, 45, 0.58) 46%, rgba(20, 27, 45, 0.16) 78%, rgba(20, 27, 45, 0.42) 100%)',
        }}
      />

      {/* Top perimeter utility bar */}
      <div className="relative z-10 flex items-center justify-between gap-3 px-6 sm:px-10 pt-5">
        <div className="text-xs sm:text-sm font-medium text-[#FAF7F0]/90 tracking-wide">
          Ontario Grade 8 Math · Strands B–F · 12 GTA Cities (416 & 905)
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <a
            href="https://jnganhh.github.io/marcus-hub/"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#141B2D]/80 hover:bg-[#141B2D] text-[#FAF7F0] text-xs font-semibold border border-[#FAF7F0]/25 backdrop-blur-sm transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Hub</span>
          </a>
          <button
            type="button"
            onClick={onOpenSaveTransfer}
            className="comic-btn bg-[#FAF7F0] text-[#111827] px-3 py-2 rounded-lg flex items-center gap-1.5 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-4 h-4 text-[#0E7490]" />
            <span>{savedPlayer ? 'Save / Load' : 'Load Save'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="comic-btn bg-[#FAF7F0] text-[#111827] px-3 py-2 rounded-lg flex items-center gap-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            <span>{muted ? 'Sound Off' : 'Sound On'}</span>
          </button>
        </div>
      </div>

      {/* Main Left-Anchored Hero Content over calm upper-left negative space */}
      <div className="relative z-10 flex-1 flex items-center px-6 sm:px-10 lg:px-14">
        <div className="max-w-xl w-full flex flex-col gap-5">
          <TitleLockupSvg className="w-full max-w-[460px] h-auto drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]" />

          <p className="text-[#FAF7F0] text-sm sm:text-base leading-relaxed max-w-lg font-medium drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]">
            Battle foes from Downtown Toronto and Mississauga all the way up through Vaughan,
            Thornhill, Markham, Richmond Hill, Aurora, and Newmarket using real Ontario Grade 8 math.
          </p>

          {/* Compact Archetype Selector */}
          <div className="flex flex-col gap-2">
            <div className="text-xs font-bold uppercase tracking-wider text-[#F2B705]">
              Choose Your Grade 8 Adventurer Style
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {ARCHETYPES.map((arch) => {
                const active = selectedArch === arch.id;
                return (
                  <button
                    key={arch.id}
                    type="button"
                    onClick={() => setSelectedArch(arch.id)}
                    className={`comic-btn text-left rounded-lg p-3 cursor-pointer ${
                      active
                        ? 'bg-[#F2B705] text-[#111827]'
                        : 'bg-[#FAF7F0]/95 text-[#111827] hover:bg-white'
                    }`}
                  >
                    <div className="font-display font-bold text-sm leading-tight">{arch.name}</div>
                    <div className="text-[11px] font-semibold text-[#111827]/80 mt-1 leading-snug">
                      {arch.perkLabel}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Action Row */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {savedPlayer ? (
              <>
                <button
                  type="button"
                  onClick={onContinue}
                  className="comic-btn bg-[#DA291C] hover:bg-[#B91C1C] text-white font-display font-bold text-base sm:text-lg px-6 py-3 rounded-lg flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Continue Quest (Lv. {savedPlayer.level})</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => onStartNew(selectedArch)}
                  className="comic-btn bg-[#FAF7F0] hover:bg-white text-[#111827] font-display font-bold text-sm px-4 py-3 rounded-lg flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>New Adventure</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => onStartNew(selectedArch)}
                className="comic-btn bg-[#DA291C] hover:bg-[#B91C1C] text-white font-display font-bold text-base sm:text-lg px-7 py-3.5 rounded-lg flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Start Adventure</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Single flat control-hint line */}
      <div className="relative z-10 px-6 sm:px-10 pb-4 flex items-center justify-between text-xs text-[#FAF7F0]/85 font-medium">
        <span>Click or 1–4 Answer · Enter Submit · H Hint · Esc Pause</span>
        <span className="hidden sm:inline font-mono-num">Toronto 416 Edition</span>
      </div>
    </div>
  );
};
