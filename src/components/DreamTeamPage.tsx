import { useState, useMemo, useEffect } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RotateCcw,
  Star,
  Copy,
  Check,
  LayoutList,
  Shield,
  Lock,
  ArrowLeftRight,
  Search,
  X,
} from 'lucide-react';
import { MATCHES, PLAYERS, getMatchById, getTeamById, getVenueById } from '../data';
import {
  autoSuggestDreamTeam,
  calculatePlayerMetrics,
  derivePitchProfile,
  getCaptainAndExpectedTotal,
  validateDreamTeam,
} from '../scoring';
import PlayerAvatar from './PlayerAvatar';
import FormBadge from './FormBadge';
import TooltipInfo from './TooltipInfo';
import Reveal from './Reveal';

interface DreamTeamPageProps {
  selectedMatchId: string;
  onSelectMatch: (matchId: string) => void;
  weatherContextByVenue: Record<string, { dewLevel: string; rainProbability: number }>;
}

const ROLE_FILTERS = ['All', 'Wicketkeeper', 'Batter', 'All-rounder', 'Bowler'];

const STRATEGIES = [
  { id: 'balanced', label: 'Balanced XI' },
  { id: 'batting', label: 'Batting Heavy' },
  { id: 'bowling', label: 'Bowling Heavy' },
  { id: 'value', label: 'Credit Saver' },
];

const ROLE_GROUPS = [
  { role: 'Wicketkeeper', title: 'Wicketkeepers' },
  { role: 'Batter', title: 'Batters' },
  { role: 'All-rounder', title: 'All-rounders' },
  { role: 'Bowler', title: 'Bowlers' },
];

type SwapMode =
  | { type: 'replace-out'; playerId: string }
  | { type: 'bring-in'; playerId: string }
  | null;

export default function DreamTeamPage({
  selectedMatchId,
  onSelectMatch,
  weatherContextByVenue,
}: DreamTeamPageProps) {
  const match = getMatchById(selectedMatchId);
  const teamA = getTeamById(match.teamA);
  const teamB = getTeamById(match.teamB);
  const venue = getVenueById(match.venueId);
  const pitch = derivePitchProfile(venue, match.format);
  const weatherContext = weatherContextByVenue[venue.id] || {};

  const squadPlayers = useMemo(
    () => PLAYERS.filter((p) => p.teamId === match.teamA || p.teamId === match.teamB),
    [match.teamA, match.teamB]
  );

  const metricsById = useMemo(() => {
    const map: Record<string, ReturnType<typeof calculatePlayerMetrics>> = {};
    squadPlayers.forEach((p) => {
      const opp = p.teamId === match.teamA ? match.teamB : match.teamA;
      map[p.id] = calculatePlayerMetrics(p, match.format, venue, opp, weatherContext);
    });
    return map;
  }, [squadPlayers, match.teamA, match.teamB, match.format, venue, weatherContext]);

  const [strategy, setStrategy] = useState<string>('balanced');
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    autoSuggestDreamTeam(squadPlayers, metricsById, match.teamA, match.teamB, 'balanced').map(
      (p) => p.id
    )
  );
  const [lockedIds, setLockedIds] = useState<string[]>([]);
  const [manualCapId, setManualCapId] = useState<string | null>(null);
  const [manualVcId, setManualVcId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'pitch'>('list');
  const [statusFilter, setStatusFilter] = useState<'all' | 'selected' | 'bench'>('all');
  const [teamFilter, setTeamFilter] = useState<string>('ALL');
  const [roleFilter, setRoleFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [swapMode, setSwapMode] = useState<SwapMode>(null);
  const [suggestWarning, setSuggestWarning] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const suggested = autoSuggestDreamTeam(
      squadPlayers,
      metricsById,
      match.teamA,
      match.teamB,
      strategy
    );
    setSelectedIds(suggested.map((p) => p.id));
    setLockedIds([]);
    setManualCapId(null);
    setManualVcId(null);
    setTeamFilter('ALL');
    setRoleFilter('All');
    setStatusFilter('all');
    setSearchQuery('');
    setSwapMode(null);
    setSuggestWarning(null);
  }, [match.id]);

  const selectedPlayers = useMemo(
    () => squadPlayers.filter((p) => selectedIds.includes(p.id)),
    [squadPlayers, selectedIds]
  );

  const benchPlayers = useMemo(
    () => squadPlayers.filter((p) => !selectedIds.includes(p.id)),
    [squadPlayers, selectedIds]
  );

  const validation = useMemo(
    () => validateDreamTeam(selectedPlayers, match.teamA, match.teamB),
    [selectedPlayers, match.teamA, match.teamB]
  );

  const { captain, viceCaptain, expectedTotal } = useMemo(
    () => getCaptainAndExpectedTotal(selectedPlayers, metricsById, manualCapId, manualVcId),
    [selectedPlayers, metricsById, manualCapId, manualVcId]
  );

  const filteredSquad = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return squadPlayers
      .filter((p) => {
        if (statusFilter === 'selected') return selectedIds.includes(p.id);
        if (statusFilter === 'bench') return !selectedIds.includes(p.id);
        return true;
      })
      .filter((p) => (teamFilter === 'ALL' ? true : p.teamId === teamFilter))
      .filter((p) => (roleFilter === 'All' ? true : p.role === roleFilter))
      .filter((p) => (q ? p.name.toLowerCase().includes(q) : true))
      .sort((a, b) => {
        const aSel = selectedIds.includes(a.id) ? 1 : 0;
        const bSel = selectedIds.includes(b.id) ? 1 : 0;
        if (statusFilter === 'all' && aSel !== bSel) return bSel - aSel;
        return (metricsById[b.id]?.projectedFP || 0) - (metricsById[a.id]?.projectedFP || 0);
      });
  }, [squadPlayers, statusFilter, teamFilter, roleFilter, searchQuery, selectedIds, metricsById]);

  const swapPanelData = useMemo(() => {
    if (!swapMode) return null;
    const anchor = squadPlayers.find((p) => p.id === swapMode.playerId);
    if (!anchor) return null;

    if (swapMode.type === 'replace-out') {
      const options = benchPlayers
        .map((inPlayer) => {
          const nextTeam = selectedPlayers
            .filter((p) => p.id !== anchor.id)
            .concat(inPlayer);
          const nextVal = validateDreamTeam(nextTeam, match.teamA, match.teamB);
          const failedRule = nextVal.rules.find((r) => !r.met);
          const creditDiff = Number((inPlayer.creditValue - anchor.creditValue).toFixed(1));
          const ptsDiff = Math.round(
            (metricsById[inPlayer.id]?.projectedFP || 0) -
              (metricsById[anchor.id]?.projectedFP || 0)
          );
          return {
            player: inPlayer,
            outId: anchor.id,
            inId: inPlayer.id,
            isValid: nextVal.isValid,
            ruleNote: failedRule ? `${failedRule.label}: ${failedRule.value}` : 'Valid swap',
            sameRole: inPlayer.role === anchor.role,
            creditDiff,
            ptsDiff,
          };
        })
        .sort((a, b) => {
          if (a.isValid !== b.isValid) return a.isValid ? -1 : 1;
          if (a.sameRole !== b.sameRole) return a.sameRole ? -1 : 1;
          return (
            (metricsById[b.player.id]?.projectedFP || 0) -
            (metricsById[a.player.id]?.projectedFP || 0)
          );
        });

      return {
        mode: 'replace-out' as const,
        anchor,
        options,
      };
    }

    const options = selectedPlayers
      .map((outPlayer) => {
        const nextTeam = selectedPlayers
          .filter((p) => p.id !== outPlayer.id)
          .concat(anchor);
        const nextVal = validateDreamTeam(nextTeam, match.teamA, match.teamB);
        const failedRule = nextVal.rules.find((r) => !r.met);
        const creditDiff = Number((anchor.creditValue - outPlayer.creditValue).toFixed(1));
        const ptsDiff = Math.round(
          (metricsById[anchor.id]?.projectedFP || 0) -
            (metricsById[outPlayer.id]?.projectedFP || 0)
        );
        return {
          player: outPlayer,
          outId: outPlayer.id,
          inId: anchor.id,
          isValid: nextVal.isValid,
          ruleNote: failedRule ? `${failedRule.label}: ${failedRule.value}` : 'Valid swap',
          sameRole: outPlayer.role === anchor.role,
          isLocked: lockedIds.includes(outPlayer.id),
          creditDiff,
          ptsDiff,
        };
      })
      .sort((a, b) => {
        if (a.isValid !== b.isValid) return a.isValid ? -1 : 1;
        if (a.sameRole !== b.sameRole) return a.sameRole ? -1 : 1;
        if (a.isLocked !== b.isLocked) return a.isLocked ? 1 : -1;
        return (
          (metricsById[a.player.id]?.projectedFP || 0) -
          (metricsById[b.player.id]?.projectedFP || 0)
        );
      });

    return {
      mode: 'bring-in' as const,
      anchor,
      options,
    };
  }, [swapMode, squadPlayers, benchPlayers, selectedPlayers, lockedIds, match.teamA, match.teamB, metricsById]);

  function togglePlayer(playerId: string) {
    setSuggestWarning(null);
    setSelectedIds((prev) => {
      if (prev.includes(playerId)) {
        if (manualCapId === playerId) setManualCapId(null);
        if (manualVcId === playerId) setManualVcId(null);
        setLockedIds((locks) => locks.filter((id) => id !== playerId));
        if (swapMode?.playerId === playerId) setSwapMode(null);
        return prev.filter((id) => id !== playerId);
      }
      if (prev.length >= 11) {
        return prev;
      }
      return [...prev, playerId];
    });
  }

  function toggleLock(playerId: string) {
    setSuggestWarning(null);
    setLockedIds((prev) =>
      prev.includes(playerId) ? prev.filter((id) => id !== playerId) : [...prev, playerId]
    );
  }

  function performSwap(outId: string, inId: string) {
    setSuggestWarning(null);
    setSelectedIds((prev) => {
      if (!prev.includes(outId) || prev.includes(inId)) return prev;
      return prev.map((id) => (id === outId ? inId : id));
    });
    setLockedIds((prev) => prev.filter((id) => id !== outId));
    if (manualCapId === outId) setManualCapId(null);
    if (manualVcId === outId) setManualVcId(null);
    setSwapMode(null);
  }

  function applyStrategyAndSuggest(nextStrategy: string) {
    setStrategy(nextStrategy);
    setSwapMode(null);
    // If user is mid-manual pick (1-10 players selected), keep all their chosen players and fill remaining spots.
    // Otherwise (0 or 11 selected), keep any players they explicitly marked with Keep.
    const keepIds =
      selectedIds.length > 0 && selectedIds.length < 11 ? selectedIds : lockedIds;

    const bestXI = autoSuggestDreamTeam(
      squadPlayers,
      metricsById,
      match.teamA,
      match.teamB,
      nextStrategy,
      keepIds
    );
    const nextIds = bestXI.map((p) => p.id);
    setSelectedIds(nextIds);
    if (selectedIds.length > 0 && selectedIds.length < 11) {
      setLockedIds(keepIds);
    }
    if (manualCapId && !nextIds.includes(manualCapId)) setManualCapId(null);
    if (manualVcId && !nextIds.includes(manualVcId)) setManualVcId(null);

    const check = validateDreamTeam(bestXI, match.teamA, match.teamB);
    if (!check.isValid && keepIds.length > 0) {
      setSuggestWarning(
        'Your kept picks left too few credits or role spots to fit every rule. Swap or unlock 1 player.'
      );
    } else {
      setSuggestWarning(null);
    }
  }

  function handleSetCaptain(playerId: string) {
    if (manualVcId === playerId) setManualVcId(manualCapId);
    setManualCapId(playerId);
  }

  function handleSetViceCaptain(playerId: string) {
    if (manualCapId === playerId) setManualCapId(manualVcId);
    setManualVcId(playerId);
  }

  function handleClear() {
    setSelectedIds([]);
    setLockedIds([]);
    setManualCapId(null);
    setManualVcId(null);
    setSwapMode(null);
    setSuggestWarning(null);
  }

  async function handleCopyXI() {
    if (selectedPlayers.length === 0) return;
    const lines = [
      `Dream Team — ${teamA.name} vs ${teamB.name} (${match.format})`,
      `Credits: ${validation.totalCredits}/100 | Est. Score: ${expectedTotal} pts`,
      '',
      ...ROLE_GROUPS.flatMap((grp) => {
        const list = selectedPlayers.filter((p) => p.role === grp.role);
        if (list.length === 0) return [];
        return [
          `${grp.title}:`,
          ...list.map((p) => {
            const tag =
              captain?.id === p.id ? ' [C - 2x]' : viceCaptain?.id === p.id ? ' [VC - 1.5x]' : '';
            return `- ${p.name} (${p.teamId}, ${p.creditValue} Cr)${tag}`;
          }),
        ];
      }),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const budgetPct = Math.min(100, (validation.totalCredits / 100) * 100);
  const overBudget = validation.totalCredits > 100;
  const creditsLeft = Number((100 - validation.totalCredits).toFixed(1));
  const spotsLeft = Math.max(0, 11 - selectedIds.length);
  const autoButtonLabel =
    spotsLeft > 0 && selectedIds.length > 0
      ? `Auto-fill remaining (${spotsLeft})`
      : lockedIds.length > 0
      ? `Auto-suggest (${lockedIds.length} kept)`
      : 'Auto-suggest best XI';

  return (
    <div className="space-y-4">
      {/* Header & Match Selector */}
      <Reveal key={`dream-header-${match.id}`} fx="up" index={0}>
      <section className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
              {match.format} · {venue.city} · {pitch.label}
            </p>
            <Reveal fx="up">
              <h1 className="text-lg sm:text-xl font-display font-extrabold text-slate-900 dark:text-white">
                Dream Team Picker
              </h1>
            </Reveal>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Start with Auto-suggest or pick your own players, use <strong>Keep</strong> to pin favorites, or <strong>Swap</strong> any player in 1 tap.
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-2 shrink-0">
            <div className="space-y-1">
              <label
                htmlFor="dream-match-select"
                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                Match
              </label>
              <select
                id="dream-match-select"
                value={match.id}
                onChange={(e) => onSelectMatch(e.target.value)}
                className="h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white focus:outline-2 focus:outline-emerald-600"
              >
                {MATCHES.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} ({m.format})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => applyStrategyAndSuggest(strategy)}
              className="cp-btn h-9 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{autoButtonLabel}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyXI}
              disabled={selectedPlayers.length === 0}
              className="cp-btn h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-40 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600 cp-icon-pop" aria-hidden="true" />
                  <span>Copied XI</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy XI</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear selected players"
              className="cp-btn h-9 px-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>

        {/* Strategy Presets + Kept Count + View Switcher */}
        <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mr-1">
              Team Style:
            </span>
            {STRATEGIES.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => applyStrategyAndSuggest(s.id)}
                className={`cp-btn px-2.5 py-1 rounded-md text-[11px] font-semibold ${
                  strategy === s.id
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {s.label}
              </button>
            ))}

            {lockedIds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setLockedIds([]);
                  setSuggestWarning(null);
                }}
                className="cp-btn cp-panel-enter ml-1 px-2 py-1 rounded-md text-[11px] font-medium text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
              >
                Unlock all ({lockedIds.length} kept)
              </button>
            )}
          </div>

          <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`cp-btn inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <LayoutList className="w-3 h-3" aria-hidden="true" />
              <span>Pick List</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('pitch')}
              className={`cp-btn inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md ${
                viewMode === 'pitch'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <Shield className="w-3 h-3" aria-hidden="true" />
              <span>Pitch Preview ({selectedPlayers.length}/11)</span>
            </button>
          </div>
        </div>

        {suggestWarning && (
          <div className="cp-panel-enter p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-[11px] text-amber-800 dark:text-amber-300 flex items-center justify-between gap-2">
            <span>{suggestWarning}</span>
            <button
              type="button"
              onClick={() => setSuggestWarning(null)}
              aria-label="Dismiss warning"
              className="p-0.5 hover:opacity-75"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>
      </Reveal>

      {/* Budget Meter + Rules + Squad / Ground Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Budget, Split, Rules, C/VC (5 cols) */}
        <Reveal
          key={`dream-left-${match.id}`}
          fx="up"
          index={0}
          className="lg:col-span-5"
        >
        <section className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
          {/* 100-Credit Budget Meter */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-display font-bold text-slate-900 dark:text-white">
                100-Credit Budget
              </span>
              <span
                className={`text-xs font-mono-num font-bold ${
                  overBudget
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-emerald-700 dark:text-emerald-400'
                }`}
              >
                {validation.totalCredits} / 100 Cr ({creditsLeft >= 0 ? `${creditsLeft} left` : `${Math.abs(creditsLeft)} over`})
              </span>
            </div>

            <div
              role="progressbar"
              aria-valuenow={validation.totalCredits}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Credits used out of 100"
              className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
            >
              <div
                style={{ transform: `scaleX(${budgetPct / 100})` }}
                className={`cp-bar-smooth origin-left w-full h-full rounded-full ${
                  overBudget ? 'bg-rose-500' : 'bg-emerald-600'
                }`}
              />
            </div>

            {/* Team Split & Role Summary */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] font-mono-num text-slate-600 dark:text-slate-300">
              <span>
                {teamA.shortName} {validation.counts.teamA} : {validation.counts.teamB} {teamB.shortName}
              </span>
              <span>
                WK {validation.counts.Wicketkeeper} · BAT {validation.counts.Batter} · AR{' '}
                {validation.counts['All-rounder']} · BOWL {validation.counts.Bowler}
              </span>
            </div>
          </div>

          {/* Captain, Vice-Captain & Expected Dream Score */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <h2 className="text-xs font-display font-bold text-slate-900 dark:text-white">
                  Captain &amp; Expected Dream Pts
                </h2>
                <TooltipInfo
                  label="Captain & Expected Score"
                  explanation="Defaults to your top two projected scorers as Captain (2x points) and Vice-Captain (1.5x points). You can tap C or VC on any selected player to change them."
                />
              </div>
              <span className="text-lg font-display font-extrabold font-mono-num text-emerald-700 dark:text-emerald-400">
                ~{expectedTotal} pts
              </span>
            </div>

            {captain || viceCaptain ? (
              <div className="grid grid-cols-2 gap-2.5">
                {captain && (
                  <div className="p-2.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 space-y-0.5">
                    <p className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                      <Star className="w-3 h-3" aria-hidden="true" />
                      Captain (2x pts)
                    </p>
                    <p className="text-xs font-display font-bold text-slate-900 dark:text-white truncate">
                      {captain.name}
                    </p>
                    <p className="text-[11px] font-mono-num text-slate-600 dark:text-slate-300">
                      ~{(metricsById[captain.id]?.projectedFP || 0) * 2} pts (2x)
                    </p>
                  </div>
                )}

                {viceCaptain && (
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-0.5">
                    <p className="text-[10px] font-bold text-slate-600 dark:text-slate-300">
                      Vice-Captain (1.5x pts)
                    </p>
                    <p className="text-xs font-display font-bold text-slate-900 dark:text-white truncate">
                      {viceCaptain.name}
                    </p>
                    <p className="text-[11px] font-mono-num text-slate-600 dark:text-slate-300">
                      ~{Math.round((metricsById[viceCaptain.id]?.projectedFP || 0) * 1.5)} pts (1.5x)
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Pick players or click Auto-suggest best XI to set your Captain &amp; Vice-Captain.
              </p>
            )}
          </div>

          {/* Dream Squad Rules Checklist */}
          <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-display font-bold text-slate-900 dark:text-white">
                Dream Team Rules
              </h2>
              <span
                className={`text-[11px] font-bold ${
                  validation.isValid
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {validation.isValid ? 'Valid Dream Team' : 'Needs Players'}
              </span>
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-1.5 text-[11px]">
              {validation.rules.map((rule) => (
                <li
                  key={rule.id}
                  className="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-800/70 last:border-b-0"
                >
                  <span className="inline-flex items-center gap-1.5 text-slate-700 dark:text-slate-200">
                    {rule.met ? (
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertCircle
                        className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0"
                        aria-hidden="true"
                      />
                    )}
                    <span>{rule.label}</span>
                  </span>
                  <span
                    className={`font-mono-num font-bold ${
                      rule.met
                        ? 'text-slate-900 dark:text-white'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {rule.value}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>
        </Reveal>

        {/* Right: Swap Chooser + Pitch Preview OR Squad Picker List (7 cols) */}
        <section className="lg:col-span-7 space-y-3">
          {/* Inline 1-Click Swap Chooser */}
          {swapPanelData && (
            <div
              key={`${swapPanelData.mode}-${swapPanelData.anchor.id}`}
              role="region"
              aria-label="Swap player chooser"
              className="cp-panel-enter p-3.5 rounded-xl bg-emerald-50/90 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-700 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-display font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <ArrowLeftRight className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                    {swapPanelData.mode === 'replace-out'
                      ? `Replace ${swapPanelData.anchor.name} (${swapPanelData.anchor.role}, ${swapPanelData.anchor.creditValue} Cr) with:`
                      : `Choose who to replace with ${swapPanelData.anchor.name} (${swapPanelData.anchor.role}, ${swapPanelData.anchor.creditValue} Cr):`}
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    Valid same-role swaps appear first. Tap any player below to swap immediately.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSwapMode(null)}
                  aria-label="Cancel swap"
                  className="cp-btn px-2 py-1 rounded-md text-[11px] font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 inline-flex items-center gap-1"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                  <span>Cancel</span>
                </button>
              </div>

              {swapPanelData.options.length === 0 ? (
                <p className="text-[11px] text-slate-600 dark:text-slate-300 py-2">
                  No players available to swap.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-0.5">
                  {swapPanelData.options.map((opt) => {
                    const m = metricsById[opt.player.id];
                    return (
                      <button
                        key={opt.player.id}
                        type="button"
                        onClick={() => performSwap(opt.outId, opt.inId)}
                        className={`cp-btn cp-card-interactive p-2.5 rounded-lg border text-left flex items-center justify-between gap-2 ${
                          opt.isValid
                            ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-500'
                            : 'bg-white/75 dark:bg-slate-900/75 border-amber-300/70 dark:border-amber-800/70 hover:border-amber-500'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-display font-bold text-slate-900 dark:text-white truncate">
                            {opt.player.name}
                          </p>
                          <p className="text-[10px] font-mono-num text-slate-500 dark:text-slate-400">
                            {opt.player.teamId} · {opt.player.role} · {opt.player.creditValue} Cr · ~{m.projectedFP}p
                          </p>
                          <p
                            className={`text-[10px] font-medium ${
                              opt.isValid
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-amber-700 dark:text-amber-400'
                            }`}
                          >
                            {opt.ruleNote}
                          </p>
                        </div>

                        <div className="text-right shrink-0 space-y-0.5">
                          <span className="block text-[10px] font-mono-num font-bold text-slate-700 dark:text-slate-200">
                            {opt.creditDiff > 0 ? `+${opt.creditDiff}` : opt.creditDiff} Cr
                          </span>
                          <span
                            className={`block text-[10px] font-mono-num font-bold ${
                              opt.ptsDiff >= 0
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {opt.ptsDiff > 0 ? `+${opt.ptsDiff}` : opt.ptsDiff} pts
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div key={viewMode} className="space-y-3">
          {viewMode === 'pitch' ? (
            <Reveal key="pitch-preview" fx="zoom" index={0}>
            <div className="p-4 rounded-xl bg-emerald-800 dark:bg-emerald-950 border border-emerald-700 dark:border-emerald-800 text-white space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-emerald-700/80">
                <div>
                  <h2 className="text-sm font-display font-bold">
                    Ground Preview ({selectedPlayers.length}/11)
                  </h2>
                  <p className="text-[11px] text-emerald-100/80">
                    Tap C/VC for multipliers, Keep to pin, or Swap to replace any player
                  </p>
                </div>
                <span className="text-xs font-mono-num font-bold text-emerald-100">
                  ~{expectedTotal} Expected Pts
                </span>
              </div>

              {selectedPlayers.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <p className="text-xs text-emerald-100">
                    No players selected yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => applyStrategyAndSuggest(strategy)}
                    className="px-3 py-1.5 rounded-lg bg-white text-emerald-900 text-xs font-semibold"
                  >
                    Auto-suggest best XI
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {ROLE_GROUPS.map((group) => {
                    const groupPlayers = selectedPlayers.filter((p) => p.role === group.role);
                    return (
                      <div key={group.role} className="space-y-2">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200 text-center">
                          {group.title} ({groupPlayers.length})
                        </p>
                        <div className="flex flex-wrap justify-center gap-2.5">
                          {groupPlayers.map((p, idx) => {
                            const m = metricsById[p.id];
                            const isCap = captain?.id === p.id;
                            const isVC = viceCaptain?.id === p.id;
                            const isLocked = lockedIds.includes(p.id);
                            const shortName =
                              p.name.split(' ').length > 1
                                ? `${p.name.split(' ')[0][0]}. ${p.name.split(' ').slice(1).join(' ')}`
                                : p.name;
                            return (
                              <Reveal key={p.id} fx="zoom" index={idx % 4}>
                              <div
                                className="cp-card-interactive w-40 p-2 rounded-lg bg-slate-900/85 border border-emerald-500/40 text-center space-y-1.5 relative"
                              >
                                {(isCap || isVC) && (
                                  <span
                                    className={`absolute -top-2 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                      isCap
                                        ? 'bg-amber-400 text-slate-950'
                                        : 'bg-slate-200 text-slate-900'
                                    }`}
                                  >
                                    {isCap ? 'C (2x)' : 'VC (1.5x)'}
                                  </span>
                                )}
                                <div className="flex justify-center pt-1">
                                  <PlayerAvatar name={p.name} teamId={p.teamId} size="sm" />
                                </div>
                                <div>
                                  <p className="text-[11px] font-bold text-white truncate">
                                    {shortName}
                                  </p>
                                  <p className="text-[10px] text-emerald-200 font-mono-num whitespace-nowrap">
                                    {p.teamId} · {p.creditValue} Cr · ~{m.projectedFP}p
                                  </p>
                                </div>
                                <div className="flex items-center justify-center gap-1 pt-0.5 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => handleSetCaptain(p.id)}
                                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                      isCap
                                        ? 'bg-amber-400 text-slate-950'
                                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                                    }`}
                                  >
                                    C
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleSetViceCaptain(p.id)}
                                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                      isVC
                                        ? 'bg-slate-200 text-slate-900'
                                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                                    }`}
                                  >
                                    VC
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => toggleLock(p.id)}
                                    aria-label={isLocked ? `Unkeep ${p.name}` : `Keep ${p.name}`}
                                    title="Pin player so Auto-suggest keeps them"
                                    className={`px-1.5 py-0.5 rounded text-[9px] font-semibold inline-flex items-center gap-0.5 ${
                                      isLocked
                                        ? 'bg-emerald-500 text-slate-950'
                                        : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                                    }`}
                                  >
                                    <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSwapMode({ type: 'replace-out', playerId: p.id })
                                    }
                                    aria-label={`Swap ${p.name}`}
                                    className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-slate-800 text-emerald-200 hover:bg-slate-700"
                                  >
                                    Swap
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => togglePlayer(p.id)}
                                    aria-label={`Remove ${p.name}`}
                                    className="px-1.5 py-0.5 rounded text-[9px] font-semibold bg-rose-900/70 text-rose-200 hover:bg-rose-800"
                                  >
                                    ×
                                  </button>
                                </div>
                              </div>
                              </Reveal>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            </Reveal>
          ) : (
            <>
              {/* Squad Filters & Search */}
              <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                    {[
                      { id: 'all' as const, label: `All (${squadPlayers.length})` },
                      { id: 'selected' as const, label: `My XI (${selectedPlayers.length})` },
                      { id: 'bench' as const, label: `Bench (${benchPlayers.length})` },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setStatusFilter(tab.id)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap transition-colors ${
                          statusFilter === tab.id
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative flex-1 min-w-[150px] max-w-xs">
                    <Search
                      className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search player..."
                      aria-label="Search squad players"
                      className="w-full h-8 pl-8 pr-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-2 focus:outline-emerald-600"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label="Clear search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="inline-flex p-0.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                    {[
                      { id: 'ALL', label: 'Both Teams' },
                      { id: match.teamA, label: teamA.shortName },
                      { id: match.teamB, label: teamB.shortName },
                    ].map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setTeamFilter(t.id)}
                        className={`px-2.5 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap transition-colors ${
                          teamFilter === t.id
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {ROLE_FILTERS.map((role) => (
                      <button
                        key={role}
                        type="button"
                        onClick={() => setRoleFilter(role)}
                        className={`px-2 py-1 text-[11px] font-semibold rounded-md whitespace-nowrap transition-colors ${
                          roleFilter === role
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        {role === 'Wicketkeeper' ? 'WK' : role === 'All-rounder' ? 'AR' : role}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Player Selection List */}
              <div className="space-y-2">
                {filteredSquad.length === 0 ? (
                  <div className="p-6 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center space-y-2">
                    <p className="text-xs text-slate-600 dark:text-slate-300">
                      No players match your current filters.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setStatusFilter('all');
                        setTeamFilter('ALL');
                        setRoleFilter('All');
                        setSearchQuery('');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  filteredSquad.map((player, index) => {
                    const isSelected = selectedIds.includes(player.id);
                    const isLocked = lockedIds.includes(player.id);
                    const metrics = metricsById[player.id];
                    const isCap = captain?.id === player.id;
                    const isVC = viceCaptain?.id === player.id;
                    const isSwapSource = swapMode?.playerId === player.id;
                    const teamFull = selectedIds.length >= 11;

                    return (
                      <Reveal
                        key={player.id}
                        fx={index % 2 === 0 ? 'left' : 'right'}
                        index={index % 2}
                      >
                      <div
                        className={`cp-card-interactive p-3 rounded-xl border space-y-2 ${
                          isSwapSource
                            ? 'bg-emerald-100/70 dark:bg-emerald-950/60 border-emerald-500'
                            : isSelected
                            ? 'bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-500/70'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5">
                          <div className="flex items-start gap-2.5 min-w-0 flex-1">
                            <PlayerAvatar name={player.name} teamId={player.teamId} size="sm" />
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                <p className="text-xs font-display font-bold text-slate-900 dark:text-white">
                                  {player.name}
                                </p>
                                <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                                  · {metrics.dreamTag}
                                </span>
                                {isCap && (
                                  <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400">
                                    · Captain (2x)
                                  </span>
                                )}
                                {isVC && (
                                  <span className="text-[10px] font-bold text-slate-700 dark:text-slate-300">
                                    · VC (1.5x)
                                  </span>
                                )}
                                {isSelected && isLocked && (
                                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                                    · Kept
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                                {player.teamId} · {player.role} · {player.creditValue} Cr · {metrics.valuePerCredit} pts/Cr
                              </p>
                              <p className="text-[11px] text-slate-600 dark:text-slate-300">
                                {metrics.reasons.slice(0, 2).join(' · ')}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                            <div className="text-left sm:text-right">
                              <p className="text-sm font-display font-extrabold font-mono-num text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                                ~{metrics.projectedFP} pts
                              </p>
                              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono-num whitespace-nowrap">
                                Rating {metrics.pickScore}/100
                              </p>
                            </div>

                            <FormBadge tier={metrics.formTier} label={metrics.formLabel} />

                            {isSelected ? (
                              <button
                                type="button"
                                onClick={() => togglePlayer(player.id)}
                                aria-label={`Remove ${player.name} from Dream Team`}
                                className="cp-btn px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90"
                              >
                                Remove
                              </button>
                            ) : teamFull ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setSwapMode(
                                    isSwapSource ? null : { type: 'bring-in', playerId: player.id }
                                  )
                                }
                                aria-label={`Swap ${player.name} into Dream Team`}
                                className="cp-btn px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap bg-emerald-600 hover:bg-emerald-700 text-white inline-flex items-center gap-1"
                              >
                                <ArrowLeftRight className="w-3 h-3" aria-hidden="true" />
                                <span>Swap In</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => togglePlayer(player.id)}
                                aria-label={`Add ${player.name} to Dream Team`}
                                className="cp-btn px-3 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap bg-emerald-600 hover:bg-emerald-700 text-white"
                              >
                                Add
                              </button>
                            )}
                          </div>
                        </div>

                        {isSelected && (
                          <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-900/50 flex flex-wrap items-center justify-between gap-2">
                            <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                              Customize pick:
                            </span>
                            <div className="inline-flex flex-wrap items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleSetCaptain(player.id)}
                                aria-label={`Make ${player.name} Captain`}
                                className={`cp-btn px-2 py-1 rounded text-[10px] font-bold ${
                                  isCap
                                    ? 'bg-amber-500 text-slate-950'
                                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-amber-100 dark:hover:bg-amber-900/50'
                                }`}
                              >
                                C (2x)
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSetViceCaptain(player.id)}
                                aria-label={`Make ${player.name} Vice-Captain`}
                                className={`cp-btn px-2 py-1 rounded text-[10px] font-bold ${
                                  isVC
                                    ? 'bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900'
                                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                                }`}
                              >
                                VC (1.5x)
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleLock(player.id)}
                                aria-label={
                                  isLocked
                                    ? `Unlock ${player.name}`
                                    : `Keep ${player.name} during Auto-suggest`
                                }
                                title="Pin player so Auto-suggest keeps them"
                                className={`cp-btn px-2 py-1 rounded text-[10px] font-semibold inline-flex items-center gap-1 ${
                                  isLocked
                                    ? 'bg-emerald-600 text-white'
                                    : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700'
                                }`}
                              >
                                <Lock className="w-2.5 h-2.5" aria-hidden="true" />
                                <span>{isLocked ? 'Kept' : 'Keep'}</span>
                              </button>
                              {benchPlayers.length > 0 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSwapMode(
                                      isSwapSource
                                        ? null
                                        : { type: 'replace-out', playerId: player.id }
                                    )
                                  }
                                  aria-label={`Swap ${player.name} with a bench player`}
                                  className="cp-btn px-2 py-1 rounded text-[10px] font-semibold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 inline-flex items-center gap-1"
                                >
                                  <ArrowLeftRight className="w-2.5 h-2.5" aria-hidden="true" />
                                  <span>Swap</span>
                                </button>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      </Reveal>
                    );
                  })
                )}
              </div>
            </>
          )}
          </div>
        </section>
      </div>
    </div>
  );
}
