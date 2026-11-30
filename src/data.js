/**
 * CricPick Sample Dataset (data.js)
 * ---------------------------------------------------------------------------
 * This file holds all local sample data for CricPick:
 *   - TEAMS: 6 international cricket teams
 *   - VENUES: 8 international grounds with real lat/lon coordinates for live weather
 *   - MATCHES: 6 upcoming sample matches across T20, ODI, and Test formats
 *   - PLAYERS: 36 realistic sample players (6 per team) with separate T20, ODI,
 *              and Test career stats, last 10 innings per format, and venue /
 *              opposition split records.
 *
 * All data is structured as plain JavaScript objects so you can replace this
 * file with real API responses or a live database later without changing the UI.
 */

export const FORMATS = ['T20', 'ODI', 'Test'];

export const TEAMS = [
  { id: 'IND', name: 'India', shortName: 'IND', color: '#1D4ED8' },
  { id: 'AUS', name: 'Australia', shortName: 'AUS', color: '#D97706' },
  { id: 'ENG', name: 'England', shortName: 'ENG', color: '#0369A1' },
  { id: 'RSA', name: 'South Africa', shortName: 'RSA', color: '#15803D' },
  { id: 'NZ', name: 'New Zealand', shortName: 'NZ', color: '#334155' },
  { id: 'PAK', name: 'Pakistan', shortName: 'PAK', color: '#047857' },
];

export const VENUES = [
  {
    id: 'wankhede',
    name: 'Wankhede Stadium',
    city: 'Mumbai',
    country: 'India',
    latitude: 18.9388,
    longitude: 72.8258,
    stats: {
      T20: { avgFirstInningsScore: 189, chaseWinPct: 62, paceWicketsPct: 64, spinWicketsPct: 36 },
      ODI: { avgFirstInningsScore: 304, chaseWinPct: 56, paceWicketsPct: 60, spinWicketsPct: 40 },
      Test: { avgFirstInningsScore: 342, chaseWinPct: 44, paceWicketsPct: 48, spinWicketsPct: 52 },
    },
  },
  {
    id: 'mcg',
    name: 'Melbourne Cricket Ground',
    city: 'Melbourne',
    country: 'Australia',
    latitude: -37.82,
    longitude: 144.9834,
    stats: {
      T20: { avgFirstInningsScore: 162, chaseWinPct: 54, paceWicketsPct: 72, spinWicketsPct: 28 },
      ODI: { avgFirstInningsScore: 274, chaseWinPct: 52, paceWicketsPct: 70, spinWicketsPct: 30 },
      Test: { avgFirstInningsScore: 328, chaseWinPct: 41, paceWicketsPct: 74, spinWicketsPct: 26 },
    },
  },
  {
    id: 'lords',
    name: "Lord's Cricket Ground",
    city: 'London',
    country: 'England',
    latitude: 51.5294,
    longitude: -0.1727,
    stats: {
      T20: { avgFirstInningsScore: 156, chaseWinPct: 49, paceWicketsPct: 76, spinWicketsPct: 24 },
      ODI: { avgFirstInningsScore: 261, chaseWinPct: 51, paceWicketsPct: 74, spinWicketsPct: 26 },
      Test: { avgFirstInningsScore: 295, chaseWinPct: 39, paceWicketsPct: 79, spinWicketsPct: 21 },
    },
  },
  {
    id: 'chepauk',
    name: 'MA Chidambaram Stadium',
    city: 'Chennai',
    country: 'India',
    latitude: 13.0628,
    longitude: 80.2793,
    stats: {
      T20: { avgFirstInningsScore: 158, chaseWinPct: 45, paceWicketsPct: 39, spinWicketsPct: 61 },
      ODI: { avgFirstInningsScore: 256, chaseWinPct: 44, paceWicketsPct: 41, spinWicketsPct: 59 },
      Test: { avgFirstInningsScore: 318, chaseWinPct: 36, paceWicketsPct: 34, spinWicketsPct: 66 },
    },
  },
  {
    id: 'newlands',
    name: 'Newlands Cricket Ground',
    city: 'Cape Town',
    country: 'South Africa',
    latitude: -33.97,
    longitude: 18.4685,
    stats: {
      T20: { avgFirstInningsScore: 154, chaseWinPct: 48, paceWicketsPct: 75, spinWicketsPct: 25 },
      ODI: { avgFirstInningsScore: 252, chaseWinPct: 47, paceWicketsPct: 73, spinWicketsPct: 27 },
      Test: { avgFirstInningsScore: 282, chaseWinPct: 38, paceWicketsPct: 81, spinWicketsPct: 19 },
    },
  },
  {
    id: 'eden_park',
    name: 'Eden Park',
    city: 'Auckland',
    country: 'New Zealand',
    latitude: -36.8749,
    longitude: 174.7448,
    stats: {
      T20: { avgFirstInningsScore: 184, chaseWinPct: 58, paceWicketsPct: 66, spinWicketsPct: 34 },
      ODI: { avgFirstInningsScore: 296, chaseWinPct: 55, paceWicketsPct: 65, spinWicketsPct: 35 },
      Test: { avgFirstInningsScore: 335, chaseWinPct: 42, paceWicketsPct: 71, spinWicketsPct: 29 },
    },
  },
  {
    id: 'gaddafi',
    name: 'Gaddafi Stadium',
    city: 'Lahore',
    country: 'Pakistan',
    latitude: 31.5137,
    longitude: 74.3333,
    stats: {
      T20: { avgFirstInningsScore: 181, chaseWinPct: 60, paceWicketsPct: 55, spinWicketsPct: 45 },
      ODI: { avgFirstInningsScore: 310, chaseWinPct: 57, paceWicketsPct: 54, spinWicketsPct: 46 },
      Test: { avgFirstInningsScore: 398, chaseWinPct: 34, paceWicketsPct: 46, spinWicketsPct: 54 },
    },
  },
  {
    id: 'chinnaswamy',
    name: 'M. Chinnaswamy Stadium',
    city: 'Bengaluru',
    country: 'India',
    latitude: 12.9788,
    longitude: 77.5996,
    stats: {
      T20: { avgFirstInningsScore: 196, chaseWinPct: 61, paceWicketsPct: 58, spinWicketsPct: 42 },
      ODI: { avgFirstInningsScore: 318, chaseWinPct: 55, paceWicketsPct: 57, spinWicketsPct: 43 },
      Test: { avgFirstInningsScore: 368, chaseWinPct: 40, paceWicketsPct: 49, spinWicketsPct: 51 },
    },
  },
];

export const MATCHES = [
  {
    id: 'ind-aus-t20',
    title: 'India vs Australia',
    teamA: 'IND',
    teamB: 'AUS',
    venueId: 'wankhede',
    format: 'T20',
    dateTime: '2026-12-02 19:30 IST',
    label: '2nd T20I · Night Match',
  },
  {
    id: 'eng-rsa-odi',
    title: 'England vs South Africa',
    teamA: 'ENG',
    teamB: 'RSA',
    venueId: 'lords',
    format: 'ODI',
    dateTime: '2026-12-04 11:00 GMT',
    label: '1st ODI · Day Match',
  },
  {
    id: 'ind-eng-test',
    title: 'India vs England',
    teamA: 'IND',
    teamB: 'ENG',
    venueId: 'chepauk',
    format: 'Test',
    dateTime: '2026-12-06 09:30 IST',
    label: '3rd Test · Red Ball',
  },
  {
    id: 'nz-pak-t20',
    title: 'New Zealand vs Pakistan',
    teamA: 'NZ',
    teamB: 'PAK',
    venueId: 'eden_park',
    format: 'T20',
    dateTime: '2026-12-08 19:00 NZDT',
    label: '3rd T20I · Night Match',
  },
  {
    id: 'aus-rsa-test',
    title: 'Australia vs South Africa',
    teamA: 'AUS',
    teamB: 'RSA',
    venueId: 'mcg',
    format: 'Test',
    dateTime: '2026-12-10 10:30 AEDT',
    label: 'Boxing Day Preview · Test',
  },
  {
    id: 'pak-ind-odi',
    title: 'Pakistan vs India',
    teamA: 'PAK',
    teamB: 'IND',
    venueId: 'gaddafi',
    format: 'ODI',
    dateTime: '2026-12-12 14:30 PKT',
    label: '2nd ODI · Day-Night',
  },
];

/**
 * Simple deterministic pseudo-random generator so sample data stays consistent
 * across page reloads and unit tests.
 */
function createSeededRandom(seedString) {
  let hash = 2166136261;
  for (let i = 0; i < seedString.length; i += 1) {
    hash ^= seedString.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return function next() {
    hash += 0x6d2b79f5;
    let t = Math.imul(hash ^ (hash >>> 15), 1 | hash);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates 10 realistic recent innings (chronological: index 0 = oldest, 9 = latest)
 * for a given player and format based on their role and form trend.
 */
function buildRecentInnings(seed, role, format, baseAvg, baseSR, baseWktsPerMatch, trend, consistency) {
  const rand = createSeededRandom(`${seed}-${format}`);
  const oppList = TEAMS.map((t) => t.id);
  const venueList = VENUES.map((v) => v.name);
  const innings = [];

  // Variance factor based on consistency profile
  const spread = consistency === 'high' ? 0.28 : consistency === 'medium' ? 0.45 : 0.65;

  // Date anchor (going backwards by 4-12 days per match)
  const baseDate = new Date('2026-11-24T00:00:00Z');

  for (let i = 0; i < 10; i += 1) {
    // Trend multiplier ramps up for 'hot' players and dips for 'slump' players
    let trendFactor = 1.0;
    if (trend === 'hot') {
      trendFactor = 0.85 + (i / 9) * 0.45;
    } else if (trend === 'slump') {
      trendFactor = 1.05 - (i / 9) * 0.55;
    } else {
      trendFactor = 0.92 + (i % 3) * 0.06;
    }

    const noise = (rand() - 0.5) * 2 * spread;
    const isPureBowler = role === 'Bowler';

    // Compute runs & balls
    const formatRunScale = format === 'T20' ? 0.95 : format === 'ODI' ? 1.1 : 1.25;
    const expectedRuns = isPureBowler
      ? Math.max(2, baseAvg * 0.65 * (0.7 + rand() * 0.8))
      : Math.max(4, baseAvg * formatRunScale * trendFactor * (1 + noise));

    const runs = Math.round(expectedRuns);
    const srJitter = baseSR * (0.85 + rand() * 0.3);
    const balls = Math.max(runs > 0 ? Math.round((runs / Math.max(40, srJitter)) * 100) : 3, 2);

    // Compute wickets for bowlers and all-rounders
    let wickets = 0;
    if (role === 'Bowler' || role === 'All-rounder') {
      const wicketBoost = trend === 'hot' && i >= 6 ? 0.55 : trend === 'slump' && i >= 6 ? -0.45 : 0;
      const rawWkts = baseWktsPerMatch + wicketBoost + (rand() - 0.38) * 2.1;
      const cap = format === 'Test' ? 5 : 4;
      wickets = Math.max(0, Math.min(cap, Math.round(rawWkts)));
    }

    const matchDate = new Date(baseDate.getTime() - (9 - i) * (format === 'Test' ? 18 : 6) * 86400000);
    const opposition = oppList[(i + Math.floor(rand() * oppList.length)) % oppList.length];
    const venue = venueList[(i * 2 + Math.floor(rand() * venueList.length)) % venueList.length];

    innings.push({
      runs,
      balls,
      wickets,
      opposition,
      venue,
      date: matchDate.toISOString().slice(0, 10),
    });
  }

  return innings;
}

/**
 * Generates realistic per-venue and per-opposition split records so small-sample
 * blending (< 3 matches) and ground specialists show meaningful differences.
 */
function buildSplits(playerSeed, careerStats, teamId, favVenueId, weakOppId) {
  const rand = createSeededRandom(`${playerSeed}-splits`);
  const vsVenue = {};
  const vsOpposition = {};

  VENUES.forEach((venue) => {
    vsVenue[venue.id] = {};
    FORMATS.forEach((fmt) => {
      const c = careerStats[fmt];
      const matches = venue.id === favVenueId ? 5 + Math.floor(rand() * 4) : 1 + Math.floor(rand() * 5);
      const boost = venue.id === favVenueId ? 1.24 : 0.82 + rand() * 0.36;
      vsVenue[venue.id][fmt] = {
        matches,
        runs: Math.round(matches * c.battingAvg * boost * 0.9),
        battingAvg: Number((c.battingAvg * boost).toFixed(1)),
        strikeRate: Number((c.strikeRate * (0.94 + rand() * 0.14)).toFixed(1)),
        wickets: Math.round(matches * (c.wickets / Math.max(1, c.matches)) * (2 - boost * 0.6)),
        bowlingAvg: c.bowlingAvg > 0 ? Number((c.bowlingAvg * (1.15 - (boost - 1) * 0.3)).toFixed(1)) : 0,
        economy: c.economy > 0 ? Number((c.economy * (0.94 + rand() * 0.14)).toFixed(2)) : 0,
      };
    });
  });

  TEAMS.forEach((team) => {
    if (team.id === teamId) return;
    vsOpposition[team.id] = {};
    FORMATS.forEach((fmt) => {
      const c = careerStats[fmt];
      const matches = team.id === weakOppId ? 2 : 2 + Math.floor(rand() * 8);
      const factor = team.id === weakOppId ? 0.74 : 0.88 + rand() * 0.32;
      vsOpposition[team.id][fmt] = {
        matches,
        runs: Math.round(matches * c.battingAvg * factor * 0.85),
        battingAvg: Number((c.battingAvg * factor).toFixed(1)),
        strikeRate: Number((c.strikeRate * (0.92 + rand() * 0.16)).toFixed(1)),
        wickets: Math.round(matches * (c.wickets / Math.max(1, c.matches)) * (0.85 + rand() * 0.35)),
        bowlingAvg: c.bowlingAvg > 0 ? Number((c.bowlingAvg * (1.2 - (factor - 0.85) * 0.4)).toFixed(1)) : 0,
        economy: c.economy > 0 ? Number((c.economy * (0.95 + rand() * 0.12)).toFixed(2)) : 0,
      };
    });
  });

  return { vsVenue, vsOpposition };
}

/**
 * Compact player blueprint array (36 realistic sample players across 6 teams).
 * Each team has: 1 Wicketkeeper, 2 Batters, 1 All-rounder, 2 Bowlers.
 */
const PLAYER_BLUEPRINTS = [
  // INDIA (6 players)
  {
    id: 'rohit-sharma',
    name: 'Rohit Sharma',
    teamId: 'IND',
    country: 'India',
    role: 'Batter',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm offbreak',
    creditValue: 9.5,
    favVenueId: 'wankhede',
    weakOppId: 'RSA',
    trend: 'hot',
    consistency: 'medium',
    career: {
      T20: { matches: 159, runs: 4231, battingAvg: 32.1, strikeRate: 140.9, wickets: 1, bowlingAvg: 113.0, economy: 9.4 },
      ODI: { matches: 265, runs: 10866, battingAvg: 49.2, strikeRate: 92.4, wickets: 9, bowlingAvg: 64.4, economy: 5.2 },
      Test: { matches: 64, runs: 4270, battingAvg: 44.0, strikeRate: 57.1, wickets: 2, bowlingAvg: 112.0, economy: 3.4 },
    },
  },
  {
    id: 'virat-kohli',
    name: 'Virat Kohli',
    teamId: 'IND',
    country: 'India',
    role: 'Batter',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm medium',
    creditValue: 10.5,
    favVenueId: 'chinnaswamy',
    weakOppId: 'ENG',
    trend: 'hot',
    consistency: 'high',
    career: {
      T20: { matches: 125, runs: 4188, battingAvg: 48.7, strikeRate: 137.0, wickets: 4, bowlingAvg: 51.0, economy: 8.1 },
      ODI: { matches: 295, runs: 13906, battingAvg: 58.2, strikeRate: 93.5, wickets: 5, bowlingAvg: 138.0, economy: 6.2 },
      Test: { matches: 118, runs: 9040, battingAvg: 48.1, strikeRate: 55.6, wickets: 0, bowlingAvg: 0, economy: 2.9 },
    },
  },
  {
    id: 'rishabh-pant',
    name: 'Rishabh Pant',
    teamId: 'IND',
    country: 'India',
    role: 'Wicketkeeper',
    battingStyle: 'Left-hand bat',
    bowlingStyle: 'None',
    creditValue: 8.5,
    favVenueId: 'mcg',
    weakOppId: 'NZ',
    trend: 'steady',
    consistency: 'medium',
    career: {
      T20: { matches: 76, runs: 1209, battingAvg: 23.2, strikeRate: 127.3, wickets: 0, bowlingAvg: 0, economy: 0 },
      ODI: { matches: 31, runs: 871, battingAvg: 33.5, strikeRate: 106.2, wickets: 0, bowlingAvg: 0, economy: 0 },
      Test: { matches: 40, runs: 2780, battingAvg: 44.1, strikeRate: 73.6, wickets: 0, bowlingAvg: 0, economy: 0 },
    },
  },
  {
    id: 'ravindra-jadeja',
    name: 'Ravindra Jadeja',
    teamId: 'IND',
    country: 'India',
    role: 'All-rounder',
    battingStyle: 'Left-hand bat',
    bowlingStyle: 'Slow left-arm orthodox',
    creditValue: 9.0,
    favVenueId: 'chepauk',
    weakOppId: 'AUS',
    trend: 'hot',
    consistency: 'high',
    career: {
      T20: { matches: 74, runs: 515, battingAvg: 21.5, strikeRate: 127.1, wickets: 54, bowlingAvg: 29.8, economy: 7.1 },
      ODI: { matches: 197, runs: 2756, battingAvg: 32.4, strikeRate: 85.1, wickets: 220, bowlingAvg: 36.1, economy: 4.9 },
      Test: { matches: 78, runs: 3285, battingAvg: 36.5, strikeRate: 58.2, wickets: 319, bowlingAvg: 24.0, economy: 2.5 },
    },
  },
  {
    id: 'jasprit-bumrah',
    name: 'Jasprit Bumrah',
    teamId: 'IND',
    country: 'India',
    role: 'Bowler',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm fast',
    creditValue: 10.0,
    favVenueId: 'wankhede',
    weakOppId: 'NZ',
    trend: 'hot',
    consistency: 'high',
    career: {
      T20: { matches: 70, runs: 8, battingAvg: 4.0, strikeRate: 66.7, wickets: 89, bowlingAvg: 17.7, economy: 6.3 },
      ODI: { matches: 89, runs: 91, battingAvg: 7.6, strikeRate: 72.8, wickets: 149, bowlingAvg: 23.5, economy: 4.6 },
      Test: { matches: 43, runs: 310, battingAvg: 7.2, strikeRate: 48.0, wickets: 194, bowlingAvg: 20.1, economy: 2.8 },
    },
  },
  {
    id: 'kuldeep-yadav',
    name: 'Kuldeep Yadav',
    teamId: 'IND',
    country: 'India',
    role: 'Bowler',
    battingStyle: 'Left-hand bat',
    bowlingStyle: 'Left-arm wrist-spin',
    creditValue: 7.0,
    favVenueId: 'chepauk',
    weakOppId: 'AUS',
    trend: 'steady',
    consistency: 'medium',
    career: {
      T20: { matches: 40, runs: 46, battingAvg: 11.5, strikeRate: 93.8, wickets: 69, bowlingAvg: 14.1, economy: 6.7 },
      ODI: { matches: 106, runs: 202, battingAvg: 11.2, strikeRate: 64.1, wickets: 172, bowlingAvg: 26.0, economy: 5.0 },
      Test: { matches: 13, runs: 196, battingAvg: 15.1, strikeRate: 41.2, wickets: 56, bowlingAvg: 22.1, economy: 3.4 },
    },
  },

  // AUSTRALIA (6 players)
  {
    id: 'travis-head',
    name: 'Travis Head',
    teamId: 'AUS',
    country: 'Australia',
    role: 'Batter',
    battingStyle: 'Left-hand bat',
    bowlingStyle: 'Right-arm offbreak',
    creditValue: 10.0,
    favVenueId: 'mcg',
    weakOppId: 'PAK',
    trend: 'hot',
    consistency: 'medium',
    career: {
      T20: { matches: 38, runs: 1093, battingAvg: 33.1, strikeRate: 160.4, wickets: 1, bowlingAvg: 29.0, economy: 8.6 },
      ODI: { matches: 69, runs: 2645, battingAvg: 44.1, strikeRate: 104.5, wickets: 23, bowlingAvg: 44.6, economy: 5.7 },
      Test: { matches: 52, runs: 3560, battingAvg: 43.4, strikeRate: 66.8, wickets: 14, bowlingAvg: 30.8, economy: 3.4 },
    },
  },
  {
    id: 'steve-smith',
    name: 'Steve Smith',
    teamId: 'AUS',
    country: 'Australia',
    role: 'Batter',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm legbreak',
    creditValue: 8.5,
    favVenueId: 'mcg',
    weakOppId: 'ENG',
    trend: 'steady',
    consistency: 'high',
    career: {
      T20: { matches: 67, runs: 1094, battingAvg: 24.8, strikeRate: 125.4, wickets: 17, bowlingAvg: 22.2, economy: 7.4 },
      ODI: { matches: 165, runs: 5662, battingAvg: 43.2, strikeRate: 87.2, wickets: 28, bowlingAvg: 34.7, economy: 5.4 },
      Test: { matches: 113, runs: 9990, battingAvg: 56.4, strikeRate: 53.5, wickets: 19, bowlingAvg: 53.8, economy: 3.6 },
    },
  },
  {
    id: 'josh-inglis',
    name: 'Josh Inglis',
    teamId: 'AUS',
    country: 'Australia',
    role: 'Wicketkeeper',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'None',
    creditValue: 7.5,
    favVenueId: 'eden_park',
    weakOppId: 'IND',
    trend: 'hot',
    consistency: 'medium',
    career: {
      T20: { matches: 29, runs: 706, battingAvg: 29.4, strikeRate: 158.3, wickets: 0, bowlingAvg: 0, economy: 0 },
      ODI: { matches: 26, runs: 602, battingAvg: 27.4, strikeRate: 102.6, wickets: 0, bowlingAvg: 0, economy: 0 },
      Test: { matches: 4, runs: 195, battingAvg: 32.5, strikeRate: 64.0, wickets: 0, bowlingAvg: 0, economy: 0 },
    },
  },
  {
    id: 'glenn-maxwell',
    name: 'Glenn Maxwell',
    teamId: 'AUS',
    country: 'Australia',
    role: 'All-rounder',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm offbreak',
    creditValue: 9.0,
    favVenueId: 'chinnaswamy',
    weakOppId: 'RSA',
    trend: 'slump',
    consistency: 'low',
    career: {
      T20: { matches: 116, runs: 2664, battingAvg: 29.6, strikeRate: 155.1, wickets: 44, bowlingAvg: 30.1, economy: 7.6 },
      ODI: { matches: 145, runs: 3951, battingAvg: 33.8, strikeRate: 126.7, wickets: 75, bowlingAvg: 47.4, economy: 5.5 },
      Test: { matches: 7, runs: 339, battingAvg: 26.1, strikeRate: 61.9, wickets: 8, bowlingAvg: 42.6, economy: 3.5 },
    },
  },
  {
    id: 'pat-cummins',
    name: 'Pat Cummins',
    teamId: 'AUS',
    country: 'Australia',
    role: 'Bowler',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm fast',
    creditValue: 9.0,
    favVenueId: 'mcg',
    weakOppId: 'IND',
    trend: 'steady',
    consistency: 'high',
    career: {
      T20: { matches: 57, runs: 158, battingAvg: 12.1, strikeRate: 118.8, wickets: 66, bowlingAvg: 24.4, economy: 7.4 },
      ODI: { matches: 90, runs: 504, battingAvg: 14.8, strikeRate: 83.2, wickets: 143, bowlingAvg: 28.6, economy: 5.2 },
      Test: { matches: 65, runs: 1380, battingAvg: 17.7, strikeRate: 49.4, wickets: 282, bowlingAvg: 22.5, economy: 2.9 },
    },
  },
  {
    id: 'adam-zampa',
    name: 'Adam Zampa',
    teamId: 'AUS',
    country: 'Australia',
    role: 'Bowler',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm legbreak',
    creditValue: 7.5,
    favVenueId: 'chepauk',
    weakOppId: 'ENG',
    trend: 'steady',
    consistency: 'medium',
    career: {
      T20: { matches: 95, runs: 72, battingAvg: 6.5, strikeRate: 85.7, wickets: 117, bowlingAvg: 21.3, economy: 7.2 },
      ODI: { matches: 106, runs: 280, battingAvg: 8.8, strikeRate: 71.8, wickets: 181, bowlingAvg: 27.9, economy: 5.5 },
      Test: { matches: 2, runs: 28, battingAvg: 9.3, strikeRate: 44.0, wickets: 5, bowlingAvg: 41.0, economy: 3.7 },
    },
  },

  // ENGLAND (6 players)
  {
    id: 'joe-root',
    name: 'Joe Root',
    teamId: 'ENG',
    country: 'England',
    role: 'Batter',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm offbreak',
    creditValue: 10.0,
    favVenueId: 'lords',
    weakOppId: 'AUS',
    trend: 'hot',
    consistency: 'high',
    career: {
      T20: { matches: 32, runs: 893, battingAvg: 35.7, strikeRate: 126.3, wickets: 6, bowlingAvg: 23.2, economy: 7.7 },
      ODI: { matches: 171, runs: 6522, battingAvg: 47.6, strikeRate: 86.8, wickets: 27, bowlingAvg: 57.6, economy: 5.8 },
      Test: { matches: 151, runs: 12890, battingAvg: 50.9, strikeRate: 57.3, wickets: 71, bowlingAvg: 45.2, economy: 3.3 },
    },
  },
  {
    id: 'harry-brook',
    name: 'Harry Brook',
    teamId: 'ENG',
    country: 'England',
    role: 'Batter',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm medium',
    creditValue: 8.5,
    favVenueId: 'gaddafi',
    weakOppId: 'IND',
    trend: 'hot',
    consistency: 'medium',
    career: {
      T20: { matches: 42, runs: 760, battingAvg: 29.2, strikeRate: 146.2, wickets: 0, bowlingAvg: 0, economy: 0 },
      ODI: { matches: 23, runs: 769, battingAvg: 36.6, strikeRate: 105.9, wickets: 0, bowlingAvg: 0, economy: 0 },
      Test: { matches: 24, runs: 2281, battingAvg: 58.5, strikeRate: 88.2, wickets: 1, bowlingAvg: 75.0, economy: 3.8 },
    },
  },
  {
    id: 'jos-buttler',
    name: 'Jos Buttler',
    teamId: 'ENG',
    country: 'England',
    role: 'Wicketkeeper',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'None',
    creditValue: 9.5,
    favVenueId: 'wankhede',
    weakOppId: 'PAK',
    trend: 'steady',
    consistency: 'medium',
    career: {
      T20: { matches: 129, runs: 3389, battingAvg: 35.7, strikeRate: 146.7, wickets: 0, bowlingAvg: 0, economy: 0 },
      ODI: { matches: 181, runs: 5022, battingAvg: 39.5, strikeRate: 117.1, wickets: 0, bowlingAvg: 0, economy: 0 },
      Test: { matches: 57, runs: 2907, battingAvg: 31.9, strikeRate: 54.4, wickets: 0, bowlingAvg: 0, economy: 0 },
    },
  },
  {
    id: 'ben-stokes',
    name: 'Ben Stokes',
    teamId: 'ENG',
    country: 'England',
    role: 'All-rounder',
    battingStyle: 'Left-hand bat',
    bowlingStyle: 'Right-arm fast-medium',
    creditValue: 9.0,
    favVenueId: 'lords',
    weakOppId: 'RSA',
    trend: 'steady',
    consistency: 'medium',
    career: {
      T20: { matches: 43, runs: 585, battingAvg: 21.7, strikeRate: 128.0, wickets: 26, bowlingAvg: 32.5, economy: 8.4 },
      ODI: { matches: 114, runs: 3463, battingAvg: 41.2, strikeRate: 95.6, wickets: 74, bowlingAvg: 42.4, economy: 6.1 },
      Test: { matches: 109, runs: 6698, battingAvg: 35.8, strikeRate: 59.3, wickets: 210, bowlingAvg: 32.1, economy: 3.3 },
    },
  },
  {
    id: 'jofra-archer',
    name: 'Jofra Archer',
    teamId: 'ENG',
    country: 'England',
    role: 'Bowler',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm fast',
    creditValue: 8.5,
    favVenueId: 'lords',
    weakOppId: 'NZ',
    trend: 'steady',
    consistency: 'medium',
    career: {
      T20: { matches: 31, runs: 44, battingAvg: 8.8, strikeRate: 112.8, wickets: 39, bowlingAvg: 22.9, economy: 7.7 },
      ODI: { matches: 28, runs: 105, battingAvg: 11.7, strikeRate: 90.5, wickets: 48, bowlingAvg: 25.4, economy: 4.9 },
      Test: { matches: 13, runs: 155, battingAvg: 9.7, strikeRate: 55.4, wickets: 42, bowlingAvg: 31.0, economy: 3.0 },
    },
  },
  {
    id: 'adil-rashid',
    name: 'Adil Rashid',
    teamId: 'ENG',
    country: 'England',
    role: 'Bowler',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm legbreak',
    creditValue: 7.5,
    favVenueId: 'chepauk',
    weakOppId: 'AUS',
    trend: 'hot',
    consistency: 'high',
    career: {
      T20: { matches: 119, runs: 116, battingAvg: 7.7, strikeRate: 95.1, wickets: 126, bowlingAvg: 24.4, economy: 7.4 },
      ODI: { matches: 143, runs: 794, battingAvg: 15.9, strikeRate: 93.2, wickets: 205, bowlingAvg: 32.1, economy: 5.6 },
      Test: { matches: 19, runs: 483, battingAvg: 19.3, strikeRate: 56.1, wickets: 60, bowlingAvg: 39.8, economy: 3.8 },
    },
  },

  // SOUTH AFRICA (6 players)
  {
    id: 'aiden-markram',
    name: 'Aiden Markram',
    teamId: 'RSA',
    country: 'South Africa',
    role: 'Batter',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm offbreak',
    creditValue: 8.5,
    favVenueId: 'newlands',
    weakOppId: 'IND',
    trend: 'steady',
    consistency: 'medium',
    career: {
      T20: { matches: 56, runs: 1358, battingAvg: 29.5, strikeRate: 145.7, wickets: 14, bowlingAvg: 31.4, economy: 7.7 },
      ODI: { matches: 74, runs: 2298, battingAvg: 37.1, strikeRate: 96.4, wickets: 22, bowlingAvg: 41.2, economy: 5.4 },
      Test: { matches: 43, runs: 2770, battingAvg: 36.4, strikeRate: 59.1, wickets: 3, bowlingAvg: 71.0, economy: 3.2 },
    },
  },
  {
    id: 'temba-bavuma',
    name: 'Temba Bavuma',
    teamId: 'RSA',
    country: 'South Africa',
    role: 'Batter',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm medium',
    creditValue: 8.0,
    favVenueId: 'newlands',
    weakOppId: 'AUS',
    trend: 'hot',
    consistency: 'high',
    career: {
      T20: { matches: 36, runs: 670, battingAvg: 21.6, strikeRate: 118.2, wickets: 0, bowlingAvg: 0, economy: 0 },
      ODI: { matches: 44, runs: 1712, battingAvg: 44.0, strikeRate: 89.2, wickets: 0, bowlingAvg: 0, economy: 0 },
      Test: { matches: 61, runs: 3440, battingAvg: 37.8, strikeRate: 51.4, wickets: 1, bowlingAvg: 49.0, economy: 3.1 },
    },
  },
  {
    id: 'heinrich-klaasen',
    name: 'Heinrich Klaasen',
    teamId: 'RSA',
    country: 'South Africa',
    role: 'Wicketkeeper',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'None',
    creditValue: 9.5,
    favVenueId: 'chinnaswamy',
    weakOppId: 'ENG',
    trend: 'hot',
    consistency: 'medium',
    career: {
      T20: { matches: 58, runs: 1000, battingAvg: 23.3, strikeRate: 141.8, wickets: 0, bowlingAvg: 0, economy: 0 },
      ODI: { matches: 58, runs: 2012, battingAvg: 43.7, strikeRate: 117.4, wickets: 0, bowlingAvg: 0, economy: 0 },
      Test: { matches: 4, runs: 104, battingAvg: 13.0, strikeRate: 48.8, wickets: 0, bowlingAvg: 0, economy: 0 },
    },
  },
  {
    id: 'marco-jansen',
    name: 'Marco Jansen',
    teamId: 'RSA',
    country: 'South Africa',
    role: 'All-rounder',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Left-arm fast',
    creditValue: 8.5,
    favVenueId: 'newlands',
    weakOppId: 'PAK',
    trend: 'hot',
    consistency: 'medium',
    career: {
      T20: { matches: 18, runs: 162, battingAvg: 16.2, strikeRate: 132.8, wickets: 18, bowlingAvg: 27.6, economy: 8.1 },
      ODI: { matches: 26, runs: 411, battingAvg: 22.8, strikeRate: 106.5, wickets: 41, bowlingAvg: 31.0, economy: 6.1 },
      Test: { matches: 16, runs: 540, battingAvg: 24.5, strikeRate: 58.6, wickets: 71, bowlingAvg: 22.4, economy: 3.1 },
    },
  },
  {
    id: 'kagiso-rabada',
    name: 'Kagiso Rabada',
    teamId: 'RSA',
    country: 'South Africa',
    role: 'Bowler',
    battingStyle: 'Left-hand bat',
    bowlingStyle: 'Right-arm fast',
    creditValue: 9.5,
    favVenueId: 'newlands',
    weakOppId: 'IND',
    trend: 'steady',
    consistency: 'high',
    career: {
      T20: { matches: 65, runs: 146, battingAvg: 13.3, strikeRate: 109.0, wickets: 71, bowlingAvg: 27.6, economy: 8.3 },
      ODI: { matches: 103, runs: 365, battingAvg: 12.6, strikeRate: 83.7, wickets: 162, bowlingAvg: 27.5, economy: 5.0 },
      Test: { matches: 68, runs: 960, battingAvg: 11.9, strikeRate: 51.0, wickets: 320, bowlingAvg: 21.8, economy: 3.3 },
    },
  },
  {
    id: 'keshav-maharaj',
    name: 'Keshav Maharaj',
    teamId: 'RSA',
    country: 'South Africa',
    role: 'Bowler',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Slow left-arm orthodox',
    creditValue: 7.5,
    favVenueId: 'chepauk',
    weakOppId: 'AUS',
    trend: 'steady',
    consistency: 'high',
    career: {
      T20: { matches: 39, runs: 82, battingAvg: 11.7, strikeRate: 103.8, wickets: 38, bowlingAvg: 25.1, economy: 6.9 },
      ODI: { matches: 48, runs: 256, battingAvg: 15.1, strikeRate: 82.6, wickets: 58, bowlingAvg: 30.8, economy: 4.7 },
      Test: { matches: 56, runs: 1220, battingAvg: 15.3, strikeRate: 54.4, wickets: 194, bowlingAvg: 29.8, economy: 2.9 },
    },
  },

  // NEW ZEALAND (6 players)
  {
    id: 'kane-williamson',
    name: 'Kane Williamson',
    teamId: 'NZ',
    country: 'New Zealand',
    role: 'Batter',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm offbreak',
    creditValue: 9.5,
    favVenueId: 'eden_park',
    weakOppId: 'RSA',
    trend: 'hot',
    consistency: 'high',
    career: {
      T20: { matches: 93, runs: 2575, battingAvg: 33.4, strikeRate: 123.0, wickets: 6, bowlingAvg: 27.3, economy: 7.4 },
      ODI: { matches: 165, runs: 6810, battingAvg: 48.6, strikeRate: 81.2, wickets: 37, bowlingAvg: 35.4, economy: 5.3 },
      Test: { matches: 104, runs: 9180, battingAvg: 54.9, strikeRate: 51.6, wickets: 30, bowlingAvg: 40.2, economy: 3.1 },
    },
  },
  {
    id: 'rachin-ravindra',
    name: 'Rachin Ravindra',
    teamId: 'NZ',
    country: 'New Zealand',
    role: 'Batter',
    battingStyle: 'Left-hand bat',
    bowlingStyle: 'Slow left-arm orthodox',
    creditValue: 9.0,
    favVenueId: 'chinnaswamy',
    weakOppId: 'AUS',
    trend: 'hot',
    consistency: 'medium',
    career: {
      T20: { matches: 26, runs: 315, battingAvg: 18.5, strikeRate: 132.4, wickets: 13, bowlingAvg: 24.8, economy: 6.9 },
      ODI: { matches: 29, runs: 970, battingAvg: 42.2, strikeRate: 105.8, wickets: 18, bowlingAvg: 42.0, economy: 5.7 },
      Test: { matches: 14, runs: 1020, battingAvg: 42.5, strikeRate: 62.1, wickets: 10, bowlingAvg: 48.2, economy: 3.3 },
    },
  },
  {
    id: 'devon-conway',
    name: 'Devon Conway',
    teamId: 'NZ',
    country: 'New Zealand',
    role: 'Wicketkeeper',
    battingStyle: 'Left-hand bat',
    bowlingStyle: 'None',
    creditValue: 8.5,
    favVenueId: 'eden_park',
    weakOppId: 'ENG',
    trend: 'slump',
    consistency: 'medium',
    career: {
      T20: { matches: 50, runs: 1408, battingAvg: 37.1, strikeRate: 127.7, wickets: 0, bowlingAvg: 0, economy: 0 },
      ODI: { matches: 32, runs: 1252, battingAvg: 44.7, strikeRate: 88.2, wickets: 0, bowlingAvg: 0, economy: 0 },
      Test: { matches: 26, runs: 1790, battingAvg: 38.9, strikeRate: 50.8, wickets: 0, bowlingAvg: 0, economy: 0 },
    },
  },
  {
    id: 'mitchell-santner',
    name: 'Mitchell Santner',
    teamId: 'NZ',
    country: 'New Zealand',
    role: 'All-rounder',
    battingStyle: 'Left-hand bat',
    bowlingStyle: 'Slow left-arm orthodox',
    creditValue: 8.5,
    favVenueId: 'chepauk',
    weakOppId: 'PAK',
    trend: 'hot',
    consistency: 'high',
    career: {
      T20: { matches: 108, runs: 716, battingAvg: 16.3, strikeRate: 121.8, wickets: 118, bowlingAvg: 22.1, economy: 7.0 },
      ODI: { matches: 109, runs: 1380, battingAvg: 27.6, strikeRate: 90.4, wickets: 112, bowlingAvg: 35.8, economy: 4.8 },
      Test: { matches: 30, runs: 1060, battingAvg: 25.2, strikeRate: 53.7, wickets: 72, bowlingAvg: 33.4, economy: 2.7 },
    },
  },
  {
    id: 'matt-henry',
    name: 'Matt Henry',
    teamId: 'NZ',
    country: 'New Zealand',
    role: 'Bowler',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm fast-medium',
    creditValue: 8.5,
    favVenueId: 'lords',
    weakOppId: 'IND',
    trend: 'hot',
    consistency: 'high',
    career: {
      T20: { matches: 20, runs: 36, battingAvg: 9.0, strikeRate: 105.9, wickets: 24, bowlingAvg: 24.8, economy: 8.2 },
      ODI: { matches: 86, runs: 284, battingAvg: 11.4, strikeRate: 89.3, wickets: 152, bowlingAvg: 24.6, economy: 5.1 },
      Test: { matches: 29, runs: 540, battingAvg: 15.0, strikeRate: 63.4, wickets: 113, bowlingAvg: 29.1, economy: 3.1 },
    },
  },
  {
    id: 'trent-boult',
    name: 'Trent Boult',
    teamId: 'NZ',
    country: 'New Zealand',
    role: 'Bowler',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Left-arm fast-medium',
    creditValue: 8.5,
    favVenueId: 'eden_park',
    weakOppId: 'AUS',
    trend: 'steady',
    consistency: 'high',
    career: {
      T20: { matches: 61, runs: 58, battingAvg: 7.3, strikeRate: 81.7, wickets: 83, bowlingAvg: 21.4, economy: 7.7 },
      ODI: { matches: 114, runs: 215, battingAvg: 9.0, strikeRate: 78.5, wickets: 211, bowlingAvg: 24.4, economy: 4.9 },
      Test: { matches: 78, runs: 759, battingAvg: 14.3, strikeRate: 53.6, wickets: 317, bowlingAvg: 27.5, economy: 3.0 },
    },
  },

  // PAKISTAN (6 players)
  {
    id: 'babar-azam',
    name: 'Babar Azam',
    teamId: 'PAK',
    country: 'Pakistan',
    role: 'Batter',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm offbreak',
    creditValue: 9.5,
    favVenueId: 'gaddafi',
    weakOppId: 'ENG',
    trend: 'slump',
    consistency: 'high',
    career: {
      T20: { matches: 128, runs: 4223, battingAvg: 39.8, strikeRate: 129.2, wickets: 0, bowlingAvg: 0, economy: 0 },
      ODI: { matches: 123, runs: 5957, battingAvg: 56.7, strikeRate: 88.8, wickets: 0, bowlingAvg: 0, economy: 0 },
      Test: { matches: 56, runs: 4050, battingAvg: 44.5, strikeRate: 54.4, wickets: 2, bowlingAvg: 41.0, economy: 3.1 },
    },
  },
  {
    id: 'saim-ayub',
    name: 'Saim Ayub',
    teamId: 'PAK',
    country: 'Pakistan',
    role: 'Batter',
    battingStyle: 'Left-hand bat',
    bowlingStyle: 'Right-arm offbreak',
    creditValue: 8.0,
    favVenueId: 'gaddafi',
    weakOppId: 'AUS',
    trend: 'hot',
    consistency: 'medium',
    career: {
      T20: { matches: 27, runs: 498, battingAvg: 21.7, strikeRate: 138.7, wickets: 3, bowlingAvg: 34.0, economy: 7.4 },
      ODI: { matches: 11, runs: 540, battingAvg: 49.1, strikeRate: 105.5, wickets: 5, bowlingAvg: 28.4, economy: 4.9 },
      Test: { matches: 8, runs: 364, battingAvg: 26.0, strikeRate: 63.0, wickets: 4, bowlingAvg: 45.0, economy: 3.4 },
    },
  },
  {
    id: 'mohammad-rizwan',
    name: 'Mohammad Rizwan',
    teamId: 'PAK',
    country: 'Pakistan',
    role: 'Wicketkeeper',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'None',
    creditValue: 9.0,
    favVenueId: 'gaddafi',
    weakOppId: 'NZ',
    trend: 'steady',
    consistency: 'high',
    career: {
      T20: { matches: 106, runs: 3414, battingAvg: 47.4, strikeRate: 125.4, wickets: 0, bowlingAvg: 0, economy: 0 },
      ODI: { matches: 83, runs: 2436, battingAvg: 42.0, strikeRate: 88.2, wickets: 0, bowlingAvg: 0, economy: 0 },
      Test: { matches: 36, runs: 2070, battingAvg: 41.4, strikeRate: 51.8, wickets: 0, bowlingAvg: 0, economy: 0 },
    },
  },
  {
    id: 'salman-agha',
    name: 'Salman Ali Agha',
    teamId: 'PAK',
    country: 'Pakistan',
    role: 'All-rounder',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm offbreak',
    creditValue: 7.5,
    favVenueId: 'gaddafi',
    weakOppId: 'IND',
    trend: 'hot',
    consistency: 'medium',
    career: {
      T20: { matches: 10, runs: 132, battingAvg: 18.9, strikeRate: 121.1, wickets: 4, bowlingAvg: 33.5, economy: 7.5 },
      ODI: { matches: 32, runs: 886, battingAvg: 44.3, strikeRate: 97.6, wickets: 16, bowlingAvg: 38.2, economy: 5.2 },
      Test: { matches: 19, runs: 1120, battingAvg: 41.5, strikeRate: 64.9, wickets: 19, bowlingAvg: 46.8, economy: 3.4 },
    },
  },
  {
    id: 'shaheen-afridi',
    name: 'Shaheen Afridi',
    teamId: 'PAK',
    country: 'Pakistan',
    role: 'Bowler',
    battingStyle: 'Left-hand bat',
    bowlingStyle: 'Left-arm fast',
    creditValue: 9.0,
    favVenueId: 'mcg',
    weakOppId: 'ENG',
    trend: 'steady',
    consistency: 'medium',
    career: {
      T20: { matches: 75, runs: 215, battingAvg: 12.6, strikeRate: 121.5, wickets: 100, bowlingAvg: 20.6, economy: 7.8 },
      ODI: { matches: 60, runs: 224, battingAvg: 11.8, strikeRate: 94.1, wickets: 121, bowlingAvg: 23.4, economy: 5.5 },
      Test: { matches: 31, runs: 245, battingAvg: 7.4, strikeRate: 51.2, wickets: 116, bowlingAvg: 27.9, economy: 3.1 },
    },
  },
  {
    id: 'abrar-ahmed',
    name: 'Abrar Ahmed',
    teamId: 'PAK',
    country: 'Pakistan',
    role: 'Bowler',
    battingStyle: 'Right-hand bat',
    bowlingStyle: 'Right-arm legbreak',
    creditValue: 7.0,
    favVenueId: 'chepauk',
    weakOppId: 'AUS',
    trend: 'steady',
    consistency: 'medium',
    career: {
      T20: { matches: 8, runs: 10, battingAvg: 5.0, strikeRate: 83.3, wickets: 11, bowlingAvg: 20.2, economy: 7.1 },
      ODI: { matches: 8, runs: 18, battingAvg: 9.0, strikeRate: 72.0, wickets: 14, bowlingAvg: 23.8, economy: 4.8 },
      Test: { matches: 10, runs: 72, battingAvg: 6.5, strikeRate: 43.2, wickets: 46, bowlingAvg: 31.4, economy: 3.5 },
    },
  },
];

/**
 * @typedef {{ matches: number, runs: number, battingAvg: number, strikeRate: number, wickets: number, bowlingAvg: number, economy: number }} StatLine
 * @typedef {{ runs: number, balls: number, wickets: number, opposition: string, venue: string, date: string }} InningEntry
 * @typedef {{
 *   id: string,
 *   name: string,
 *   teamId: string,
 *   country: string,
 *   role: string,
 *   battingStyle: string,
 *   bowlingStyle: string,
 *   creditValue: number,
 *   stats: Record<string, StatLine>,
 *   recentInnings: Record<string, InningEntry[]>,
 *   vsVenue: Record<string, Record<string, StatLine>>,
 *   vsOpposition: Record<string, Record<string, StatLine>>
 * }} PlayerRecord
 */

/** @type {PlayerRecord[]} */
export const PLAYERS = PLAYER_BLUEPRINTS.map((bp) => {
  /** @type {Record<string, InningEntry[]>} */
  const recentInnings = {};
  FORMATS.forEach((fmt) => {
    const c = /** @type {Record<string, StatLine>} */ (bp.career)[fmt];
    const wktsPerMatch = c.matches > 0 ? c.wickets / c.matches : 0;
    recentInnings[fmt] = buildRecentInnings(
      bp.id,
      bp.role,
      fmt,
      c.battingAvg,
      c.strikeRate,
      wktsPerMatch,
      bp.trend,
      bp.consistency
    );
  });

  const { vsVenue, vsOpposition } = buildSplits(
    bp.id,
    bp.career,
    bp.teamId,
    bp.favVenueId,
    bp.weakOppId
  );

  return {
    id: bp.id,
    name: bp.name,
    teamId: bp.teamId,
    country: bp.country,
    role: bp.role,
    battingStyle: bp.battingStyle,
    bowlingStyle: bp.bowlingStyle,
    creditValue: bp.creditValue,
    stats: /** @type {Record<string, StatLine>} */ (bp.career),
    recentInnings,
    vsVenue: /** @type {Record<string, Record<string, StatLine>>} */ (vsVenue),
    vsOpposition: /** @type {Record<string, Record<string, StatLine>>} */ (vsOpposition),
  };
});

export function getVenueById(venueId) {
  return VENUES.find((v) => v.id === venueId) || VENUES[0];
}

export function getTeamById(teamId) {
  return TEAMS.find((t) => t.id === teamId) || TEAMS[0];
}

export function getMatchById(matchId) {
  return MATCHES.find((m) => m.id === matchId) || MATCHES[0];
}
