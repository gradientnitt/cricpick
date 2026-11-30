/**
 * CricPick Transparent Prediction Engine (scoring.js)
 * ---------------------------------------------------------------------------
 * All formulas are open, readable, and beginner-friendly—no black-box AI.
 *
 * Core Pick Score formula (0–100):
 *   predicted = 0.45 * recent_form
 *             + 0.20 * venue_record
 *             + 0.15 * vs_opposition
 *             + 0.10 * role_fit_for_pitch
 *             + 0.10 * consistency
 *
 * Plus context adjustments:
 *   - High/Medium dew boosts batters/wicketkeepers chasing and reduces spinner scores
 *   - Spin-friendly pitches boost spin bowlers and spin all-rounders
 *   - Pace/bowling-friendly pitches boost fast/seam bowlers
 *   - High rain probability (> 40%) slightly lowers expected run-scoring totals
 */

/**
 * Helper to keep any score safely inside a [min, max] range.
 */
export function clamp(value, min = 0, max = 100) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Checks whether a player bowls spin based on their bowlingStyle string.
 */
export function isSpinBowler(player) {
  const style = (player.bowlingStyle || '').toLowerCase();
  return (
    style.includes('spin') ||
    style.includes('orthodox') ||
    style.includes('offbreak') ||
    style.includes('legbreak')
  );
}

/**
 * Checks whether a player bowls pace/seam based on their bowlingStyle string.
 */
export function isPaceBowler(player) {
  const style = (player.bowlingStyle || '').toLowerCase();
  return style.includes('fast') || style.includes('medium');
}

/**
 * Calculates Dream-style fantasy points for a single innings from runs,
 * balls faced, and wickets taken so fans can track fantasy output cleanly.
 *
 * @param {{ runs?: number, balls?: number, wickets?: number }} inning
 * @param {string} role
 * @param {string} format
 * @returns {number}
 */
export function calculateInningFantasyPoints(inning, role, format) {
  const runs = inning?.runs || 0;
  const balls = Math.max(0, inning?.balls || 0);
  const wickets = inning?.wickets || 0;

  // Playing XI base points
  let pts = 4;

  // Batting points: +1 per run + estimated boundary impact + milestone bonus
  pts += runs;
  pts += Math.floor(runs / (format === 'Test' ? 10 : 8));
  if (runs >= 100) pts += 16;
  else if (runs >= 50) pts += 8;
  else if (runs >= 30 && format !== 'Test') pts += 4;

  // Duck penalty for specialist batters/WKs/all-rounders
  if (runs === 0 && balls > 0 && role !== 'Bowler') {
    pts -= 2;
  }

  // Strike-rate bonus / penalty in limited-overs cricket
  if (format === 'T20' && balls >= 10) {
    const sr = (runs / balls) * 100;
    if (sr >= 170) pts += 6;
    else if (sr >= 150) pts += 4;
    else if (sr >= 130) pts += 2;
    else if (sr < 70) pts -= 4;
  } else if (format === 'ODI' && balls >= 20) {
    const sr = (runs / balls) * 100;
    if (sr >= 140) pts += 6;
    else if (sr >= 120) pts += 4;
    else if (sr < 50) pts -= 4;
  }

  // Bowling points: +25 per wicket in T20/ODI (+16 in Test) + haul bonus
  const wktPts = format === 'Test' ? 16 : 25;
  pts += wickets * wktPts;
  if (wickets >= 5) pts += 16;
  else if (wickets >= 4) pts += 8;
  else if (wickets >= 3) pts += 4;

  return Math.max(2, Math.round(pts));
}

/**
 * Converts a single innings into a 0–100 performance rating based on player role
 * and format so batters, bowlers, and all-rounders are evaluated fairly.
 */
export function scoreSingleInning(inning, role, format) {
  const runs = inning.runs || 0;
  const balls = Math.max(1, inning.balls || 1);
  const wickets = inning.wickets || 0;
  const sr = (runs / balls) * 100;

  const runTarget = format === 'T20' ? 42 : format === 'ODI' ? 58 : 68;
  const runScore = clamp((runs / runTarget) * 75, 0, 95);

  const srTarget = format === 'T20' ? 140 : format === 'ODI' ? 95 : 55;
  const srBonus = runs >= 15 ? clamp(((sr - srTarget) / srTarget) * 18, -8, 12) : 0;

  const wktTarget = format === 'Test' ? 3.0 : 2.0;
  const wicketScore = clamp((wickets / wktTarget) * 80, 0, 98);

  if (role === 'Bowler') {
    return clamp(wicketScore * 0.82 + clamp(runs * 1.4, 0, 35) * 0.18 + 12, 18, 98);
  }
  if (role === 'All-rounder') {
    const batPart = clamp(runScore + srBonus, 10, 98);
    const bowlPart = clamp(wicketScore, 10, 98);
    const combined = batPart * 0.55 + bowlPart * 0.45 + (runs >= 25 && wickets >= 1 ? 10 : 0);
    return clamp(combined, 20, 98);
  }
  return clamp(runScore + srBonus + 8, 15, 98);
}

/**
 * Calculates Recent Form (0–100) using an Exponentially Weighted Moving Average (EWMA)
 * across the player's last 10 innings.
 *
 * @param {Array} inningsList - Up to 10 recent innings objects
 * @param {string} role - Batter | Bowler | All-rounder | Wicketkeeper
 * @param {string} format - T20 | ODI | Test
 * @returns {number} EWMA form score from 0 to 100
 */
export function calculateEWMA(inningsList, role, format) {
  if (!Array.isArray(inningsList) || inningsList.length === 0) {
    return 50;
  }

  const alpha = 0.28;
  let ewma = scoreSingleInning(inningsList[0], role, format);

  for (let i = 1; i < inningsList.length; i += 1) {
    const currentRating = scoreSingleInning(inningsList[i], role, format);
    ewma = alpha * currentRating + (1 - alpha) * ewma;
  }

  return Math.round(clamp(ewma, 15, 98));
}

/**
 * Calculates Consistency (0–100) from the spread of the player's last 10 innings ratings.
 */
export function calculateConsistency(inningsList, role, format) {
  if (!Array.isArray(inningsList) || inningsList.length < 2) {
    return 60;
  }
  const scores = inningsList.map((inn) => scoreSingleInning(inn, role, format));
  const mean = scores.reduce((sum, val) => sum + val, 0) / scores.length;
  const variance =
    scores.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / scores.length;
  const stdDev = Math.sqrt(variance);

  const rawConsistency = 100 - stdDev * 2.1;
  return Math.round(clamp(rawConsistency, 25, 95));
}

/**
 * Small-sample protection:
 * If a player has played fewer than `minMatches` (default 3) at a venue or
 * against an opposition, blend that split with their overall career average.
 *
 * @param {number} recordScore
 * @param {number} matchesPlayed
 * @param {number} overallScore
 * @param {number} [minMatches=3]
 * @returns {{ blended: number, isBlended: boolean }}
 */
export function blendSmallSample(recordScore, matchesPlayed, overallScore, minMatches = 3) {
  const safeMatches = Math.max(0, Number(matchesPlayed) || 0);
  if (safeMatches >= minMatches) {
    return { blended: Math.round(clamp(recordScore)), isBlended: false };
  }
  const weight = safeMatches / minMatches;
  const blended = weight * recordScore + (1 - weight) * overallScore;
  return { blended: Math.round(clamp(blended)), isBlended: true };
}

/**
 * Converts a career or split stat line into a normalized 0–100 rating.
 */
export function rateStatLine(statLine, role, format) {
  if (!statLine || !statLine.matches) return 55;

  const avg = statLine.battingAvg || 0;
  const sr = statLine.strikeRate || 0;
  const wktsPerMatch = statLine.wickets / Math.max(1, statLine.matches);
  const econ = statLine.economy || 7.5;

  const avgBench = format === 'T20' ? 34 : format === 'ODI' ? 44 : 46;
  const srBench = format === 'T20' ? 135 : format === 'ODI' ? 92 : 55;

  const batRating = clamp((avg / avgBench) * 65 + ((sr - srBench) / srBench) * 18 + 10, 20, 96);

  const wktBench = format === 'Test' ? 3.2 : 1.35;
  const econBench = format === 'T20' ? 7.4 : format === 'ODI' ? 5.2 : 3.1;
  const bowlRating = clamp(
    (wktsPerMatch / wktBench) * 62 + ((econBench - econ) / econBench) * 20 + 18,
    20,
    96
  );

  if (role === 'Bowler') return Math.round(bowlRating);
  if (role === 'All-rounder') return Math.round(batRating * 0.55 + bowlRating * 0.45);
  return Math.round(batRating);
}

/**
 * Derives a human-friendly pitch label from venue format stats:
 *   - 'Spin-friendly'
 *   - 'Batting-friendly'
 *   - 'Bowling-friendly'
 *   - 'Balanced'
 *
 * @param {any} venue
 * @param {string} format
 * @returns {{ label: string, description: string, stats: { avgFirstInningsScore: number, chaseWinPct: number, paceWicketsPct: number, spinWicketsPct: number } }}
 */
export function derivePitchProfile(venue, format) {
  const stats = venue?.stats?.[format] || {
    avgFirstInningsScore: 165,
    chaseWinPct: 50,
    paceWicketsPct: 60,
    spinWicketsPct: 40,
  };

  const highScoreThreshold = format === 'T20' ? 178 : format === 'ODI' ? 292 : 350;
  const lowScoreThreshold = format === 'T20' ? 160 : format === 'ODI' ? 265 : 305;

  if (stats.spinWicketsPct >= 50) {
    return {
      label: 'Spin-friendly',
      description: 'The pitch helps spin bowlers turn the ball.',
      stats,
    };
  }
  if (stats.avgFirstInningsScore >= highScoreThreshold) {
    return {
      label: 'Batting-friendly',
      description: 'Flat pitch with fast outfield — expect plenty of runs.',
      stats,
    };
  }
  if (stats.avgFirstInningsScore <= lowScoreThreshold || stats.paceWicketsPct >= 73) {
    return {
      label: 'Bowling-friendly',
      description: 'Ball bounces and moves early — fast bowlers enjoy bowling here.',
      stats,
    };
  }
  return {
    label: 'Balanced',
    description: 'Even pitch where both batters and bowlers have a fair chance.',
    stats,
  };
}

/**
 * Computes Role Fit for Pitch (0–100) and context adjustments based on
 * pitch profile, dew risk, and rain probability.
 */
function calculatePitchAndContext(player, pitchProfile, weatherContext = {}) {
  const pitchLabel = pitchProfile.label;
  const isSpin = isSpinBowler(player);
  const isPace = isPaceBowler(player);

  let roleFit = 65;
  if (pitchLabel === 'Batting-friendly') {
    if (player.role === 'Batter' || player.role === 'Wicketkeeper') roleFit = 84;
    else if (player.role === 'All-rounder') roleFit = 74;
    else roleFit = isPace ? 58 : 54;
  } else if (pitchLabel === 'Spin-friendly') {
    if (isSpin && (player.role === 'Bowler' || player.role === 'All-rounder')) roleFit = 88;
    else if (player.role === 'Batter') roleFit = 64;
    else roleFit = 60;
  } else if (pitchLabel === 'Bowling-friendly') {
    if (isPace && (player.role === 'Bowler' || player.role === 'All-rounder')) roleFit = 86;
    else if (player.role === 'All-rounder') roleFit = 72;
    else roleFit = 56;
  } else {
    roleFit = player.role === 'All-rounder' ? 78 : 70;
  }

  let contextDelta = 0;
  const contextNotes = [];

  const dewLevel = weatherContext.dewLevel || 'Low';
  const rainProb = Number(weatherContext.rainProbability || 0);

  if (dewLevel === 'High') {
    if (player.role === 'Batter' || player.role === 'Wicketkeeper') {
      contextDelta += 5;
      contextNotes.push('Heavy dew favors chasing batters (+)');
    } else if (isSpin && (player.role === 'Bowler' || player.role === 'All-rounder')) {
      contextDelta -= 6;
      contextNotes.push('Heavy dew reduces spinner grip (-)');
    }
  } else if (dewLevel === 'Medium') {
    if (player.role === 'Batter' || player.role === 'Wicketkeeper') {
      contextDelta += 2;
    } else if (isSpin && player.role === 'Bowler') {
      contextDelta -= 3;
    }
  }

  if (rainProb >= 45) {
    if (player.role === 'Batter' || player.role === 'Wicketkeeper') {
      contextDelta -= 3;
      contextNotes.push('Rain threat may shorten innings (-)');
    } else if (isPace && player.role === 'Bowler') {
      contextDelta += 2;
      contextNotes.push('Overcast skies aid swing bowlers (+)');
    }
  }

  return { roleFit, contextDelta, contextNotes };
}

/**
 * Full transparent evaluation for a single player, including Match Rating (0-100)
 * and Dream Projected Fantasy Points + Value-per-Credit.
 *
 * @param {any} player
 * @param {string} format - T20 | ODI | Test
 * @param {any} venue
 * @param {string|null} oppositionId
 * @param {Record<string, any>} [weatherContext]
 */
export function calculatePlayerMetrics(
  player,
  format,
  venue,
  oppositionId = null,
  weatherContext = {}
) {
  const inningsList = player.recentInnings?.[format] || [];
  const careerStat = player.stats?.[format] || {};

  // 1. Recent form (EWMA of last 10 innings)
  const recentForm = calculateEWMA(inningsList, player.role, format);

  // 2. Consistency (0-100)
  const consistency = calculateConsistency(inningsList, player.role, format);

  // 3. Overall baseline rating
  const overallScore = rateStatLine(careerStat, player.role, format);

  // 4. Venue record with small-sample protection (< 3 matches blended)
  const rawVenueStat = venue ? player.vsVenue?.[venue.id]?.[format] : null;
  const rawVenueScore = rawVenueStat ? rateStatLine(rawVenueStat, player.role, format) : overallScore;
  const venueBlend = blendSmallSample(
    rawVenueScore,
    rawVenueStat?.matches || 0,
    overallScore,
    3
  );

  // 5. Vs-Opposition record with small-sample protection (< 3 matches blended)
  const oppStat =
    oppositionId && oppositionId !== player.teamId
      ? player.vsOpposition?.[oppositionId]?.[format]
      : null;
  const rawOppScore = oppStat ? rateStatLine(oppStat, player.role, format) : overallScore;
  const oppBlend = blendSmallSample(rawOppScore, oppStat?.matches || 0, overallScore, 3);

  // 6. Pitch role fit & context adjustments
  const pitchProfile = derivePitchProfile(venue, format);
  const { roleFit, contextDelta, contextNotes } = calculatePitchAndContext(
    player,
    pitchProfile,
    weatherContext
  );

  // 7. Weighted Pick Score formula
  const basePredicted =
    0.45 * recentForm +
    0.20 * venueBlend.blended +
    0.15 * oppBlend.blended +
    0.10 * roleFit +
    0.10 * consistency;

  const pickScore = Math.round(clamp(basePredicted + contextDelta, 15, 98));

  // 8. Confidence range (tighter for high consistency, wider for low)
  const margin = Math.round(clamp(16 - consistency * 0.11, 5, 14));
  const confidenceRange = [clamp(pickScore - margin, 10, 99), clamp(pickScore + margin, 10, 99)];

  // 9. Form tier (green / yellow / red)
  let formTier = 'average';
  let formLabel = 'Average Form';
  if (recentForm >= 70) {
    formTier = 'good';
    formLabel = 'Good Form';
  } else if (recentForm < 50) {
    formTier = 'poor';
    formLabel = 'Poor Form';
  }

  // 10. Plain-language reasons (2 to 3 crisp bullets with + or - tags)
  const reasons = [];
  if (recentForm >= 72) {
    reasons.push(`Playing very well in last 10 matches (+)`);
  } else if (recentForm < 50) {
    reasons.push(`Quiet in the last 10 matches (-)`);
  } else {
    reasons.push(`Steady in recent matches (+)`);
  }

  if (rawVenueStat && venue) {
    const labelMetric =
      player.role === 'Bowler'
        ? `${rawVenueStat.wickets} wkts in ${rawVenueStat.matches} games`
        : `averages ${rawVenueStat.battingAvg}`;
    if (venueBlend.blended >= 70) {
      reasons.push(`Likes playing in ${venue.city} (${labelMetric}) (+)`);
    } else if (venueBlend.blended < 52) {
      reasons.push(`Mixed record in ${venue.city} (${labelMetric}) (-)`);
    }
  }

  if (oppStat && oppositionId) {
    const oppMetric =
      player.role === 'Bowler'
        ? `avg ${oppStat.bowlingAvg}`
        : `averages ${oppStat.battingAvg}`;
    if (oppBlend.blended >= 70) {
      reasons.push(`Strong record vs ${oppositionId} (${oppMetric}) (+)`);
    } else if (oppBlend.blended < 52) {
      reasons.push(`Finds ${oppositionId} tough (${oppMetric}) (-)`);
    }
  }

  if (reasons.length < 3) {
    if (contextNotes.length > 0) {
      reasons.push(contextNotes[0]);
    } else if (roleFit >= 78) {
      reasons.push(`${pitchProfile.label} pitch suits their game (+)`);
    } else if (roleFit <= 58) {
      reasons.push(`${pitchProfile.label} pitch gives less help (-)`);
    } else if (consistency >= 74) {
      reasons.push(`Reliable from match to match (+)`);
    }
  }

  // 11. Dream Fantasy Points history & projected points for today's match
  const recentFantasyPoints = inningsList.map((inn) =>
    calculateInningFantasyPoints(inn, player.role, format)
  );
  const last5 = recentFantasyPoints.slice(-5);
  const avgLast5FP =
    last5.length > 0
      ? Math.round(last5.reduce((sum, val) => sum + val, 0) / last5.length)
      : 40;
  const avgLast10FP =
    recentFantasyPoints.length > 0
      ? Math.round(recentFantasyPoints.reduce((sum, val) => sum + val, 0) / recentFantasyPoints.length)
      : 40;

  const rainPenalty = Number(weatherContext.rainProbability || 0) >= 45 ? 0.9 : 1.0;
  const formatBase = format === 'Test' ? 1.15 : format === 'ODI' ? 1.05 : 1.0;
  const rawProjected = (pickScore * 0.62 + avgLast5FP * 0.42) * formatBase * rainPenalty;
  const projectedFP = Math.max(18, Math.round(rawProjected));
  const valuePerCredit = Number((projectedFP / Math.max(1, player.creditValue || 8)).toFixed(1));

  // Dream pick label for normal fans
  let dreamTag = 'Steady Pick';
  if (pickScore >= 75 && consistency >= 58) {
    dreamTag = 'Must-Have';
  } else if (valuePerCredit >= 6.8 && player.creditValue <= 8.5 && pickScore >= 60) {
    dreamTag = 'Budget Value';
  } else if (pickScore >= 68) {
    dreamTag = 'Strong Pick';
  } else if (pickScore < 55) {
    dreamTag = 'Risky Pick';
  }

  // Normalized strike rate score (0-100) for radar chart comparisons
  const srBench = format === 'T20' ? 155 : format === 'ODI' ? 110 : 70;
  const strikeRateScore =
    player.role === 'Bowler'
      ? Math.round(clamp(100 - (careerStat.economy || 7) * (format === 'T20' ? 7 : 9), 30, 95))
      : Math.round(clamp(((careerStat.strikeRate || 80) / srBench) * 82, 25, 98));

  return {
    pickScore,
    confidenceRange,
    recentForm,
    venueRecord: venueBlend.blended,
    venueSmallSampleBlended: venueBlend.isBlended,
    vsOpposition: oppBlend.blended,
    oppSmallSampleBlended: oppBlend.isBlended,
    roleFitForPitch: roleFit,
    consistency,
    strikeRateScore,
    formTier,
    formLabel,
    pitchProfile,
    expectedPoints: projectedFP,
    projectedFP,
    avgLast5FP,
    avgLast10FP,
    recentFantasyPoints,
    valuePerCredit,
    dreamTag,
    reasons: reasons.slice(0, 3),
    breakdown: {
      recentFormWeighted: Number((0.45 * recentForm).toFixed(1)),
      venueWeighted: Number((0.20 * venueBlend.blended).toFixed(1)),
      oppositionWeighted: Number((0.15 * oppBlend.blended).toFixed(1)),
      roleFitWeighted: Number((0.10 * roleFit).toFixed(1)),
      consistencyWeighted: Number((0.10 * consistency).toFixed(1)),
      contextDelta,
    },
  };
}

/**
 * Generates simple Dream pitch & toss cheat-sheet bullets for Match Center.
 * @param {{ label: string, stats: { chaseWinPct: number, paceWicketsPct: number, spinWicketsPct: number } }} pitchProfile
 * @param {string} dewLevel
 */
export function buildDreamCheatSheet(pitchProfile, dewLevel = 'Low') {
  const { label, stats } = pitchProfile;

  let stackTip = 'Keep an even mix of batters, all-rounders, and bowlers.';
  let captainRoles = 'Top-order Batters or Batting All-rounders';

  if (label === 'Batting-friendly') {
    stackTip = 'Load up on top-order batters and wicketkeepers; pick death-over fast bowlers.';
    captainRoles = 'Opening / #3 Batters or Batting All-rounders';
  } else if (label === 'Spin-friendly') {
    stackTip = 'Pack spin bowlers and spin all-rounders who bowl full overs.';
    captainRoles = 'Spin All-rounders or Lead Spinners';
  } else if (label === 'Bowling-friendly') {
    stackTip = 'Pick new-ball fast bowlers and dependable all-rounders over risky batters.';
    captainRoles = 'Strike Fast Bowlers or Bowling All-rounders';
  }

  let tossTip = `Teams chasing win ${stats.chaseWinPct}% here—wait for the toss before locking your final XI.`;
  if (dewLevel === 'High') {
    tossTip = 'Heavy dew expected—prefer batters from the team batting second and avoid extra spinners.';
  } else if (stats.chaseWinPct >= 58) {
    tossTip = `Chasing teams win ${stats.chaseWinPct}% here—extra second-innings batters can give an edge.`;
  }

  return { stackTip, tossTip, captainRoles };
}

/**
 * Builds a short, plain-language summary for the Player Profile page.
 */
export function buildPlainSummary(player, metrics, format, venue, oppositionId) {
  const formPhrase =
    metrics.formTier === 'good'
      ? 'is in great touch right now'
      : metrics.formTier === 'poor'
      ? 'has had a quiet few matches lately'
      : 'is playing steadily';

  const venuePhrase = venue
    ? `At ${venue.name}, the ${metrics.pitchProfile.label.toLowerCase()} pitch suits them (${metrics.roleFitForPitch}/100).`
    : '';

  const oppPhrase =
    oppositionId && oppositionId !== player.teamId
      ? ` Against ${oppositionId}, their record rates ${metrics.vsOpposition}/100.`
      : '';

  return `${player.name} ${formPhrase} in ${format} cricket (projected ~${metrics.projectedFP} Dream pts at ${player.creditValue} Cr).${venuePhrase ? ' ' + venuePhrase : ''}${oppPhrase}`;
}

/**
 * Compares 2 to 4 players and selects the "Better pick" with a clear one-line reason.
 * @param {any[]} players
 * @param {string} format
 * @param {any} venue
 * @param {string|null} oppositionId
 * @param {Record<string, any>} [weatherContext]
 */
export function comparePlayersList(players, format, venue, oppositionId, weatherContext = {}) {
  if (!players || players.length === 0) {
    return {
      items: /** @type {Array<{ player: any, metrics: ReturnType<typeof calculatePlayerMetrics> }>} */ ([]),
      bestPick: /** @type {{ player: any, metrics: ReturnType<typeof calculatePlayerMetrics> } | null} */ (null),
      bestReason: '',
      radarData: /** @type {Array<Record<string, any>>} */ ([]),
    };
  }

  const items = players.map((player) => ({
    player,
    metrics: calculatePlayerMetrics(player, format, venue, oppositionId, weatherContext),
  }));

  const sorted = [...items].sort((a, b) => b.metrics.pickScore - a.metrics.pickScore);
  const best = sorted[0];
  const runnerUp = sorted[1];

  let bestReason = `${best.player.name} leads with ~${best.metrics.projectedFP} projected Dream pts.`;
  if (runnerUp) {
    const scoreGap = best.metrics.pickScore - runnerUp.metrics.pickScore;
    if (best.metrics.recentForm > runnerUp.metrics.recentForm + 6) {
      bestReason = `Ahead by ${scoreGap} rating pts with stronger recent fantasy form (~${best.metrics.projectedFP} vs ~${runnerUp.metrics.projectedFP} pts).`;
    } else if (best.metrics.venueRecord > runnerUp.metrics.venueRecord + 6) {
      bestReason = `Ahead by ${scoreGap} rating pts with a better record in ${venue?.city || 'this ground'}.`;
    } else {
      bestReason = `Best Dream mix of form (~${best.metrics.projectedFP} pts) and ${format} pitch fit.`;
    }
  }

  const axes = [
    { key: 'recentForm', label: 'Recent Form' },
    { key: 'consistency', label: 'Steadiness' },
    { key: 'strikeRateScore', label: 'Scoring Speed' },
    { key: 'venueRecord', label: 'This Ground' },
    { key: 'vsOpposition', label: 'Vs Team' },
  ];

  const radarData = axes.map((axis) => {
    const row = { metric: axis.label };
    items.forEach((item) => {
      row[item.player.id] = item.metrics[axis.key];
    });
    return row;
  });

  return {
    items,
    bestPick: best,
    bestReason,
    radarData,
  };
}

/**
 * Validates whether a selected list of players meets all Dream Team rules:
 *   - Exactly 11 players
 *   - Total credits <= 100
 *   - Minimum 1 Wicketkeeper, 3 Batters, 1 All-rounder, 3 Bowlers
 *   - Maximum 7 players from any single team
 */
export function validateDreamTeam(selectedPlayers, teamA, teamB) {
  const counts = {
    total: selectedPlayers.length,
    Wicketkeeper: 0,
    Batter: 0,
    'All-rounder': 0,
    Bowler: 0,
    teamA: 0,
    teamB: 0,
  };

  let totalCredits = 0;

  selectedPlayers.forEach((p) => {
    counts[p.role] = (counts[p.role] || 0) + 1;
    totalCredits += p.creditValue;
    if (p.teamId === teamA) counts.teamA += 1;
    if (p.teamId === teamB) counts.teamB += 1;
  });

  totalCredits = Number(totalCredits.toFixed(1));

  const rules = [
    { id: 'count', label: '11 players selected', met: counts.total === 11, value: `${counts.total}/11` },
    { id: 'budget', label: 'Within 100 credits', met: totalCredits <= 100, value: `${totalCredits}/100` },
    { id: 'wk', label: 'Min 1 Wicketkeeper', met: counts.Wicketkeeper >= 1, value: `${counts.Wicketkeeper}` },
    { id: 'bat', label: 'Min 3 Batters', met: counts.Batter >= 3, value: `${counts.Batter}` },
    { id: 'ar', label: 'Min 1 All-rounder', met: counts['All-rounder'] >= 1, value: `${counts['All-rounder']}` },
    { id: 'bowl', label: 'Min 3 Bowlers', met: counts.Bowler >= 3, value: `${counts.Bowler}` },
    {
      id: 'teamLimit',
      label: 'Max 7 from one team',
      met: counts.teamA <= 7 && counts.teamB <= 7,
      value: `${Math.max(counts.teamA, counts.teamB)}/7`,
    },
  ];

  const isValid = rules.every((r) => r.met);
  return { isValid, totalCredits, counts, rules };
}

/**
 * Resolves Captain (2x) and Vice-Captain (1.5x) from the selected players
 * (supporting optional manual C/VC overrides or auto-picking the top two scorers)
 * and calculates the expected Dream total score for the XI.
 *
 * @param {any[]} selectedPlayers
 * @param {Record<string, any>} metricsById
 * @param {string|null} [manualCaptainId]
 * @param {string|null} [manualViceCaptainId]
 */
export function getCaptainAndExpectedTotal(
  selectedPlayers,
  metricsById,
  manualCaptainId = null,
  manualViceCaptainId = null
) {
  if (!selectedPlayers || selectedPlayers.length === 0) {
    return { captain: null, viceCaptain: null, expectedTotal: 0 };
  }

  const ranked = [...selectedPlayers].sort((a, b) => {
    const scoreA = metricsById[a.id]?.projectedFP || metricsById[a.id]?.pickScore || 0;
    const scoreB = metricsById[b.id]?.projectedFP || metricsById[b.id]?.pickScore || 0;
    return scoreB - scoreA;
  });

  const manualCap = manualCaptainId
    ? selectedPlayers.find((p) => p.id === manualCaptainId) || null
    : null;
  const captain = manualCap || ranked[0] || null;

  const manualVC =
    manualViceCaptainId && manualViceCaptainId !== captain?.id
      ? selectedPlayers.find((p) => p.id === manualViceCaptainId) || null
      : null;
  const viceCaptain = manualVC || ranked.find((p) => p.id !== captain?.id) || null;

  let expectedTotal = 0;
  selectedPlayers.forEach((p) => {
    const basePts = metricsById[p.id]?.projectedFP || metricsById[p.id]?.expectedPoints || 45;
    if (captain && p.id === captain.id) {
      expectedTotal += basePts * 2;
    } else if (viceCaptain && p.id === viceCaptain.id) {
      expectedTotal += basePts * 1.5;
    } else {
      expectedTotal += basePts;
    }
  });

  return {
    captain,
    viceCaptain,
    expectedTotal: Math.round(expectedTotal),
  };
}

/**
 * Auto-suggests the optimal 11-player Dream team for a chosen strategy:
 *   - 'balanced': highest overall Match Rating / expected points
 *   - 'batting': prefers Batters & Wicketkeepers
 *   - 'bowling': prefers Bowlers & All-rounders
 *   - 'value': prioritizes points-per-credit (budget flexibility)
 *
 * Optionally accepts `lockedIds` (players the user chose to keep) and fills
 * the remaining spots while obeying Dream Team rules (100 credits, role
 * minimums, max 7 per team).
 *
 * @param {any[]} squadPlayers
 * @param {Record<string, any>} metricsById
 * @param {string} teamA
 * @param {string} teamB
 * @param {string} [strategy='balanced']
 * @param {string[]} [lockedIds=[]]
 */
export function autoSuggestDreamTeam(
  squadPlayers,
  metricsById,
  teamA,
  teamB,
  strategy = 'balanced',
  lockedIds = []
) {
  function scoreForStrategy(player) {
    const base = metricsById[player.id]?.pickScore || 50;
    const vpc = metricsById[player.id]?.valuePerCredit || 6;
    if (strategy === 'batting') {
      if (player.role === 'Batter' || player.role === 'Wicketkeeper') return base * 1.18;
      return base;
    }
    if (strategy === 'bowling') {
      if (player.role === 'Bowler' || player.role === 'All-rounder') return base * 1.18;
      return base;
    }
    if (strategy === 'value') {
      return base * 0.65 + vpc * 5.2;
    }
    return base;
  }

  const sorted = [...squadPlayers].sort(
    (a, b) => scoreForStrategy(b) - scoreForStrategy(a)
  );

  const n = sorted.length;
  if (n < 11) return sorted;

  const lockedSet = new Set(lockedIds);
  const lockedPlayers = sorted.filter((p) => lockedSet.has(p.id)).slice(0, 11);
  if (lockedPlayers.length === 11) return lockedPlayers;

  const activeLockedSet = new Set(lockedPlayers.map((p) => p.id));
  const candidates = sorted.filter((p) => !activeLockedSet.has(p.id));
  const m = candidates.length;

  let initCredits = 0;
  let initWk = 0;
  let initBat = 0;
  let initAr = 0;
  let initBowl = 0;
  let initA = 0;
  let initB = 0;
  let initScore = 0;

  for (const lp of lockedPlayers) {
    initCredits += lp.creditValue;
    if (lp.role === 'Wicketkeeper') initWk += 1;
    else if (lp.role === 'Batter') initBat += 1;
    else if (lp.role === 'All-rounder') initAr += 1;
    else if (lp.role === 'Bowler') initBowl += 1;
    if (lp.teamId === teamA) initA += 1;
    if (lp.teamId === teamB) initB += 1;
    initScore += scoreForStrategy(lp);
  }

  let bestScore = -1;
  let bestTeam = null;
  const current = [...lockedPlayers];

  function backtrack(idx, credits, wk, bat, ar, bowl, countA, countB, scoreSum) {
    const picked = current.length;
    const needed = 11 - picked;

    if (needed === 0) {
      if (wk >= 1 && bat >= 3 && ar >= 1 && bowl >= 3 && scoreSum > bestScore) {
        bestScore = scoreSum;
        bestTeam = [...current];
      }
      return;
    }

    if (idx + needed > m) return;

    let upperScore = scoreSum;
    for (let k = 0; k < needed; k += 1) {
      upperScore += scoreForStrategy(candidates[idx + k]);
    }
    if (upperScore <= bestScore) return;

    if (credits + needed * 6.0 > 100.001) return;

    const p = candidates[idx];
    const nextCredits = credits + p.creditValue;
    const nextA = countA + (p.teamId === teamA ? 1 : 0);
    const nextB = countB + (p.teamId === teamB ? 1 : 0);

    if (nextCredits <= 100.001 && nextA <= 7 && nextB <= 7) {
      const nextWk = wk + (p.role === 'Wicketkeeper' ? 1 : 0);
      const nextBat = bat + (p.role === 'Batter' ? 1 : 0);
      const nextAr = ar + (p.role === 'All-rounder' ? 1 : 0);
      const nextBowl = bowl + (p.role === 'Bowler' ? 1 : 0);

      const remAfterPick = needed - 1;
      const missingRoles =
        Math.max(0, 1 - nextWk) +
        Math.max(0, 3 - nextBat) +
        Math.max(0, 1 - nextAr) +
        Math.max(0, 3 - nextBowl);

      if (missingRoles <= remAfterPick) {
        current.push(p);
        backtrack(
          idx + 1,
          nextCredits,
          nextWk,
          nextBat,
          nextAr,
          nextBowl,
          nextA,
          nextB,
          scoreSum + scoreForStrategy(p)
        );
        current.pop();
      }
    }

    backtrack(idx + 1, credits, wk, bat, ar, bowl, countA, countB, scoreSum);
  }

  backtrack(0, initCredits, initWk, initBat, initAr, initBowl, initA, initB, initScore);

  if (bestTeam) return bestTeam;

  // Fallback if locked picks make strict rules impossible: preserve user's locked picks
  // and fill remaining slots with best-fitting candidates.
  if (lockedPlayers.length > 0) {
    return [...lockedPlayers, ...candidates.slice(0, 11 - lockedPlayers.length)];
  }
  return sorted.slice(0, 11);
}
