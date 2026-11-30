import { useState, useMemo } from 'react';
import { Plus, Trash2, Award } from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Tooltip,
} from 'recharts';
import { FORMATS, PLAYERS, TEAMS, VENUES, getVenueById } from '../data';
import { comparePlayersList } from '../scoring';
import PlayerAvatar from './PlayerAvatar';
import FormBadge from './FormBadge';
import TooltipInfo from './TooltipInfo';
import Reveal from './Reveal';

interface ComparePageProps {
  format: string;
  onFormatChange: (format: string) => void;
  onSelectPlayerProfile: (playerId: string) => void;
}

const LINE_COLORS = ['#16a34a', '#2563eb', '#d97706', '#dc2626'];

export default function ComparePage({
  format,
  onFormatChange,
  onSelectPlayerProfile,
}: ComparePageProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'virat-kohli',
    'travis-head',
    'joe-root',
  ]);
  const [venueId, setVenueId] = useState(VENUES[0].id);
  const [oppositionId, setOppositionId] = useState('AUS');

  const venue = getVenueById(venueId);

  const selectedPlayers = useMemo(
    () =>
      selectedIds
        .map((id) => PLAYERS.find((p) => p.id === id))
        .filter((p): p is (typeof PLAYERS)[number] => Boolean(p)),
    [selectedIds]
  );

  const comparison = useMemo(
    () => comparePlayersList(selectedPlayers, format, venue, oppositionId, {}),
    [selectedPlayers, format, venue, oppositionId]
  );

  function updateSlot(slotIndex: number, newPlayerId: string) {
    setSelectedIds((prev) => prev.map((id, idx) => (idx === slotIndex ? newPlayerId : id)));
  }

  function addSlot() {
    if (selectedIds.length >= 4) return;
    const unused = PLAYERS.find((p) => !selectedIds.includes(p.id)) || PLAYERS[0];
    setSelectedIds((prev) => [...prev, unused.id]);
  }

  function removeSlot(slotIndex: number) {
    if (selectedIds.length <= 2) return;
    setSelectedIds((prev) => prev.filter((_, idx) => idx !== slotIndex));
  }

  return (
    <div className="space-y-4">
      {/* Header & Controls */}
      <Reveal fx="up" index={0}>
        <section className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <Reveal fx="up">
              <h1 className="text-lg sm:text-xl font-display font-extrabold text-slate-900 dark:text-white">
                Compare Players
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Pick 2 to 4 players to see who fits today’s ground and matchup best.
              </p>
            </Reveal>

            <div
              role="group"
              aria-label="Select format for comparison"
              className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 self-start"
            >
              {FORMATS.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => onFormatChange(fmt)}
                  aria-pressed={format === fmt}
                  className={`cp-btn px-3 py-1 text-xs font-semibold rounded-md ${
                    format === fmt
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          {/* Player Dropdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
            {selectedIds.map((playerId, index) => (
              <div key={index} className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor={`compare-slot-${index}`}
                    className="text-[11px] font-medium text-slate-600 dark:text-slate-300"
                  >
                    Player {index + 1}
                  </label>
                  {selectedIds.length > 2 && (
                    <button
                      type="button"
                      onClick={() => removeSlot(index)}
                      aria-label={`Remove player slot ${index + 1}`}
                      className="text-[11px] text-rose-600 dark:text-rose-400 hover:underline inline-flex items-center gap-1"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                      Remove
                    </button>
                  )}
                </div>
                <select
                  id={`compare-slot-${index}`}
                  value={playerId}
                  onChange={(e) => updateSlot(index, e.target.value)}
                  className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-2 focus:outline-emerald-600"
                >
                  {PLAYERS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.teamId} · {p.role})
                    </option>
                  ))}
                </select>
              </div>
            ))}

            {selectedIds.length < 4 && (
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={addSlot}
                  className="cp-btn w-full h-9 px-3 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-emerald-600 hover:text-emerald-700 dark:hover:text-emerald-400 inline-flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add Player (up to 4)</span>
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <div className="space-y-1">
              <label
                htmlFor="compare-venue"
                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                Ground
              </label>
              <select
                id="compare-venue"
                value={venueId}
                onChange={(e) => setVenueId(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-2 focus:outline-emerald-600"
              >
                {VENUES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} ({v.city})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label
                htmlFor="compare-opp"
                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                Against Team
              </label>
              <select
                id="compare-opp"
                value={oppositionId}
                onChange={(e) => setOppositionId(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-2 focus:outline-emerald-600"
              >
                {TEAMS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Better Pick + Player Strengths Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <Reveal
          key={`best-${format}-${selectedIds.join(',')}`}
          fx="up"
          index={0}
          className="lg:col-span-5 flex flex-col justify-between"
        >
          {comparison.bestPick && (
            <section className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/80 flex-1 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <Award className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                      Better Dream Pick ({format})
                    </p>
                    <p className="text-base font-display font-extrabold text-slate-900 dark:text-white">
                      {comparison.bestPick.player.name}{' '}
                      <span className="font-mono-num text-emerald-700 dark:text-emerald-400">
                        (~{comparison.bestPick.metrics.projectedFP} pts)
                      </span>
                    </p>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {comparison.bestReason}
                </p>
              </div>

              <div className="pt-3 border-t border-emerald-200/70 dark:border-emerald-800/60 flex items-center justify-between gap-2">
                <span className="text-[11px] text-emerald-900/75 dark:text-emerald-300/80 font-mono-num">
                  {comparison.bestPick.player.creditValue} Cr · {comparison.bestPick.metrics.dreamTag}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectPlayerProfile(comparison.bestPick!.player.id)}
                  className="cp-btn px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap"
                >
                  Open Profile
                </button>
              </div>
            </section>
          )}
        </Reveal>

        <Reveal
          key={`radar-${format}-${selectedIds.join(',')}`}
          fx="zoom"
          index={1}
          className="lg:col-span-7 flex"
        >
          <section className="w-full p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                Player Strengths Chart
              </h2>
              <TooltipInfo
                label="Player Strengths"
                explanation="Shows each player out of 100 across Recent Form, Steadiness, Scoring Speed, This Ground, and Vs Team."
              />
            </div>
            <div className="h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart
                  data={comparison.radarData}
                  outerRadius="64%"
                  margin={{ top: 8, right: 24, bottom: 12, left: 24 }}
                >
                  <PolarGrid stroke="#94a3b8" strokeOpacity={0.3} />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  {comparison.items.map((item, idx) => (
                    <Radar
                      key={item.player.id + idx}
                      name={item.player.name}
                      dataKey={item.player.id}
                      stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                      fill={LINE_COLORS[idx % LINE_COLORS.length]}
                      fillOpacity={0.14}
                      strokeWidth={2}
                      animationDuration={360}
                      animationEasing="ease-out"
                    />
                  ))}
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '6px' }} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </Reveal>
      </div>

      {/* Side-by-Side Player Cards */}
      <section
        className={`grid grid-cols-1 sm:grid-cols-2 gap-3 ${
          comparison.items.length === 4
            ? 'lg:grid-cols-4'
            : comparison.items.length === 3
            ? 'lg:grid-cols-3'
            : 'lg:grid-cols-2'
        }`}
      >
        {comparison.items.map((entry, idx: number) => {
          const { player, metrics } = entry;
          const isBest = comparison.bestPick?.player.id === player.id;
          const stat = player.stats[format];
          const isBowler = player.role === 'Bowler';

          return (
            <Reveal
              key={`${format}-${player.id}-${idx}`}
              fx="up"
              index={idx}
            >
              <article
                className={`cp-card-interactive h-full p-4 rounded-xl bg-white dark:bg-slate-900 border space-y-3 ${
                  isBest
                    ? 'border-emerald-500 dark:border-emerald-500'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PlayerAvatar name={player.name} teamId={player.teamId} size="sm" />
                    <div className="min-w-0">
                      <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white truncate">
                        {player.name}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        {player.teamId} · {player.role} · {player.creditValue} Cr
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-base font-display font-extrabold font-mono-num text-emerald-700 dark:text-emerald-400">
                      ~{metrics.projectedFP}
                    </p>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400">Proj Pts</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <FormBadge
                    tier={metrics.formTier}
                    label={metrics.formLabel}
                    score={metrics.recentForm}
                  />
                  <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                    {isBest ? 'Better Pick' : metrics.dreamTag}
                  </span>
                </div>

                <dl className="grid grid-cols-2 gap-x-3 gap-y-2 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Value / Credit</dt>
                    <dd className="font-mono-num font-bold text-slate-900 dark:text-white text-xs">
                      {metrics.valuePerCredit} pts/Cr
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">Match Rating</dt>
                    <dd className="font-mono-num font-bold text-slate-900 dark:text-white text-xs">
                      {metrics.pickScore}/100
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">
                      {isBowler ? 'Runs/Wkt' : 'Batting Avg'}
                    </dt>
                    <dd className="font-mono-num font-bold text-slate-900 dark:text-white text-xs">
                      {isBowler ? stat.bowlingAvg : stat.battingAvg}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-slate-400">On Ground</dt>
                    <dd className="font-mono-num font-bold text-slate-900 dark:text-white text-xs">
                      {metrics.venueRecord}/100
                    </dd>
                  </div>
                </dl>
              </article>
            </Reveal>
          );
        })}
      </section>
    </div>
  );
}
