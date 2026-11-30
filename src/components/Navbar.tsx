import { Sun, Moon } from 'lucide-react';

export type PageId = 'home' | 'profile' | 'compare' | 'match' | 'dreamteam' | 'howitworks';

interface NavbarProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

const NAV_ITEMS: { id: PageId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'match', label: 'Matches & Weather' },
  { id: 'dreamteam', label: 'Pick Dream Team' },
  { id: 'profile', label: 'Players' },
  { id: 'compare', label: 'Compare' },
  { id: 'howitworks', label: 'How It Works' },
];

export default function Navbar({
  activePage,
  onNavigate,
  theme,
  onToggleTheme,
}: NavbarProps) {
  return (
    <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200">
      <div className="max-w-5xl mx-auto px-4 h-12 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="cp-btn text-base font-display font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-600 rounded"
        >
          CricPick
        </button>

        {/* Zone 2: Clean single-line website navigation links (desktop) */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-5">
          {NAV_ITEMS.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`cp-btn relative py-1 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-2 focus-visible:outline-emerald-600 ${
                  active
                    ? 'border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300 dark:text-slate-300 dark:hover:text-white dark:hover:border-slate-700'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme Toggle */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="cp-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-medium whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-emerald-600"
          >
            {theme === 'dark' ? (
              <>
                <Sun key="sun" className="w-3.5 h-3.5 text-amber-400 cp-icon-pop" aria-hidden="true" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon key="moon" className="w-3.5 h-3.5 text-slate-600 cp-icon-pop" aria-hidden="true" />
                <span>Dark</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Website Horizontal Link Strip (replaces pinned mobile app bottom bar) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 overflow-x-auto transition-colors duration-200"
      >
        <div className="max-w-5xl mx-auto px-3 flex items-center gap-4 h-10">
          {NAV_ITEMS.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`cp-btn py-1.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 ${
                  active
                    ? 'border-emerald-600 text-emerald-700 dark:border-emerald-400 dark:text-emerald-400'
                    : 'border-transparent text-slate-600 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
