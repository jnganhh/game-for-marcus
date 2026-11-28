import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Clock, Swords, Target, TrendingUp, Zap } from 'lucide-react';
import { AttemptLogEntry, PlayerState, StrandId } from '../game/types';
import { STRAND_META } from '../game/worldData';

interface ProgressDashboardProps {
  player: PlayerState;
  onPracticeDistrict: (districtId: string) => void;
}

type StrandFilter = 'ALL' | StrandId;

interface TimelinePoint {
  attemptNum: string;
  index: number;
  runningAccuracy: number;
  durationSec: number;
  correct: boolean;
  strandCode: string;
  strandName: string;
  topic: string;
  usedHint: boolean;
}

interface StrandComparisonPoint {
  strand: StrandId;
  shortName: string;
  fullName: string;
  accuracy: number;
  avgSpeed: number;
  attempted: number;
  correct: number;
  color: string;
}

const SHORT_STRAND_NAMES: Record<StrandId, string> = {
  B: 'Number',
  C: 'Algebra',
  D: 'Data',
  E: 'Spatial',
  F: 'Financial',
};

const STRAND_ORDER: StrandId[] = ['B', 'C', 'D', 'E', 'F'];

const TimelineTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ payload: TimelinePoint }>;
}> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0].payload;
  return (
    <div className="bg-[#FAF7F0] text-[#111827] border-2 border-[#111827] shadow-[3px_3px_0_#111827] rounded-lg px-3 py-2 text-xs max-w-[230px]">
      <div className="flex items-center justify-between gap-2 font-display font-extrabold">
        <span>
          Q{pt.index} · {pt.strandCode}
        </span>
        <span className={pt.correct ? 'text-[#15803D]' : 'text-[#DA291C]'}>
          {pt.correct ? 'Correct' : 'Missed'}
        </span>
      </div>
      <div className="text-[11px] font-semibold text-[#475569] truncate mt-0.5">{pt.topic}</div>
      <div className="mt-1.5 pt-1.5 border-t border-[#E2E8F0] flex flex-col gap-0.5 font-mono-num font-bold">
        <div className="flex justify-between gap-3">
          <span className="text-[#475569]">Speed:</span>
          <span className="text-[#0E7490]">{pt.durationSec.toFixed(1)} s</span>
        </div>
        <div className="flex justify-between gap-3">
          <span className="text-[#475569]">Running Acc.:</span>
          <span className="text-[#15803D]">{pt.runningAccuracy}%</span>
        </div>
        {pt.usedHint && <div className="text-[10px] text-[#B45309]">Hint used</div>}
      </div>
    </div>
  );
};

const StrandTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{ payload: StrandComparisonPoint }>;
  mode: 'accuracy' | 'speed';
}> = ({ active, payload, mode }) => {
  if (!active || !payload || payload.length === 0) return null;
  const pt = payload[0].payload;
  return (
    <div className="bg-[#FAF7F0] text-[#111827] border-2 border-[#111827] shadow-[3px_3px_0_#111827] rounded-lg px-3 py-2 text-xs">
      <div className="font-display font-extrabold" style={{ color: pt.color }}>
        Strand {pt.strand}: {pt.fullName}
      </div>
      <div className="mt-1 font-mono-num font-bold text-[#111827]">
        {pt.attempted === 0 ? (
          <span className="text-[#64748B]">No questions attempted yet</span>
        ) : mode === 'accuracy' ? (
          <span>
            {pt.accuracy}% ({pt.correct}/{pt.attempted} correct)
          </span>
        ) : (
          <span>
            {pt.avgSpeed > 0 ? `${pt.avgSpeed.toFixed(1)} s avg` : 'No timed solves yet'} (
            {pt.attempted} Qs)
          </span>
        )}
      </div>
    </div>
  );
};

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  player,
  onPracticeDistrict,
}) => {
  const [strandFilter, setStrandFilter] = useState<StrandFilter>('ALL');

  const rawHistory: AttemptLogEntry[] = useMemo(
    () => (Array.isArray(player.attemptHistory) ? player.attemptHistory : []),
    [player.attemptHistory]
  );

  const filteredHistory = useMemo(() => {
    if (strandFilter === 'ALL') return rawHistory;
    return rawHistory.filter((entry) => entry.strand === strandFilter);
  }, [rawHistory, strandFilter]);

  const timelineData: TimelinePoint[] = useMemo(() => {
    const recent = filteredHistory.slice(-30);
    let runningCorrect = 0;
    return recent.map((entry, idx) => {
      if (entry.correct) runningCorrect += 1;
      return {
        attemptNum: `#${idx + 1}`,
        index: idx + 1,
        runningAccuracy: Math.round((runningCorrect / (idx + 1)) * 100),
        durationSec: entry.durationSec,
        correct: entry.correct,
        strandCode: STRAND_META[entry.strand].code,
        strandName: SHORT_STRAND_NAMES[entry.strand],
        topic: entry.topic,
        usedHint: entry.usedHint,
      };
    });
  }, [filteredHistory]);

  const strandComparisonData: StrandComparisonPoint[] = useMemo(() => {
    return STRAND_ORDER.map((s) => {
      const st = player.strandStats[s];
      const meta = STRAND_META[s];
      const strandLogs = rawHistory.filter((h) => h.strand === s);
      const avgFromLogs =
        strandLogs.length > 0
          ? strandLogs.reduce((acc, h) => acc + h.durationSec, 0) / strandLogs.length
          : 0;
      const totalSec = st.totalDurationSec ?? 0;
      const avgSpeed =
        totalSec > 0 && st.attempted > 0
          ? Number((totalSec / st.attempted).toFixed(1))
          : Number(avgFromLogs.toFixed(1));

      return {
        strand: s,
        shortName: SHORT_STRAND_NAMES[s],
        fullName: meta.name,
        accuracy: st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : 0,
        avgSpeed,
        attempted: st.attempted,
        correct: st.correct,
        color: meta.color,
      };
    });
  }, [player.strandStats, rawHistory]);

  // Summary metrics for the currently selected filter
  const kpis = useMemo(() => {
    if (strandFilter === 'ALL') {
      const accuracy =
        player.totalAttempted > 0
          ? Math.round((player.totalSolved / player.totalAttempted) * 100)
          : 0;
      const avgSpeed =
        filteredHistory.length > 0
          ? filteredHistory.reduce((sum, e) => sum + e.durationSec, 0) / filteredHistory.length
          : 0;
      const correctTimed = filteredHistory.filter((e) => e.correct);
      const fastest =
        correctTimed.length > 0 ? Math.min(...correctTimed.map((e) => e.durationSec)) : 0;
      const lastFive = filteredHistory.slice(-5);
      const recentAcc =
        lastFive.length > 0
          ? Math.round((lastFive.filter((e) => e.correct).length / lastFive.length) * 100)
          : accuracy;

      return {
        accuracy,
        solved: player.totalSolved,
        attempted: player.totalAttempted,
        avgSpeed,
        fastest,
        recentAcc,
        recentCount: lastFive.length,
      };
    }

    const st = player.strandStats[strandFilter];
    const accuracy = st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : 0;
    const avgSpeed =
      filteredHistory.length > 0
        ? filteredHistory.reduce((sum, e) => sum + e.durationSec, 0) / filteredHistory.length
        : (st.totalDurationSec ?? 0) > 0 && st.attempted > 0
          ? (st.totalDurationSec ?? 0) / st.attempted
          : 0;
    const correctTimed = filteredHistory.filter((e) => e.correct);
    const fastest =
      correctTimed.length > 0 ? Math.min(...correctTimed.map((e) => e.durationSec)) : 0;
    const lastFive = filteredHistory.slice(-5);
    const recentAcc =
      lastFive.length > 0
        ? Math.round((lastFive.filter((e) => e.correct).length / lastFive.length) * 100)
        : accuracy;

    return {
      accuracy,
      solved: st.correct,
      attempted: st.attempted,
      avgSpeed,
      fastest,
      recentAcc,
      recentCount: lastFive.length,
    };
  }, [filteredHistory, player.strandStats, player.totalAttempted, player.totalSolved, strandFilter]);

  const activeAccentColor = strandFilter === 'ALL' ? '#15803D' : STRAND_META[strandFilter].color;
  const practiceTargetDistrictId =
    strandFilter === 'ALL' ? 'kensington' : STRAND_META[strandFilter].districtId;

  return (
    <div className="flex flex-col gap-4">
      {/* Strand Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setStrandFilter('ALL')}
            className={`px-2.5 py-1 rounded-lg border-2 border-[#111827] text-xs font-display font-bold cursor-pointer transition-colors ${
              strandFilter === 'ALL'
                ? 'bg-[#111827] text-[#FAF7F0]'
                : 'bg-white text-[#111827] hover:bg-[#E2E8F0]'
            }`}
          >
            All Strands
          </button>
          {STRAND_ORDER.map((s) => {
            const selected = strandFilter === s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => setStrandFilter(s)}
                style={selected ? { backgroundColor: STRAND_META[s].color } : undefined}
                className={`px-2.5 py-1 rounded-lg border-2 border-[#111827] text-xs font-display font-bold cursor-pointer transition-colors ${
                  selected ? 'text-white' : 'bg-white text-[#111827] hover:bg-[#E2E8F0]'
                }`}
              >
                {s}: {SHORT_STRAND_NAMES[s]}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Compact Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-white comic-panel-sm rounded-xl p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#475569]">
            <Target className="w-3.5 h-3.5 text-[#15803D]" />
            <span>Accuracy</span>
          </div>
          <div className="font-mono-num font-extrabold text-xl text-[#111827] mt-1">
            {kpis.attempted > 0 ? `${kpis.accuracy}%` : '—'}
          </div>
          <div className="text-[11px] text-[#64748B] font-mono-num">
            {kpis.solved}/{kpis.attempted} solved
          </div>
        </div>

        <div className="bg-white comic-panel-sm rounded-xl p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#475569]">
            <Clock className="w-3.5 h-3.5 text-[#0E7490]" />
            <span>Avg Speed</span>
          </div>
          <div className="font-mono-num font-extrabold text-xl text-[#111827] mt-1">
            {kpis.avgSpeed > 0 ? `${kpis.avgSpeed.toFixed(1)} s` : '—'}
          </div>
          <div className="text-[11px] text-[#64748B]">per question</div>
        </div>

        <div className="bg-white comic-panel-sm rounded-xl p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#475569]">
            <Zap className="w-3.5 h-3.5 text-[#D97706]" />
            <span>Fastest Solve</span>
          </div>
          <div className="font-mono-num font-extrabold text-xl text-[#111827] mt-1">
            {kpis.fastest > 0 ? `${kpis.fastest.toFixed(1)} s` : '—'}
          </div>
          <div className="text-[11px] text-[#64748B]">best correct time</div>
        </div>

        <div className="bg-white comic-panel-sm rounded-xl p-3">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#475569]">
            <TrendingUp className="w-3.5 h-3.5 text-[#DA291C]" />
            <span>Recent Form</span>
          </div>
          <div className="font-mono-num font-extrabold text-xl text-[#111827] mt-1">
            {kpis.recentCount > 0 ? `${kpis.recentAcc}%` : '—'}
          </div>
          <div className="text-[11px] text-[#64748B]">
            {kpis.recentCount > 0 ? `last ${kpis.recentCount} Qs` : 'start a battle'}
          </div>
        </div>
      </div>

      {/* Chart 1: Accuracy & Completion Speed Over Time */}
      <div className="bg-white comic-panel-sm rounded-xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div>
            <h3 className="font-display font-extrabold text-base text-[#111827]">
              Accuracy & Completion Speed Over Time
            </h3>
            <p className="text-xs text-[#475569]">
              {strandFilter === 'ALL'
                ? 'Tracks your running accuracy (%) and solve time (s) across recent questions.'
                : `Filtered to ${STRAND_META[strandFilter].code}: ${STRAND_META[strandFilter].name}.`}
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-bold">
            <span className="flex items-center gap-1.5 text-[#111827]">
              <span
                className="w-3 h-1 rounded-full inline-block"
                style={{ backgroundColor: activeAccentColor }}
              />
              Accuracy (%)
            </span>
            <span className="flex items-center gap-1.5 text-[#111827]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[#0E7490] inline-block" />
              Speed (s)
            </span>
          </div>
        </div>

        {timelineData.length === 0 ? (
          <div className="h-[200px] rounded-xl bg-[#FAF7F0] border-2 border-dashed border-[#CBD5E1] flex flex-col items-center justify-center text-center p-5 gap-2.5">
            <div className="font-display font-bold text-sm text-[#111827]">
              {strandFilter === 'ALL'
                ? 'No timed math rounds recorded yet'
                : `No timed ${SHORT_STRAND_NAMES[strandFilter]} questions yet`}
            </div>
            <p className="text-xs text-[#475569] max-w-sm">
              Answer math questions in battle to plot your live accuracy curve and completion speed
              in seconds!
            </p>
            <button
              type="button"
              onClick={() => onPracticeDistrict(practiceTargetDistrictId)}
              className="comic-btn bg-[#F2B705] text-[#111827] px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer mt-1"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>Start a Battle</span>
            </button>
          </div>
        ) : (
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={timelineData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="attemptNum"
                  tick={{ fill: '#475569', fontSize: 11, fontWeight: 700 }}
                  axisLine={{ stroke: '#111827', strokeWidth: 1.5 }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="acc"
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: '#15803D', fontSize: 11, fontWeight: 700 }}
                  axisLine={{ stroke: '#111827', strokeWidth: 1.5 }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="speed"
                  orientation="right"
                  unit="s"
                  allowDecimals={false}
                  tick={{ fill: '#0E7490', fontSize: 11, fontWeight: 700 }}
                  axisLine={{ stroke: '#111827', strokeWidth: 1.5 }}
                  tickLine={false}
                />
                <Tooltip content={<TimelineTooltip />} />
                <Bar
                  yAxisId="speed"
                  dataKey="durationSec"
                  name="Completion Time (s)"
                  maxBarSize={20}
                  radius={[4, 4, 0, 0]}
                >
                  {timelineData.map((entry) => (
                    <Cell
                      key={entry.attemptNum}
                      fill={entry.correct ? '#0E7490' : '#F87171'}
                      fillOpacity={0.78}
                    />
                  ))}
                </Bar>
                <Line
                  yAxisId="acc"
                  type="monotone"
                  dataKey="runningAccuracy"
                  name="Running Accuracy (%)"
                  stroke={activeAccentColor}
                  strokeWidth={3}
                  dot={{ r: 3.5, stroke: '#111827', strokeWidth: 1.5, fill: '#FAF7F0' }}
                  activeDot={{ r: 5.5, stroke: '#111827', strokeWidth: 2, fill: '#F2B705' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Chart 2 & 3: Strand-by-Strand Comparison (Accuracy % & Average Speed s) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Accuracy by Math Strand */}
        <div className="bg-white comic-panel-sm rounded-xl p-4">
          <h3 className="font-display font-extrabold text-sm text-[#111827]">
            Accuracy by Ontario Strand (%)
          </h3>
          <p className="text-[11px] text-[#475569] mb-2.5">
            Compare mastery across all 5 Grade 8 strands.
          </p>
          <div className="h-[185px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={strandComparisonData}
                margin={{ top: 6, right: 6, left: -18, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="shortName"
                  tick={{ fill: '#111827', fontSize: 11, fontWeight: 700 }}
                  axisLine={{ stroke: '#111827', strokeWidth: 1.5 }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: '#475569', fontSize: 11, fontWeight: 700 }}
                  axisLine={{ stroke: '#111827', strokeWidth: 1.5 }}
                  tickLine={false}
                />
                <Tooltip content={<StrandTooltip mode="accuracy" />} />
                <Bar dataKey="accuracy" radius={[5, 5, 0, 0]} maxBarSize={32}>
                  {strandComparisonData.map((entry) => (
                    <Cell
                      key={entry.strand}
                      fill={entry.attempted > 0 ? entry.color : '#CBD5E1'}
                      stroke="#111827"
                      strokeWidth={1.5}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Average Completion Speed by Math Strand */}
        <div className="bg-white comic-panel-sm rounded-xl p-4">
          <h3 className="font-display font-extrabold text-sm text-[#111827]">
            Avg Completion Speed by Strand (s)
          </h3>
          <p className="text-[11px] text-[#475569] mb-2.5">
            Lower bars mean faster mental math & strategy.
          </p>
          <div className="h-[185px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={strandComparisonData}
                margin={{ top: 6, right: 6, left: -18, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="shortName"
                  tick={{ fill: '#111827', fontSize: 11, fontWeight: 700 }}
                  axisLine={{ stroke: '#111827', strokeWidth: 1.5 }}
                  tickLine={false}
                />
                <YAxis
                  unit="s"
                  allowDecimals={false}
                  tick={{ fill: '#475569', fontSize: 11, fontWeight: 700 }}
                  axisLine={{ stroke: '#111827', strokeWidth: 1.5 }}
                  tickLine={false}
                />
                <Tooltip content={<StrandTooltip mode="speed" />} />
                <Bar dataKey="avgSpeed" radius={[5, 5, 0, 0]} maxBarSize={32}>
                  {strandComparisonData.map((entry) => (
                    <Cell
                      key={entry.strand}
                      fill={entry.avgSpeed > 0 ? '#0E7490' : '#CBD5E1'}
                      stroke="#111827"
                      strokeWidth={1.5}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
