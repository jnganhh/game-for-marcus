import React, { useMemo, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  Coins,
  Compass,
  Heart,
  Lock,
  Pause,
  Save,
  ShoppingBag,
  Sparkles,
  Swords,
  Trophy,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ACHIEVEMENTS } from '../game/achievements';
import { GAME_IMAGES, getDistrictBackground } from '../game/assets';
import {
  computePlayerStats,
  getScaledEnemy,
  isDistrictUnlocked,
  xpForNextLevel,
} from '../game/storage';
import { DistrictDef, EnemyDef, PlayerState, RegionId } from '../game/types';
import { DISTRICTS, REGION_META, STRAND_META } from '../game/worldData';

interface WorldMapViewProps {
  player: PlayerState;
  selectedDistrictId: string;
  muted: boolean;
  onSelectDistrict: (districtId: string) => void;
  onStartEncounter: (district: DistrictDef, enemy: EnemyDef) => void;
  onOpenShop: () => void;
  onOpenJournal: () => void;
  onOpenAchievements: () => void;
  onOpenSaveTransfer: () => void;
  onOpenPause: () => void;
  onToggleMute: () => void;
  onRestHeal: () => void;
}

type MapMode = 'gta' | 'downtown';
type RegionFilter = 'all' | RegionId;

export const WorldMapView: React.FC<WorldMapViewProps> = ({
  player,
  selectedDistrictId,
  muted,
  onSelectDistrict,
  onStartEncounter,
  onOpenShop,
  onOpenJournal,
  onOpenAchievements,
  onOpenSaveTransfer,
  onOpenPause,
  onToggleMute,
  onRestHeal,
}) => {
  const [mapMode, setMapMode] = useState<MapMode>('gta');
  const [regionFilter, setRegionFilter] = useState<RegionFilter>('all');
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [mapFailed, setMapFailed] = useState(false);
  const [previewFailedId, setPreviewFailedId] = useState<string | null>(null);

  const dragOriginRef = useRef<{ startX: number; startY: number; panX: number; panY: number } | null>(
    null
  );

  const stats = computePlayerStats(player);
  const selectedDistrict =
    DISTRICTS.find((d) => d.id === selectedDistrictId) ?? DISTRICTS[0];
  const selectedUnlocked = isDistrictUnlocked(player, selectedDistrict.id);

  const nextEncounter =
    selectedDistrict.encounters.find((e) => !player.defeatedEncounters.includes(e.id)) ??
    selectedDistrict.encounters[selectedDistrict.encounters.length - 1];

  const needHeal = player.hp < stats.maxHp || player.focus < stats.maxFocus;
  const xpNeeded = xpForNextLevel(player.level);

  const visibleDistricts = useMemo(() => {
    if (mapMode === 'downtown') {
      return DISTRICTS.filter((d) => d.region === 'downtown');
    }
    if (regionFilter === 'all') return DISTRICTS;
    return DISTRICTS.filter((d) => d.region === regionFilter);
  }, [mapMode, regionFilter]);

  const handleApplyRegionFocus = (filter: RegionFilter) => {
    setMapMode('gta');
    setRegionFilter(filter);
    if (filter === 'all') {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    } else if (filter === 'york') {
      setZoom(1.38);
      setPan({ x: -16, y: 95 });
      onSelectDistrict('richmond-hill');
    } else if (filter === 'west') {
      setZoom(1.35);
      setPan({ x: 140, y: -10 });
      onSelectDistrict('mississauga');
    } else if (filter === 'downtown') {
      setZoom(1.42);
      setPan({ x: 0, y: -115 });
      onSelectDistrict('kensington');
    }
  };

  const handleToggleMapMode = (mode: MapMode) => {
    setMapMode(mode);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    if (mode === 'downtown') {
      setRegionFilter('downtown');
      if (selectedDistrict.region !== 'downtown') {
        onSelectDistrict('kensington');
      }
    } else {
      setRegionFilter('all');
    }
  };

  const handleZoomStep = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(1, Math.min(1.8, Number((prev + delta).toFixed(2))));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;
    if ((e.target as HTMLElement).closest('button')) return;
    setIsDragging(true);
    dragOriginRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragOriginRef.current) return;
    const dx = e.clientX - dragOriginRef.current.startX;
    const dy = e.clientY - dragOriginRef.current.startY;
    const limit = Math.round((zoom - 1) * 320);
    setPan({
      x: Math.max(-limit, Math.min(limit, dragOriginRef.current.panX + dx)),
      y: Math.max(-limit, Math.min(limit, dragOriginRef.current.panY + dy)),
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragOriginRef.current = null;
  };

  const mapSrc = mapMode === 'downtown' ? GAME_IMAGES.torontoMap : GAME_IMAGES.gtaExpandedMap;

  return (
    <div className="w-screen h-[100dvh] bg-[#FAF7F0] text-[#111827] flex flex-col overflow-hidden">
      {/* Clean Single-Row Perimeter HUD Header */}
      <header className="bg-[#FAF7F0] border-b-[2.5px] border-[#111827] px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4 shrink-0 z-20">
        <div className="flex items-center gap-4 sm:gap-6 min-w-0">
          <div className="font-display font-extrabold text-lg sm:text-xl tracking-tight whitespace-nowrap shrink-0">
            416 Chronicles
          </div>

          <div className="hidden md:flex items-center gap-4 text-xs sm:text-sm font-semibold">
            <span className="font-mono-num text-[#111827]">
              Lv.{player.level} · {player.xp}/{xpNeeded} XP
            </span>
            <span className="text-[#94A3B8]" aria-hidden="true">
              ·
            </span>
            <span className="flex items-center gap-1.5 font-mono-num text-[#15803D]">
              <Heart className="w-4 h-4 fill-[#15803D]" />
              HP {player.hp}/{stats.maxHp}
            </span>
            <span className="text-[#94A3B8]" aria-hidden="true">
              ·
            </span>
            <span className="flex items-center gap-1.5 font-mono-num text-[#0E7490]">
              <Sparkles className="w-4 h-4" />
              Focus {player.focus}/{stats.maxFocus}
            </span>
            <span className="text-[#94A3B8]" aria-hidden="true">
              ·
            </span>
            <span className="flex items-center gap-1.5 font-mono-num text-[#B45309]">
              <Coins className="w-4 h-4" />
              ${player.loonies} Loonies
            </span>
            <span className="text-[#94A3B8]" aria-hidden="true">
              ·
            </span>
            <span className="flex items-center gap-1.5 font-mono-num text-[#111827]">
              <Trophy className="w-4 h-4 text-[#DA291C]" />
              {player.clearedDistricts.length}/{DISTRICTS.length} Badges
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {needHeal && (
            <button
              type="button"
              onClick={onRestHeal}
              className="comic-btn bg-[#15803D] text-white px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
              title="Rest to restore full HP & Focus"
            >
              Rest & Heal
            </button>
          )}
          <button
            type="button"
            onClick={onOpenShop}
            className="comic-btn bg-[#F2B705] text-[#111827] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Supply Shop</span>
          </button>
          <button
            type="button"
            onClick={onOpenAchievements}
            className="comic-btn bg-white text-[#111827] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Award className="w-4 h-4 text-[#B45309]" />
            <span className="font-mono-num">
              {(player.unlockedAchievements ?? []).length}/{ACHIEVEMENTS.length}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenJournal}
            className="comic-btn bg-white text-[#111827] px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>Mastery</span>
          </button>
          <button
            type="button"
            onClick={onOpenSaveTransfer}
            title="Back up or load your save code"
            className="comic-btn bg-[#0E7490] text-white px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="comic-btn bg-white text-[#111827] p-2 rounded-lg cursor-pointer shrink-0"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenPause}
            aria-label="Pause menu"
            className="comic-btn bg-white text-[#111827] p-2 rounded-lg cursor-pointer shrink-0"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Split: Expanded Interactive GTA Comic Map + District Briefing Panel */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
        {/* Left/Center: Expanded Interactive Greater Toronto Area Map */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
          className={`relative flex-1 min-h-[340px] bg-[#DCE7E3] overflow-hidden border-b-[2.5px] lg:border-b-0 lg:border-r-[2.5px] border-[#111827] select-none ${
            zoom > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
          }`}
        >
          {/* Top-Left Region & Map Mode Controls */}
          <div className="absolute top-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="flex flex-wrap items-center gap-1.5 bg-[#FAF7F0]/95 comic-panel-sm rounded-lg p-1 pointer-events-auto">
              <button
                type="button"
                onClick={() => handleApplyRegionFocus('all')}
                className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                  mapMode === 'gta' && regionFilter === 'all'
                    ? 'bg-[#111827] text-[#FAF7F0]'
                    : 'text-[#111827] hover:bg-[#E2E8F0]'
                }`}
              >
                All GTA ({DISTRICTS.length})
              </button>
              <button
                type="button"
                onClick={() => handleToggleMapMode('downtown')}
                className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                  mapMode === 'downtown'
                    ? 'bg-[#DA291C] text-white'
                    : 'text-[#111827] hover:bg-[#E2E8F0]'
                }`}
              >
                Downtown 416
              </button>
              <button
                type="button"
                onClick={() => handleApplyRegionFocus('west')}
                className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                  mapMode === 'gta' && regionFilter === 'west'
                    ? 'bg-[#0E7490] text-white'
                    : 'text-[#111827] hover:bg-[#E2E8F0]'
                }`}
              >
                Mississauga & Vaughan
              </button>
              <button
                type="button"
                onClick={() => handleApplyRegionFocus('york')}
                className={`px-2.5 py-1 rounded text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                  mapMode === 'gta' && regionFilter === 'york'
                    ? 'bg-[#15803D] text-white'
                    : 'text-[#111827] hover:bg-[#E2E8F0]'
                }`}
              >
                York North (905)
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1 bg-[#FAF7F0]/95 comic-panel-sm rounded-lg p-1 pointer-events-auto">
              <button
                type="button"
                onClick={() => handleZoomStep(-0.25)}
                disabled={zoom <= 1}
                aria-label="Zoom out map"
                className="p-1.5 rounded hover:bg-[#E2E8F0] disabled:opacity-40 cursor-pointer"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="font-mono-num text-xs font-bold px-1.5">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => handleZoomStep(0.25)}
                disabled={zoom >= 1.8}
                aria-label="Zoom in map"
                className="p-1.5 rounded hover:bg-[#E2E8F0] disabled:opacity-40 cursor-pointer"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Pannable / Zoomable Map Surface */}
          <div
            className="absolute inset-0 w-full h-full transition-transform duration-200 ease-out"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
          >
            {!mapFailed ? (
              <img
                src={mapSrc}
                alt={
                  mapMode === 'downtown'
                    ? 'Illustrated comic-book map of Downtown Toronto neighborhoods'
                    : 'Expanded Greater Toronto Area comic map from Mississauga and Downtown Toronto to Vaughan, Thornhill, Markham, Richmond Hill, Aurora, and Newmarket'
                }
                referrerPolicy="no-referrer"
                onError={() => setMapFailed(true)}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
            ) : (
              <div className="absolute inset-0 bg-[#E8EFE8] halftone-light" />
            )}

            <div className="absolute inset-0 bg-[#111827]/10 pointer-events-none" />

            {/* Regional TTC + GO Transit + YRT Viva SVG Route Network */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none"
            >
              {mapMode === 'downtown' ? (
                <>
                  <path
                    d="M 19 39 Q 33 32 47 31 L 59 42"
                    fill="none"
                    stroke="#111827"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 19 39 Q 33 32 47 31 L 59 42"
                    fill="none"
                    stroke="#15803D"
                    strokeWidth="0.75"
                    strokeDasharray="1.8 1.2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 59 42 Q 61 54 66 61 Q 78 52 81 36"
                    fill="none"
                    stroke="#111827"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 59 42 Q 61 54 66 61 Q 78 52 81 36"
                    fill="none"
                    stroke="#F2B705"
                    strokeWidth="0.8"
                    strokeLinecap="round"
                  />
                </>
              ) : (
                <>
                  {/* Lakeshore West GO: Mississauga -> High Park -> Harbourfront -> Bay St */}
                  <path
                    d="M 11 75 Q 25 75 37 73 Q 44 77 50 79 L 60 73"
                    fill="none"
                    stroke="#111827"
                    strokeWidth="1.15"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 11 75 Q 25 75 37 73 Q 44 77 50 79 L 60 73"
                    fill="none"
                    stroke="#15803D"
                    strokeWidth="0.6"
                    strokeLinecap="round"
                  />

                  {/* Line 1 North + Barrie GO: Kensington -> Vaughan -> Aurora -> Newmarket */}
                  <path
                    d="M 46 65 Q 36 52 29 34 Q 35 20 42 11 L 57 10"
                    fill="none"
                    stroke="#111827"
                    strokeWidth="1.15"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 46 65 Q 36 52 29 34 Q 35 20 42 11 L 57 10"
                    fill="none"
                    stroke="#F2B705"
                    strokeWidth="0.6"
                    strokeLinecap="round"
                  />

                  {/* Yonge Corridor / Viva Blue / Richmond Hill GO: Line 1 -> Thornhill -> Richmond Hill -> Newmarket */}
                  <path
                    d="M 54 56 L 53 41 L 55 25 L 57 10"
                    fill="none"
                    stroke="#111827"
                    strokeWidth="1.15"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 54 56 L 53 41 L 55 25 L 57 10"
                    fill="none"
                    stroke="#0E7490"
                    strokeWidth="0.6"
                    strokeDasharray="1.5 1.0"
                    strokeLinecap="round"
                  />

                  {/* Hwy 7 / Stouffville GO: Thornhill -> Markham -> Bay Street */}
                  <path
                    d="M 53 41 Q 65 36 75 31 Q 72 56 60 73"
                    fill="none"
                    stroke="#111827"
                    strokeWidth="1.1"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 53 41 Q 65 36 75 31 Q 72 56 60 73"
                    fill="none"
                    stroke="#DA291C"
                    strokeWidth="0.55"
                    strokeDasharray="1.5 1.1"
                    strokeLinecap="round"
                  />
                </>
              )}
            </svg>

            {/* Clickable GTA City / District Nodes */}
            {visibleDistricts.map((dist) => {
              const unlocked = isDistrictUnlocked(player, dist.id);
              const cleared = player.clearedDistricts.includes(dist.id);
              const isSelected = dist.id === selectedDistrict.id;
              const defeatedInDist = dist.encounters.filter((e) =>
                player.defeatedEncounters.includes(e.id)
              ).length;

              const leftPct =
                mapMode === 'downtown' && dist.downtownX !== undefined ? dist.downtownX : dist.mapX;
              const topPct =
                mapMode === 'downtown' && dist.downtownY !== undefined ? dist.downtownY : dist.mapY;

              return (
                <button
                  key={dist.id}
                  type="button"
                  onClick={() => onSelectDistrict(dist.id)}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus-visible:outline-none z-10 transition-transform duration-150 ${
                    isSelected ? 'scale-110 z-20' : 'hover:scale-105'
                  }`}
                >
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-display font-extrabold text-xs sm:text-sm border-[2.5px] border-[#111827] shadow-[2px_2px_0_#111827] transition-colors ${
                        !unlocked
                          ? 'bg-[#CBD5E1] text-[#475569]'
                          : cleared
                            ? 'bg-[#15803D] text-white'
                            : isSelected
                              ? 'bg-[#DA291C] text-white'
                              : dist.mixedStrands
                                ? 'bg-[#F2B705] text-[#111827]'
                                : 'bg-[#FAF7F0] text-[#111827]'
                      }`}
                    >
                      {!unlocked ? (
                        <Lock className="w-4 h-4" />
                      ) : cleared ? (
                        <Check className="w-5 h-5 stroke-[3]" />
                      ) : dist.mixedStrands ? (
                        <Trophy className="w-4 h-4" />
                      ) : (
                        <span>{dist.strand}</span>
                      )}
                    </div>

                    <div
                      className={`mt-1 px-2 py-0.5 rounded border-2 border-[#111827] shadow-[2px_2px_0_#111827] whitespace-nowrap text-[11px] font-display font-bold leading-tight ${
                        isSelected
                          ? 'bg-[#F2B705] text-[#111827]'
                          : 'bg-[#FAF7F0]/95 text-[#111827]'
                      }`}
                    >
                      {dist.name}
                      <span className="ml-1 font-mono-num text-[10px] text-[#475569]">
                        {defeatedInDist}/{dist.encounters.length}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom-left compact navigation caption */}
          <div className="absolute bottom-3 left-3 z-20 bg-[#FAF7F0]/95 comic-panel-sm rounded-lg px-3 py-1.5 text-xs font-semibold text-[#111827] pointer-events-none flex items-center gap-2">
            <Compass className="w-3.5 h-3.5 text-[#DA291C] shrink-0" />
            <span>
              {zoom > 1
                ? 'Drag map to pan · Click any GTA city to travel'
                : 'Greater Toronto Area · Downtown 416 to Mississauga, Vaughan, Thornhill, Markham, Richmond Hill, Aurora & Newmarket'}
            </span>
          </div>
        </div>

        {/* Right: District Briefing Comic Panel */}
        <aside className="w-full lg:w-[410px] xl:w-[440px] bg-[#FAF7F0] halftone-light p-5 sm:p-6 flex flex-col justify-between gap-4 overflow-y-auto shrink-0">
          <div className="flex flex-col gap-4">
            <div className="bg-white comic-panel rounded-xl overflow-hidden">
              {/* Unique District Comic-Book Scene Banner */}
              <div className="relative h-36 w-full bg-[#141B2D] border-b-[2.5px] border-[#111827] overflow-hidden">
                {previewFailedId !== selectedDistrict.id ? (
                  <img
                    src={getDistrictBackground(selectedDistrict.id, selectedDistrict.battleStage)}
                    alt={`${selectedDistrict.name} illustrated comic-book scene`}
                    referrerPolicy="no-referrer"
                    onError={() => setPreviewFailedId(selectedDistrict.id)}
                    className="w-full h-full object-cover object-center"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#141B2D] to-[#1E293B] halftone-dark" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#111827]/90 via-[#111827]/25 to-transparent pointer-events-none" />
                <div className="absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2">
                  <span
                    className="px-2 py-0.5 rounded border-2 border-[#111827] shadow-[2px_2px_0_#111827] text-[11px] font-display font-extrabold text-white"
                    style={{ backgroundColor: REGION_META[selectedDistrict.region].color }}
                  >
                    {REGION_META[selectedDistrict.region].label}
                  </span>
                  <span className="px-2 py-0.5 rounded border-2 border-[#111827] bg-[#FAF7F0] text-[#111827] font-mono-num text-[11px] font-bold">
                    Rec. Lv.{selectedDistrict.recommendedLevel}
                  </span>
                </div>
                <div className="absolute bottom-2.5 left-3 right-3">
                  <h2 className="font-display font-extrabold text-2xl text-[#FAF7F0] leading-tight drop-shadow-[0_2px_0_#111827]">
                    {selectedDistrict.name}
                  </h2>
                  <div className="text-[11px] font-semibold text-[#E2E8F0] truncate">
                    {selectedDistrict.neighborhoodTag} · {selectedDistrict.lineLabel}
                  </div>
                </div>
              </div>

              <div className="p-4">
                <div
                  className="text-xs font-extrabold"
                  style={{ color: STRAND_META[selectedDistrict.strand].color }}
                >
                  {selectedDistrict.mixedStrands
                    ? 'All Strands B–F · Grand GTA Gauntlet'
                    : `${STRAND_META[selectedDistrict.strand].code}: ${selectedDistrict.strandTitle}`}
                </div>
                <p className="text-sm text-[#1E293B] leading-relaxed mt-2">
                  {selectedDistrict.flavorIntro}
                </p>

                <div className="mt-3 pt-3 border-t border-[#E2E8F0] text-xs text-[#475569] font-medium leading-relaxed">
                  <strong className="text-[#111827]">Grade 8 Skills:</strong>{' '}
                  {selectedDistrict.curriculumTopics.join(' · ')}
                </div>
              </div>
            </div>

            {/* District Encounters List */}
            <div className="flex flex-col gap-2.5">
              {(() => {
                const sampleScale = getScaledEnemy(
                  selectedDistrict.encounters[0],
                  selectedDistrict,
                  player.clearedDistricts.length
                );
                return (
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#475569]">
                      <span>Local Encounters</span>
                      <span className="font-mono-num">
                        {
                          selectedDistrict.encounters.filter((e) =>
                            player.defeatedEncounters.includes(e.id)
                          ).length
                        }
                        /{selectedDistrict.encounters.length} Cleared
                      </span>
                    </div>
                    {sampleScale.hpBonusPct > 0 && (
                      <div className="text-[11px] font-semibold text-[#B45309] font-mono-num">
                        GTA Scaling Active: +{sampleScale.hpBonusPct}% HP · +{sampleScale.dmgBonusPct}% DMG
                        {player.clearedDistricts.length > 0
                          ? ` (${player.clearedDistricts.length} cleared)`
                          : ' (outer district)'}
                      </div>
                    )}
                  </div>
                );
              })()}

              {selectedDistrict.encounters.map((enc, idx) => {
                const defeated = player.defeatedEncounters.includes(enc.id);
                const prevCleared =
                  idx === 0 ||
                  player.defeatedEncounters.includes(selectedDistrict.encounters[idx - 1].id);
                const canFight = selectedUnlocked && prevCleared;
                const scaledEnc = getScaledEnemy(
                  enc,
                  selectedDistrict,
                  player.clearedDistricts.length
                ).enemy;

                return (
                  <div
                    key={enc.id}
                    className={`bg-white comic-panel-sm rounded-xl p-3.5 flex items-center justify-between gap-3 ${
                      !canFight ? 'opacity-60' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-sm text-[#111827] truncate">
                          {enc.name}
                        </span>
                        {enc.isBoss && (
                          <span className="text-[11px] font-bold text-[#DA291C] shrink-0">
                            BOSS
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#475569] font-mono-num mt-0.5">
                        HP {scaledEnc.maxHp} · +{scaledEnc.xpReward} XP · +${scaledEnc.loonieReward}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={!canFight}
                      onClick={() => onStartEncounter(selectedDistrict, enc)}
                      className={`comic-btn px-3.5 py-2 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 cursor-pointer ${
                        defeated
                          ? 'bg-[#FAF7F0] text-[#111827]'
                          : enc.isBoss
                            ? 'bg-[#DA291C] text-white'
                            : 'bg-[#F2B705] text-[#111827]'
                      }`}
                    >
                      {!canFight ? (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          <span>Locked</span>
                        </>
                      ) : defeated ? (
                        <span>Rematch</span>
                      ) : (
                        <>
                          <Swords className="w-3.5 h-3.5" />
                          <span>Battle</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => onStartEncounter(selectedDistrict, nextEncounter)}
              className="w-full comic-btn bg-[#DA291C] hover:bg-[#B91C1C] text-white font-display font-bold text-base py-3.5 px-5 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Swords className="w-5 h-5" />
              <span>
                {player.defeatedEncounters.includes(nextEncounter.id)
                  ? `Practice ${selectedDistrict.name}`
                  : `Challenge ${nextEncounter.name}`}
              </span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
};
