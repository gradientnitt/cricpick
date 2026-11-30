import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYERS, VENUES, MATCHES, TEAMS, FORMATS } from './data';
import {
  calculateEWMA,
  blendSmallSample,
  derivePitchProfile,
  calculatePlayerMetrics,
  comparePlayersList,
  validateDreamTeam,
  autoSuggestDreamTeam,
  getCaptainAndExpectedTotal,
} from './scoring';

test('dataset has 36 players across 6 teams, 8 venues, and 3 formats', () => {
  assert.equal(TEAMS.length, 6);
  assert.equal(VENUES.length, 8);
  assert.equal(FORMATS.length, 3);
  assert.equal(PLAYERS.length, 36);
  for (const player of PLAYERS) {
    assert.ok(player.creditValue >= 6 && player.creditValue <= 11);
    for (const fmt of FORMATS) {
      assert.equal(player.recentInnings[fmt].length, 10);
      assert.ok(player.stats[fmt].matches > 0);
    }
  }
});

test('calculateEWMA weights recent innings more heavily than older innings', () => {
  const improving = [
    ...Array.from({ length: 7 }, () => ({ runs: 8, balls: 15, wickets: 0 })),
    ...Array.from({ length: 3 }, () => ({ runs: 68, balls: 42, wickets: 0 })),
  ];
  const fading = [
    ...Array.from({ length: 3 }, () => ({ runs: 68, balls: 42, wickets: 0 })),
    ...Array.from({ length: 7 }, () => ({ runs: 8, balls: 15, wickets: 0 })),
  ];
  const ewmaImproving = calculateEWMA(improving, 'Batter', 'T20');
  const ewmaFading = calculateEWMA(fading, 'Batter', 'T20');
  assert.ok(ewmaImproving > ewmaFading + 15, `Expected ${ewmaImproving} >> ${ewmaFading}`);
});

test('blendSmallSample protects records with fewer than 3 matches', () => {
  const oneMatch = blendSmallSample(100, 1, 50, 3);
  assert.equal(oneMatch.isBlended, true);
  assert.equal(oneMatch.blended, 67); // (1/3)*100 + (2/3)*50 = 66.67 -> 67

  const threeMatches = blendSmallSample(100, 3, 50, 3);
  assert.equal(threeMatches.isBlended, false);
  assert.equal(threeMatches.blended, 100);
});

test('derivePitchProfile labels Chepauk as Spin-friendly and Wankhede T20 as Batting-friendly', () => {
  const chepauk = VENUES.find((v) => v.id === 'chepauk')!;
  const wankhede = VENUES.find((v) => v.id === 'wankhede')!;
  assert.equal(derivePitchProfile(chepauk, 'T20').label, 'Spin-friendly');
  assert.equal(derivePitchProfile(wankhede, 'T20').label, 'Batting-friendly');
});

test('calculatePlayerMetrics applies dew adjustments to batters and spinners', () => {
  const batter = PLAYERS.find((p) => p.id === 'virat-kohli')!;
  const spinner = PLAYERS.find((p) => p.id === 'kuldeep-yadav')!;
  const wankhede = VENUES.find((v) => v.id === 'wankhede')!;

  const batLowDew = calculatePlayerMetrics(batter, 'T20', wankhede, 'AUS', { dewLevel: 'Low' });
  const batHighDew = calculatePlayerMetrics(batter, 'T20', wankhede, 'AUS', { dewLevel: 'High' });
  assert.ok(batHighDew.pickScore >= batLowDew.pickScore);

  const spinLowDew = calculatePlayerMetrics(spinner, 'T20', wankhede, 'AUS', { dewLevel: 'Low' });
  const spinHighDew = calculatePlayerMetrics(spinner, 'T20', wankhede, 'AUS', { dewLevel: 'High' });
  assert.ok(spinHighDew.pickScore <= spinLowDew.pickScore);
  assert.ok(spinLowDew.reasons.length >= 2 && spinLowDew.reasons.length <= 3);
});

test('comparePlayersList produces radar data and picks highest scorer', () => {
  const selected = PLAYERS.slice(0, 3);
  const venue = VENUES[0];
  const res = comparePlayersList(selected, 'T20', venue, 'AUS', { dewLevel: 'Low' });
  assert.equal(res.radarData.length, 5);
  assert.ok(res.bestPick);
  assert.ok(res.bestReason.length > 10);
});

test('autoSuggestDreamTeam returns valid 11-player XI within all constraints for every sample match', () => {
  for (const match of MATCHES) {
    const venue = VENUES.find((v) => v.id === match.venueId)!;
    const squad = PLAYERS.filter((p) => p.teamId === match.teamA || p.teamId === match.teamB);
    const metricsById: Record<string, ReturnType<typeof calculatePlayerMetrics>> = {};
    for (const p of squad) {
      const opp = p.teamId === match.teamA ? match.teamB : match.teamA;
      metricsById[p.id] = calculatePlayerMetrics(p, match.format, venue, opp, { dewLevel: 'Low' });
    }

    const bestXI = autoSuggestDreamTeam(squad, metricsById, match.teamA, match.teamB);
    const validation = validateDreamTeam(bestXI, match.teamA, match.teamB);
    assert.equal(
      validation.isValid,
      true,
      `Match ${match.id} failed Dream Team rules: ${JSON.stringify(validation.rules)}`
    );

    const { captain, viceCaptain, expectedTotal } = getCaptainAndExpectedTotal(bestXI, metricsById);
    assert.ok(captain && viceCaptain && captain.id !== viceCaptain.id);
    assert.ok(expectedTotal > 0);
  }
});

test('Dream strategy presets and manual C/VC selection work within budget rules', () => {
  const match = MATCHES[0];
  const venue = VENUES.find((v) => v.id === match.venueId)!;
  const squad = PLAYERS.filter((p) => p.teamId === match.teamA || p.teamId === match.teamB);
  const metricsById: Record<string, ReturnType<typeof calculatePlayerMetrics>> = {};
  for (const p of squad) {
    const opp = p.teamId === match.teamA ? match.teamB : match.teamA;
    metricsById[p.id] = calculatePlayerMetrics(p, match.format, venue, opp, { dewLevel: 'Low' });
    assert.ok(metricsById[p.id].projectedFP > 0);
    assert.ok(metricsById[p.id].recentFantasyPoints.length === 10);
    assert.ok(metricsById[p.id].valuePerCredit > 0);
  }

  for (const strategy of ['balanced', 'batting', 'bowling', 'value']) {
    const xi = autoSuggestDreamTeam(squad, metricsById, match.teamA, match.teamB, strategy);
    const val = validateDreamTeam(xi, match.teamA, match.teamB);
    assert.equal(val.isValid, true, `Strategy ${strategy} produced invalid XI`);
  }

  const xi = autoSuggestDreamTeam(squad, metricsById, match.teamA, match.teamB, 'balanced');
  const manual = getCaptainAndExpectedTotal(xi, metricsById, xi[2].id, xi[4].id);
  assert.equal(manual.captain?.id, xi[2].id);
  assert.equal(manual.viceCaptain?.id, xi[4].id);
});

test('autoSuggestDreamTeam preserves locked/kept players while keeping the XI valid', () => {
  const match = MATCHES[0];
  const venue = VENUES.find((v) => v.id === match.venueId)!;
  const squad = PLAYERS.filter((p) => p.teamId === match.teamA || p.teamId === match.teamB);
  const metricsById: Record<string, ReturnType<typeof calculatePlayerMetrics>> = {};
  for (const p of squad) {
    const opp = p.teamId === match.teamA ? match.teamB : match.teamA;
    metricsById[p.id] = calculatePlayerMetrics(p, match.format, venue, opp, { dewLevel: 'Low' });
  }

  const baseXI = autoSuggestDreamTeam(squad, metricsById, match.teamA, match.teamB, 'balanced');
  const baseIds = new Set(baseXI.map((p) => p.id));
  const benchPlayer = squad.find((p) => !baseIds.has(p.id))!;
  assert.ok(benchPlayer, 'Expected at least 1 bench player in squad');

  const lockedIds = [benchPlayer.id, baseXI[0].id];
  const customXI = autoSuggestDreamTeam(
    squad,
    metricsById,
    match.teamA,
    match.teamB,
    'balanced',
    lockedIds
  );

  assert.equal(customXI.length, 11);
  const customIds = new Set(customXI.map((p) => p.id));
  for (const id of lockedIds) {
    assert.ok(customIds.has(id), `Expected locked player ${id} to remain in XI`);
  }
  const val = validateDreamTeam(customXI, match.teamA, match.teamB);
  assert.equal(val.isValid, true, `Custom locked XI should be valid: ${JSON.stringify(val.rules)}`);
});


