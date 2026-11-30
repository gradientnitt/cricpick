import { useEffect, useState } from 'react';
import { MATCHES, PLAYERS } from './data';
import Navbar, { PageId } from './components/Navbar';
import HomePage from './components/HomePage';
import PlayerProfilePage from './components/PlayerProfilePage';
import ComparePage from './components/ComparePage';
import MatchCenterPage from './components/MatchCenterPage';
import DreamTeamPage from './components/DreamTeamPage';
import HowItWorksPage from './components/HowItWorksPage';
import Reveal from './components/Reveal';
import ScrollProgressBar from './components/ScrollProgressBar';

export default function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [format, setFormat] = useState<string>('T20');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(PLAYERS[1].id);
  const [selectedMatchId, setSelectedMatchId] = useState<string>(MATCHES[0].id);
  const [weatherContextByVenue, setWeatherContextByVenue] = useState<
    Record<string, { dewLevel: string; rainProbability: number }>
  >({});

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('cricpick-theme');
      if (saved === 'dark' || saved === 'light') return saved;
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('cricpick-theme', theme);
  }, [theme]);

  function navigateTo(page: PageId) {
    setActivePage(page);
    if (typeof window !== 'undefined' && window.scrollY > 40) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function handleSelectPlayer(playerId: string) {
    setSelectedPlayerId(playerId);
    navigateTo('profile');
  }

  function handleOpenMatch(matchId: string) {
    setSelectedMatchId(matchId);
    navigateTo('match');
  }

  function handleOpenDreamTeam(matchId: string) {
    setSelectedMatchId(matchId);
    navigateTo('dreamteam');
  }

  function handleWeatherResolved(
    venueId: string,
    context: { dewLevel: string; rainProbability: number }
  ) {
    setWeatherContextByVenue((prev) => ({
      ...prev,
      [venueId]: context,
    }));
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
      <ScrollProgressBar pageKey={activePage} />
      <Navbar
        activePage={activePage}
        onNavigate={navigateTo}
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-5 sm:py-6 overflow-x-clip">
        <div key={activePage} className="cp-page-enter">
          {activePage === 'home' && (
            <HomePage
              format={format}
              onFormatChange={setFormat}
              onSelectPlayer={handleSelectPlayer}
              onOpenMatch={handleOpenMatch}
              onOpenDreamTeam={handleOpenDreamTeam}
              onOpenHowItWorks={() => navigateTo('howitworks')}
            />
          )}

          {activePage === 'profile' && (
            <PlayerProfilePage
              selectedPlayerId={selectedPlayerId}
              onSelectPlayer={setSelectedPlayerId}
              format={format}
              onFormatChange={setFormat}
            />
          )}

          {activePage === 'compare' && (
            <ComparePage
              format={format}
              onFormatChange={setFormat}
              onSelectPlayerProfile={handleSelectPlayer}
            />
          )}

          {activePage === 'match' && (
            <MatchCenterPage
              selectedMatchId={selectedMatchId}
              onSelectMatch={setSelectedMatchId}
              onOpenDreamTeam={handleOpenDreamTeam}
              onSelectPlayer={handleSelectPlayer}
              onWeatherResolved={handleWeatherResolved}
            />
          )}

          {activePage === 'dreamteam' && (
            <DreamTeamPage
              selectedMatchId={selectedMatchId}
              onSelectMatch={setSelectedMatchId}
              weatherContextByVenue={weatherContextByVenue}
            />
          )}

          {activePage === 'howitworks' && <HowItWorksPage />}
        </div>
      </main>

      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-clip">
        <Reveal
          key={`footer-${activePage}`}
          fx="up"
          className="max-w-5xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400"
        >
          <p>Predictions are statistical insights, not guarantees.</p>
          <div className="flex items-center gap-3">
            <span>Demo data for fans</span>
            <button
              type="button"
              onClick={() => navigateTo('howitworks')}
              className="cp-btn font-semibold text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              How it works
            </button>
          </div>
        </Reveal>
      </footer>
    </div>
  );
}
