import Reveal from './Reveal';

const GUIDE_ITEMS = [
  {
    title: '1. Demo Players & Matches',
    body: 'Right now, the website uses sample stats for 36 players across 6 teams and 8 stadiums. T20, ODI, and Test records are kept completely separate so formats never mix together.',
  },
  {
    title: '2. Projected Dream Points & Value',
    body: 'Every player gets a 0–100 Match Rating and an estimated Dream score based on their last 10 games (newest games count more), ground record, opponent record, and points earned per 1 Credit.',
  },
  {
    title: '3. Fair Ground & Opponent Checks',
    body: 'If a player has played fewer than 3 matches at a stadium or against a team, CricPick blends that small record with their normal overall average so one lucky or unlucky game does not mislead you.',
  },
  {
    title: '4. Pitch & Live Weather Check',
    body: 'Match pages check live temperature, humidity, wind, and rain chances for the stadium and give you a quick toss and role guide—so you know whether to back batters, fast bowlers, or spinners.',
  },
];

export default function HowItWorksPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <Reveal fx="up" index={0}>
        <section className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
          <p className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
            Simple Guide
          </p>
          <h1 className="text-lg sm:text-xl font-display font-extrabold text-slate-900 dark:text-white">
            How CricPick Helps You Pick Your Dream Team
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            CricPick helps everyday cricket fans compare players, spot budget value picks, and choose a balanced 11-player Dream squad without confusing jargon.
          </p>
        </section>
      </Reveal>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {GUIDE_ITEMS.map((item, idx) => (
          <Reveal key={item.title} fx="up" index={idx}>
            <section className="cp-card-interactive h-full p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
              <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                {item.title}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.body}
              </p>
            </section>
          </Reveal>
        ))}
      </div>

      <Reveal fx="up" index={0}>
        <section className="cp-card-interactive p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1.5">
          <h2 className="text-sm font-display font-bold text-slate-900 dark:text-white">
            5. Dream Team Rules, Custom Edits &amp; Preview
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Pick a team style (Balanced, Batting Heavy, Bowling Heavy, or Credit Saver) and click <strong>Auto-suggest best XI</strong>, or pick your own players first and click <strong>Auto-fill remaining</strong>. Use <strong>Keep</strong> to pin favorites and <strong>Swap</strong> to trade players in 1 tap while staying within 100 credits and squad rules.
          </p>
        </section>
      </Reveal>
    </div>
  );
}
