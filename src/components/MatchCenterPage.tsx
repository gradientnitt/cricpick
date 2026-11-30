import { useEffect, useState } from 'react';
import {
  CloudRain,
  Droplets,
  MapPin,
  RefreshCw,
  Thermometer,
  Trophy,
  Wind,
  AlertTriangle,
} from 'lucide-react';
import { MATCHES, PLAYERS, getMatchById, getTeamById, getVenueById } from '../data';
import { assessDewRisk, fetchVenueWeather } from '../weather';
import { buildDreamCheatSheet, calculatePlayerMetrics, derivePitchProfile } from '../scoring';
import PlayerAvatar from './PlayerAvatar';
import FormBadge from './FormBadge';
import TooltipInfo from './TooltipInfo';
import Reveal from './Reveal';

interface WeatherState {
  loading: boolean;
  error: string | null;
  data: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    rainProbability: number;
    fetchedAt: string;
  } | null;
}

interface MatchCenterPageProps {
  selectedMatchId: string;
  onSelectMatch: (matchId: string) => void;
  onOpenDreamTeam: (matchId: string) => void;
  onSelectPlayer: (playerId: string) => void;
  onWeatherResolved?: (
    venueId: string,
    context: { dewLevel: string; rainProbability: number }
  ) => void;
}

export default function MatchCenterPage({
  selectedMatchId,
  onSelectMatch,
  onOpenDreamTeam,
  onSelectPlayer,
  onWeatherResolved,
}: MatchCenterPageProps) {
  const match = getMatchById(selectedMatchId);
  const teamA = getTeamById(match.teamA);
  const teamB = getTeamById(match.teamB);
  const venue = getVenueById(match.venueId);
  const pitchProfile = derivePitchProfile(venue, match.format);

  const [weather, setWeather] = useState<WeatherState>({
    loading: true,
    error: null,
    data: null,
  });
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setWeather({ loading: true, error: null, data: null });

    fetchVenueWeather(venue.latitude, venue.longitude).then((res) => {
      if (cancelled) return;
      if (res.ok && res.data) {
        setWeather({ loading: false, error: null, data: res.data });
        const dew = assessDewRisk(res.data.temperature, res.data.humidity);
        onWeatherResolved?.(venue.id, {
          dewLevel: dew.level,
          rainProbability: res.data.rainProbability,
        });
      } else {
        setWeather({
          loading: false,
          error:
            res.error ||
            'Could not load live weather right now. Showing normal ground stats below.',
          data: null,
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [venue.id, venue.latitude, venue.longitude, reloadTick]);

  const dew = weather.data
    ? assessDewRisk(weather.data.temperature, weather.data.humidity)
    : null;

  const weatherContext =
    weather.data && dew
      ? { dewLevel: dew.level, rainProbability: weather.data.rainProbability }
      : {};

  const cheatSheet = buildDreamCheatSheet(pitchProfile, dew?.level || 'Low');

  const topWatchlist = PLAYERS.filter(
    (p) => p.teamId === match.teamA || p.teamId === match.teamB
  )
    .map((p) => {
      const opp = p.teamId === match.teamA ? match.teamB : match.teamA;
      return {
        player: p,
        metrics: calculatePlayerMetrics(p, match.format, venue, opp, weatherContext),
      };
    })
    .sort((a, b) => b.metrics.projectedFP - a.metrics.projectedFP)
    .slice(0, 4);

  const dewGaugeStyles =
    dew?.level === 'High'
      ? {
          badge:
            'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
          bar: 'bg-rose-500 w-full',
        }
      : dew?.level === 'Medium'
      ? {
          badge:
            'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
          bar: 'bg-amber-500 w-2/3',
        }
      : {
          badge:
            'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
          bar: 'bg-emerald-500 w-1/3',
        };

  return (
    <div className="space-y-5">
      {/* Match Selector Header */}
      <Reveal key={`match-header-${match.id}`} fx="up">
        <section className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
              {match.label} · {match.format} · {match.dateTime}
            </p>
            <h1 className="text-lg sm:text-xl font-display font-extrabold text-slate-900 dark:text-white">
              {teamA.name} vs {teamB.name}
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              {venue.name}, {venue.city} ({venue.country})
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5 shrink-0">
            <div className="space-y-1">
              <label
                htmlFor="match-center-select"
                className="block text-[11px] font-medium text-slate-600 dark:text-slate-300"
              >
                Choose match
              </label>
              <select
                id="match-center-select"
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
              onClick={() => onOpenDreamTeam(match.id)}
              className="cp-btn h-9 px-3.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pick Dream Team</span>
            </button>
          </div>
        </section>
      </Reveal>

      <div key={match.id} className="space-y-5">
        {/* Venue Profile + Live Weather & Dew Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Ground & Pitch Profile (6 cols) */}
          <Reveal fx="left" index={0} className="lg:col-span-6 flex">
            <section className="w-full p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 flex flex-col justify-between">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                      Ground &amp; Pitch Report
                    </h2>
                    <TooltipInfo
                      label="What the Pitch Means"
                      explanation="Shown from typical first-innings scores and whether fast or spin bowlers take more wickets at this ground."
                    />
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-900 dark:text-white">
                    {pitchProfile.label}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {pitchProfile.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Typical 1st-Innings Total ({match.format})
                  </p>
                  <p className="text-xl sm:text-2xl font-display font-extrabold font-mono-num text-slate-900 dark:text-white mt-0.5">
                    {pitchProfile.stats.avgFirstInningsScore}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Teams Chasing Win
                  </p>
                  <p className="text-xl sm:text-2xl font-display font-extrabold font-mono-num text-slate-900 dark:text-white mt-0.5">
                    {pitchProfile.stats.chaseWinPct}%
                  </p>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] font-semibold">
                  <span className="text-slate-700 dark:text-slate-200 font-mono-num">
                    Fast Bowler Wickets: {pitchProfile.stats.paceWicketsPct}%
                  </span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-mono-num">
                    Spin Bowler Wickets: {pitchProfile.stats.spinWicketsPct}%
                  </span>
                </div>
                <div
                  className="h-2.5 rounded-full bg-emerald-100 dark:bg-emerald-950 overflow-hidden flex"
                  role="img"
                  aria-label={`Fast bowlers ${pitchProfile.stats.paceWicketsPct} percent versus Spinners ${pitchProfile.stats.spinWicketsPct} percent`}
                >
                  <div
                    style={{ width: `${pitchProfile.stats.paceWicketsPct}%` }}
                    className="cp-bar-smooth bg-slate-700 dark:bg-slate-300 h-full"
                  />
                  <div
                    style={{ width: `${pitchProfile.stats.spinWicketsPct}%` }}
                    className="cp-bar-smooth bg-emerald-600 dark:bg-emerald-500 h-full"
                  />
                </div>
              </div>
            </section>
          </Reveal>

          {/* Live Weather + Dew Check (6 cols) */}
          <Reveal fx="right" index={1} className="lg:col-span-6 flex">
            <section className="w-full p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                    Live Stadium Weather &amp; Dew
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Current conditions in {venue.city}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setReloadTick((n) => n + 1)}
                  aria-label="Refresh live weather"
                  className="cp-btn inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <RefreshCw
                    className={`w-3 h-3 ${weather.loading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span>Refresh</span>
                </button>
              </div>

              {weather.loading && (
                <div className="space-y-3 animate-pulse" aria-busy="true" aria-label="Loading live weather">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="h-14 rounded-lg bg-slate-100 dark:bg-slate-800" />
                    ))}
                  </div>
                  <div className="h-16 rounded-lg bg-slate-100 dark:bg-slate-800" />
                </div>
              )}

              {!weather.loading && weather.error && (
                <div
                  role="alert"
                  className="cp-panel-enter p-3.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 space-y-2.5"
                >
                  <div className="flex items-start gap-2 text-amber-900 dark:text-amber-200">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="space-y-0.5">
                      <p className="text-xs font-semibold">Live weather unavailable</p>
                      <p className="text-[11px] leading-relaxed opacity-90">{weather.error}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setReloadTick((n) => n + 1)}
                    className="cp-btn px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-[11px] font-semibold"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {!weather.loading && weather.data && dew && (
                <div className="cp-panel-enter space-y-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70">
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <Thermometer className="w-3 h-3" aria-hidden="true" />
                        <span>Temp</span>
                      </div>
                      <p className="text-base font-display font-bold font-mono-num text-slate-900 dark:text-white mt-0.5">
                        {weather.data.temperature}°C
                      </p>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70">
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <Droplets className="w-3 h-3" aria-hidden="true" />
                        <span>Humidity</span>
                      </div>
                      <p className="text-base font-display font-bold font-mono-num text-slate-900 dark:text-white mt-0.5">
                        {weather.data.humidity}%
                      </p>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70">
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <Wind className="w-3 h-3" aria-hidden="true" />
                        <span>Wind</span>
                      </div>
                      <p className="text-base font-display font-bold font-mono-num text-slate-900 dark:text-white mt-0.5">
                        {weather.data.windSpeed} km/h
                      </p>
                    </div>

                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/70">
                      <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                        <CloudRain className="w-3 h-3" aria-hidden="true" />
                        <span>Rain Chance</span>
                      </div>
                      <p className="text-base font-display font-bold font-mono-num text-slate-900 dark:text-white mt-0.5">
                        {weather.data.rainProbability}%
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        <span className="text-xs font-display font-bold text-slate-900 dark:text-white">
                          Evening Dew Check
                        </span>
                        <TooltipInfo
                          label="Evening Dew Check"
                          explanation="Checks tonight's temperature and humidity to see if the grass may get wet under lights."
                        />
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md border text-[11px] font-bold ${dewGaugeStyles.badge}`}
                      >
                        {dew.level} Dew Risk
                      </span>
                    </div>

                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className={`cp-bar-smooth h-full rounded-full ${dewGaugeStyles.bar}`} />
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Checked from tonight&apos;s temperature and humidity
                    </p>

                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      {dew.explanation}
                    </p>
                  </div>
                </div>
              )}
            </section>
          </Reveal>
        </div>

        {/* Dream Pitch & Toss Cheat Sheet */}
        <Reveal fx="zoom" index={0}>
          <section className="p-4 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 space-y-2.5">
            <h2 className="text-xs font-display font-bold text-emerald-900 dark:text-emerald-300">
              Dream Pitch &amp; Toss Guide for This Match
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div className="space-y-0.5">
                <p className="font-semibold text-slate-900 dark:text-white">Who to pick more</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {cheatSheet.stackTip}
                </p>
              </div>
              <div className="space-y-0.5">
                <p className="font-semibold text-slate-900 dark:text-white">Toss tip</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {cheatSheet.tossTip}
                </p>
              </div>
              <div className="space-y-0.5">
                <p className="font-semibold text-slate-900 dark:text-white">Best Captain / VC roles</p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  {cheatSheet.captainRoles}
                </p>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Match Players to Watch */}
        <section className="space-y-3">
          <Reveal fx="up">
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
              Top Dream Picks for This Match
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Projected Dream points include {venue.city} pitch tendencies and today&apos;s weather.
            </p>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {topWatchlist.map(({ player, metrics }, index) => (
              <Reveal key={player.id} fx="up" index={index}>
                <button
                  type="button"
                  onClick={() => onSelectPlayer(player.id)}
                  className="cp-card-interactive w-full h-full text-left p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <PlayerAvatar name={player.name} teamId={player.teamId} size="sm" />
                      <div className="min-w-0">
                        <p className="text-xs font-display font-bold text-slate-900 dark:text-white truncate">
                          {player.name}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono-num">
                          {player.teamId} · {player.role} · {player.creditValue} Cr
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-base font-display font-extrabold font-mono-num text-emerald-700 dark:text-emerald-400">
                        ~{metrics.projectedFP}
                      </span>
                      <p className="text-[10px] text-slate-400">Pts</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <FormBadge tier={metrics.formTier} label={metrics.formLabel} />
                    <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400">
                      {index === 0 ? 'Top C Choice' : index === 1 ? 'Top VC Choice' : metrics.dreamTag}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                    {metrics.reasons[0]}
                  </p>
                </button>
              </Reveal>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
