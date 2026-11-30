import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { FORMATS, PLAYERS, TEAMS, VENUES, getVenueById } from '../data';
import { buildPlainSummary, calculatePlayerMetrics } from '../scoring';
import PlayerAvatar from './PlayerAvatar';
import FormBadge from './FormBadge';
import TooltipInfo from './TooltipInfo';
import Reveal from './Reveal';

interface PlayerProfilePageProps {
  selectedPlayerId: string;
  onSelectPlayer: (playerId: string) => void;
  format: string;
  onFormatChange: (format: string) => void;
}

export default function PlayerProfilePage({
  selectedPlayerId,
  onSelectPlayer,
  format,
  onFormatChange,
}: PlayerProfilePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [venueId, setVenueId] = useState(VENUES[0].id);
  const [oppositionId, setOppositionId] = useState('AUS');
  const [chartMode, setChartMode] = useState<'fantasy' | 'output'>('fantasy');

  const player = useMemo(
    () => PLAYERS.find((p) => p.id === selectedPlayerId) || PLAYERS[0],
    [selectedPlayerId]
  );

  const effectiveOppId =
    oppositionId === player.teamId
      ? TEAMS.find((t) => t.id !== player.teamId)?.id || 'AUS'
      : oppositionId;

  const venue = getVenueById(venueId);

  const filteredPlayers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PLAYERS;
    return PLAYERS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.country.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const metrics = useMemo(
    () => calculatePlayerMetrics(player, format, venue, effectiveOppId, {}),
    [player, format, venue, effectiveOppId]
  );

  const summary = useMemo(
    () => buildPlainSummary(player, metrics, format, venue, effectiveOppId),
    [player, metrics, format, venue, effectiveOppId]
  );

  const career = player.stats[format];
  const venueSplit = player.vsVenue?.[venue.id]?.[format];
  const oppSplit = player.vsOpposition?.[effectiveOppId]?.[format];

  const inningsData = (player.recentInnings[format] || []).map((inn, idx) => ({
    label: `G${idx + 1}`,
    runs: inn.runs,
    wickets: inn.wickets,
    balls: inn.balls,
    fantasyPts: metrics.recentFantasyPoints[idx] || 0,
    opposition: inn.opposition,
    venue: inn.venue,
    date: inn.date,
  }));

  const isBowler = player.role === 'Bowler';

  return (
    <div className="space-y-4">
      {/* Search & Filter Controls */}
      <Reveal fx="up" index={0}>
        <section className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
            <div className="lg:col-span-4 space-y-1">
              <label
                htmlFor="player-search"
                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                Find a player
              </label>
              <div className="relative">
                <Search
                  className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="player-search"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Type name, country, or role..."
                  className="w-full h-9 pl-8 pr-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-2 focus:outline-emerald-600"
                />
              </div>
            </div>

            <div className="lg:col-span-3 space-y-1">
              <label
                htmlFor="player-select"
                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                Player ({filteredPlayers.length})
              </label>
              <select
                id="player-select"
                value={player.id}
                onChange={(e) => onSelectPlayer(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-2 focus:outline-emerald-600"
              >
                {filteredPlayers.length === 0 ? (
                  <option value={player.id}>No matching players</option>
                ) : (
                  filteredPlayers.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.teamId} · {p.role})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="lg:col-span-3 space-y-1">
              <label
                htmlFor="profile-venue"
                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                Ground
              </label>
              <select
                id="profile-venue"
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

            <div className="lg:col-span-2 space-y-1">
              <label
                htmlFor="profile-opp"
                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                Against Team
              </label>
              <select
                id="profile-opp"
                value={effectiveOppId}
                onChange={(e) => setOppositionId(e.target.value)}
                className="w-full h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-2 focus:outline-emerald-600"
              >
                {TEAMS.filter((t) => t.id !== player.teamId).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-slate-100 dark:border-slate-800">
            <div
              role="group"
              aria-label="Select format for player stats"
              className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800"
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
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Demo stats · {player.battingStyle}
              {player.bowlingStyle !== 'None' ? ` · ${player.bowlingStyle}` : ''}
            </p>
          </div>
        </section>
      </Reveal>

      <div key={`${player.id}-${format}`} className="space-y-4">
        {/* Player Header + Dream Snapshot */}
        <Reveal fx="up" index={0}>
          <section className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3.5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-8 flex items-start gap-3.5">
                <PlayerAvatar name={player.name} teamId={player.teamId} size="lg" />
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Reveal fx="up">
                      <h1 className="text-lg sm:text-xl font-display font-extrabold text-slate-900 dark:text-white">
                        {player.name}
                      </h1>
                    </Reveal>
                    <FormBadge
                      tier={metrics.formTier}
                      label={metrics.formLabel}
                      score={metrics.recentForm}
                    />
                    <span className="px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/50 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                      {metrics.dreamTag}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {player.country} · {player.role} ·{' '}
                    <span className="font-mono-num">{player.creditValue} Cr</span>
                  </p>
                  <ul className="pt-1 space-y-0.5 text-xs text-slate-600 dark:text-slate-300">
                    {metrics.reasons.map((reason, i) => (
                      <li key={i} className="flex items-start gap-1.5">
                        <span
                          className={`font-mono-num font-bold ${
                            reason.includes('(-)')
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {reason.includes('(-)') ? '−' : '+'}
                        </span>
                        <span>{reason.replace(/\s*\([+-]\)$/, '')}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="lg:col-span-4 lg:border-l lg:border-slate-200 dark:lg:border-slate-800 lg:pl-4 grid grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Match Rating
                    </span>
                    <TooltipInfo
                      label="Match Rating (0–100)"
                      explanation="Overall player score out of 100 from recent games, ground record, opponent record, and pitch fit."
                    />
                  </div>
                  <p className="text-xl sm:text-2xl font-display font-extrabold font-mono-num text-slate-900 dark:text-white mt-0.5">
                    {metrics.pickScore}
                    <span className="text-[11px] font-medium text-slate-400"> /100</span>
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono-num">
                    Likely {metrics.confidenceRange[0]}–{metrics.confidenceRange[1]}
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-1">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Dream Pts
                    </span>
                    <TooltipInfo
                      label="Projected Dream Points"
                      explanation="Expected fantasy points for this match based on recent fantasy scores and ground conditions."
                    />
                  </div>
                  <p className="text-xl sm:text-2xl font-display font-extrabold font-mono-num text-emerald-700 dark:text-emerald-400 mt-0.5">
                    ~{metrics.projectedFP}
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono-num">
                    {metrics.valuePerCredit} pts / Cr
                  </p>
                </div>
              </div>
            </div>

            {/* Dream Quick Numbers Bar */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Dream Cost</span>
                <p className="font-mono-num font-bold text-slate-900 dark:text-white">
                  {player.creditValue} Credits
                </p>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Last 5 Avg Pts</span>
                <p className="font-mono-num font-bold text-slate-900 dark:text-white">
                  {metrics.avgLast5FP} FP / match
                </p>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Last 10 Avg Pts</span>
                <p className="font-mono-num font-bold text-slate-900 dark:text-white">
                  {metrics.avgLast10FP} FP / match
                </p>
              </div>
              <div>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">Credit Value</span>
                <p className="font-mono-num font-bold text-emerald-700 dark:text-emerald-400">
                  {metrics.valuePerCredit} FP per 1 Cr
                </p>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Compact Career Stat Cards */}
        <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Reveal fx="up" index={0}>
            <div className="cp-card-interactive h-full p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">Matches</span>
                <TooltipInfo
                  label="Matches Played"
                  explanation={`How many ${format} games this player has played in the sample stats.`}
                />
              </div>
              <p className="text-lg sm:text-xl font-display font-bold font-mono-num text-slate-900 dark:text-white mt-1">
                {career.matches}
              </p>
            </div>
          </Reveal>

          <Reveal fx="up" index={1}>
            <div className="cp-card-interactive h-full p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {isBowler ? 'Wickets' : 'Total Runs'}
                </span>
                <TooltipInfo
                  label={isBowler ? 'Wickets Taken' : 'Total Runs'}
                  explanation={
                    isBowler
                      ? `Total batters gotten out in ${format} matches.`
                      : `Total runs scored in ${format} matches.`
                  }
                />
              </div>
              <p className="text-lg sm:text-xl font-display font-bold font-mono-num text-slate-900 dark:text-white mt-1">
                {isBowler ? career.wickets : career.runs.toLocaleString()}
              </p>
            </div>
          </Reveal>

          <Reveal fx="up" index={2}>
            <div className="cp-card-interactive h-full p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {isBowler ? 'Runs per Wicket' : 'Runs per Out'}
                </span>
                <TooltipInfo
                  label={isBowler ? 'Bowling Average' : 'Batting Average'}
                  explanation={
                    isBowler
                      ? 'Runs given away for each wicket taken. Smaller numbers are better for bowlers.'
                      : 'Average runs scored before getting out. Higher numbers are better.'
                  }
                />
              </div>
              <p className="text-lg sm:text-xl font-display font-bold font-mono-num text-slate-900 dark:text-white mt-1">
                {isBowler ? career.bowlingAvg : career.battingAvg}
              </p>
            </div>
          </Reveal>

          <Reveal fx="up" index={3}>
            <div className="cp-card-interactive h-full p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {isBowler ? 'Runs per Over' : 'Scoring Speed'}
                </span>
                <TooltipInfo
                  label={isBowler ? 'Economy Rate' : 'Strike Rate'}
                  explanation={
                    isBowler
                      ? 'Average runs given away per over (6 balls). Lower means tighter bowling.'
                      : 'Runs scored per 100 balls faced. Higher means faster scoring.'
                  }
                />
              </div>
              <p className="text-lg sm:text-xl font-display font-bold font-mono-num text-slate-900 dark:text-white mt-1">
                {isBowler ? career.economy : career.strikeRate}
              </p>
            </div>
          </Reveal>
        </section>

        {/* Last 10 Matches Chart + Ground/Team Record */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <Reveal fx="zoom" index={0} className="lg:col-span-7">
            <section className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                    Last 10 {format} Matches
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {chartMode === 'fantasy'
                      ? 'Dream fantasy points from oldest (G1) to latest (G10)'
                      : isBowler
                      ? 'Wickets taken from oldest (G1) to latest (G10)'
                      : 'Runs scored from oldest (G1) to latest (G10)'}
                  </p>
                </div>

                <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setChartMode('fantasy')}
                    className={`cp-btn px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                      chartMode === 'fantasy'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    Dream Pts
                  </button>
                  <button
                    type="button"
                    onClick={() => setChartMode('output')}
                    className={`cp-btn px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                      chartMode === 'output'
                        ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {isBowler ? 'Wickets' : 'Runs'}
                  </button>
                </div>
              </div>

              <div className="h-52 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={inningsData} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                    <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const row = payload[0].payload;
                        return (
                          <div className="p-2.5 rounded-lg bg-slate-900 text-white border border-slate-700 shadow-lg text-xs space-y-0.5">
                            <p className="font-semibold">
                              vs {row.opposition} · {row.date}
                            </p>
                            <p className="text-slate-300 text-[11px]">{row.venue}</p>
                            <p className="font-mono-num text-emerald-400">
                              {row.fantasyPts} Dream pts · {row.runs} runs ({row.balls}b)
                              {row.wickets > 0 ? ` · ${row.wickets} wkts` : ''}
                            </p>
                          </div>
                        );
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey={chartMode === 'fantasy' ? 'fantasyPts' : isBowler ? 'wickets' : 'runs'}
                      stroke="#16a34a"
                      strokeWidth={2}
                      dot={{ r: 3.5, fill: '#16a34a', strokeWidth: 1.5, stroke: '#ffffff' }}
                      activeDot={{ r: 5 }}
                      animationDuration={360}
                      animationEasing="ease-out"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </section>
          </Reveal>

          <section className="lg:col-span-5 space-y-3">
            <Reveal fx="up" index={1}>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                    Ground &amp; Team Record
                  </h2>
                  <TooltipInfo
                    label="Fair Record Check"
                    explanation="When a player has played fewer than 3 games at a ground or against a team, we mix in their normal average so 1 lucky game doesn't fool us."
                  />
                </div>

                <div className="pb-3 border-b border-slate-100 dark:border-slate-800 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      In {venue.city} ({venueSplit?.matches || 0} games)
                    </span>
                    <span className="font-mono-num font-bold text-emerald-700 dark:text-emerald-400">
                      {metrics.venueRecord}/100
                    </span>
                  </div>
                  {venueSplit && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                      {isBowler
                        ? `${venueSplit.wickets} wkts · Avg ${venueSplit.bowlingAvg} · Econ ${venueSplit.economy}`
                        : `${venueSplit.runs} runs · Avg ${venueSplit.battingAvg} · SR ${venueSplit.strikeRate}`}
                    </p>
                  )}
                  {metrics.venueSmallSampleBlended && (
                    <p className="text-[11px] text-amber-700 dark:text-amber-400">
                      Few games here — combined with overall average for fairness.
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      Vs {effectiveOppId} ({oppSplit?.matches || 0} games)
                    </span>
                    <span className="font-mono-num font-bold text-emerald-700 dark:text-emerald-400">
                      {metrics.vsOpposition}/100
                    </span>
                  </div>
                  {oppSplit && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                      {isBowler
                        ? `${oppSplit.wickets} wkts · Avg ${oppSplit.bowlingAvg} · Econ ${oppSplit.economy}`
                        : `${oppSplit.runs} runs · Avg ${oppSplit.battingAvg} · SR ${oppSplit.strikeRate}`}
                    </p>
                  )}
                  {metrics.oppSmallSampleBlended && (
                    <p className="text-[11px] text-amber-700 dark:text-amber-400">
                      Few games vs {effectiveOppId} — combined with overall average.
                    </p>
                  )}
                </div>
              </div>
            </Reveal>

            <Reveal fx="up" index={2}>
              <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                <h2 className="text-xs font-display font-bold text-slate-900 dark:text-white">
                  Quick Takeaway
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {summary}
                </p>
              </div>
            </Reveal>
          </section>
        </div>
      </div>
    </div>
  );
}
