import { ArrowRight, Calendar, MapPin, TrendingUp, Trophy } from 'lucide-react';
import { FORMATS, MATCHES, PLAYERS, getTeamById, getVenueById } from '../data';
import { calculatePlayerMetrics, derivePitchProfile } from '../scoring';
import PlayerAvatar from './PlayerAvatar';
import FormBadge from './FormBadge';
import TooltipInfo from './TooltipInfo';
import Reveal from './Reveal';

interface HomePageProps {
  format: string;
  onFormatChange: (format: string) => void;
  onSelectPlayer: (playerId: string) => void;
  onOpenMatch: (matchId: string) => void;
  onOpenDreamTeam: (matchId: string) => void;
  onOpenHowItWorks: () => void;
}

export default function HomePage({
  format,
  onFormatChange,
  onSelectPlayer,
  onOpenMatch,
  onOpenDreamTeam,
  onOpenHowItWorks,
}: HomePageProps) {
  const formatMatches = MATCHES.filter((m) => m.format === format);
  const otherMatches = MATCHES.filter((m) => m.format !== format);

  const rankedPlayers = PLAYERS.map((player) => {
    const defaultVenue = getVenueById('wankhede');
    const metrics = calculatePlayerMetrics(player, format, defaultVenue, null, {});
    return { player, metrics };
  })
    .sort((a, b) => b.metrics.projectedFP - a.metrics.projectedFP)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Compact Website Hero & Format Selector */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5 max-w-xl">
          <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
            Dream Team Helper · Sample Players &amp; Matches
          </p>
          <Reveal fx="up">
            <h1 className="text-xl sm:text-2xl font-display font-extrabold tracking-tight text-slate-900 dark:text-white text-balance">
              Pick smarter players for your Dream team.
            </h1>
          </Reveal>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Check who is scoring fantasy points, see how the pitch and weather look, and build a balanced 100-credit XI.{' '}
            <button
              type="button"
              onClick={onOpenHowItWorks}
              className="font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              How it works
            </button>
          </p>
        </div>

        {/* Format Selector */}
        <div className="flex flex-col items-start md:items-end gap-1 shrink-0">
          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Match Format
          </span>
          <div
            role="group"
            aria-label="Select cricket format"
            className="inline-flex p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
          >
            {FORMATS.map((fmt) => {
              const active = format === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => onFormatChange(fmt)}
                  aria-pressed={active}
                  className={`cp-btn px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {fmt}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Upcoming Matches (7 cols) */}
        <section className="lg:col-span-7 space-y-3">
          <Reveal key={`heading-matches-${format}`} fx="up">
            <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
              Upcoming {format} Matches
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Open a match for pitch &amp; toss tips, or jump straight into building your Dream team
            </p>
          </Reveal>

          <div key={`matches-${format}`} className="space-y-2.5">
            {formatMatches.map((match, idx) => {
              const teamA = getTeamById(match.teamA);
              const teamB = getTeamById(match.teamB);
              const venue = getVenueById(match.venueId);
              const pitch = derivePitchProfile(venue, match.format);

              return (
                <Reveal key={`${format}-${match.id}`} fx="up" index={idx}>
                  <article className="cp-card-interactive p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/50 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          {match.label} · {match.format}
                        </p>
                        <h3 className="text-base font-display font-bold text-slate-900 dark:text-white">
                          {teamA.name} vs {teamB.name}
                        </h3>
                      </div>
                      <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        {pitch.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        {venue.name}, {venue.city}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono-num">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                        {match.dateTime}
                      </span>
                    </div>

                    <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenDreamTeam(match.id)}
                        className="cp-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold whitespace-nowrap"
                      >
                        <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Pick Dream Team</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenMatch(match.id)}
                        className="cp-btn group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-semibold whitespace-nowrap"
                      >
                        <span>Pitch &amp; Weather</span>
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          <div className="pt-1 space-y-2">
            <Reveal fx="up">
              <h3 className="text-xs font-display font-semibold text-slate-600 dark:text-slate-300">
                Other Upcoming Matches
              </h3>
            </Reveal>
            <div key={`other-${format}`} className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {otherMatches.map((match, idx) => {
                const venue = getVenueById(match.venueId);
                return (
                  <Reveal key={`${format}-${match.id}`} fx="up" index={idx}>
                    <button
                      type="button"
                      onClick={() => onOpenDreamTeam(match.id)}
                      className="cp-card-interactive w-full text-left p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-500/60"
                    >
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        {match.format} · {venue.city}
                      </p>
                      <p className="text-xs font-display font-bold text-slate-900 dark:text-white mt-0.5">
                        {match.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono-num">
                        {match.dateTime}
                      </p>
                    </button>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Top 5 Dream Picks (5 cols) */}
        <section className="lg:col-span-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Reveal key={`heading-picks-${format}`} fx="up">
              <div className="flex items-center gap-1">
                <h2 className="text-base font-display font-bold text-slate-900 dark:text-white">
                  Top Dream Picks ({format})
                </h2>
                <TooltipInfo
                  label="Dream Projected Points"
                  explanation="Estimated fantasy points from their last 10 games and current form. Higher points at lower credits give great value."
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Highest projected {format} fantasy scorers (demo data)
              </p>
            </Reveal>
            <TrendingUp className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          </div>

          <div
            key={`top-${format}`}
            className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden"
          >
            {rankedPlayers.map(({ player, metrics }, index) => (
              <Reveal
                key={`${format}-${player.id}`}
                fx={index % 2 === 0 ? 'left' : 'right'}
                index={index}
              >
                <button
                  type="button"
                  onClick={() => onSelectPlayer(player.id)}
                  className="cp-btn w-full text-left px-3.5 py-3 flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/60 focus-visible:outline-2 focus-visible:outline-emerald-600"
                >
                  <span className="w-4 text-[11px] font-mono-num font-bold text-slate-400 dark:text-slate-500 shrink-0">
                    {index + 1}.
                  </span>
                  <PlayerAvatar name={player.name} teamId={player.teamId} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-display font-bold text-slate-900 dark:text-white truncate">
                        {player.name}
                      </p>
                      <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-400 shrink-0">
                        {metrics.dreamTag}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate font-mono-num">
                      {player.teamId} · {player.creditValue} Cr · ~{metrics.projectedFP} pts
                    </p>
                  </div>
                  <div className="shrink-0">
                    <FormBadge
                      tier={metrics.formTier}
                      label={metrics.formLabel}
                      score={metrics.recentForm}
                    />
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
