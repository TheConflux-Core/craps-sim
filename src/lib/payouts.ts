/**
 * Craps Game Engine - Payout Calculations
 * 
 * Accurate casino payout calculations for all craps bet types.
 * Uses true odds, place odds, and proposition odds as found in real casinos.
 */

import {
  Bet,
  BetType,
  GameState,
  PAYOUT_ODDS,
  FIRE_BET_PAYOUTS,
  REPEATER_PAYOUTS,
  CONTRACT_BET_TYPES,
  POINT_NUMBERS,
  GamePhase,
} from './types';

// ============================================================================
// ODDS HELPERS
// ============================================================================

/**
 * Get the payout ratio for a bet type as a decimal multiplier.
 * For a bet of amount A, the winnings = A * ratio.
 * Note: this is the PROFIT, not including the original bet returned.
 */
export function getBetOdds(betType: BetType, point?: number): number {
  // Pass Line / Come odds depend on the point
  if (betType === BetType.PASS_ODDS || betType === BetType.COME_ODDS) {
    if (point === undefined) return 0;
    switch (point) {
      case 4: case 10: return 2;    // 2:1 true odds
      case 5: case 9:  return 1.5;  // 3:2 true odds
      case 6: case 8:  return 1.2;  // 6:5 true odds
      default: return 0;
    }
  }

  // Don't Pass / Don't Come lay odds depend on the point
  if (betType === BetType.DONT_PASS_ODDS || betType === BetType.DONT_COME_ODDS) {
    if (point === undefined) return 0;
    switch (point) {
      case 4: case 10: return 0.5;   // Lay 1:2
      case 5: case 9:  return 2/3;   // Lay 2:3
      case 6: case 8:  return 5/6;   // Lay 5:6
      default: return 0;
    }
  }

  const odds = PAYOUT_ODDS[betType];
  if (!odds) return 0;
  return odds[0] / odds[1];
}

/**
 * Determine if a bet type is a contract bet.
 * Contract bets cannot be removed once placed.
 */
export function isContractBet(betType: BetType): boolean {
  return CONTRACT_BET_TYPES.includes(betType);
}

/**
 * Check if a specific bet can be removed from the table.
 * 
 * Rules:
 * - Contract bets (Pass, Don't Pass, Come, Don't Come) cannot be removed
 * - Odds bets behind a contract bet can be removed
 * - Place bets can be taken down (removed) at any time
 * - Proposition bets resolve on one roll, so removal is moot
 * - Hardways can be turned off or taken down
 */
export function canRemoveBet(bet: Bet, gameState: GameState): boolean {
  // Contract bets cannot be removed
  if (isContractBet(bet.type)) return false;

  // Odds bets can always be removed (taken down)
  if ([
    BetType.PASS_ODDS,
    BetType.DONT_PASS_ODDS,
    BetType.COME_ODDS,
    BetType.DONT_COME_ODDS,
  ].includes(bet.type)) {
    return true;
  }

  // Place bets can be taken down
  if ([
    BetType.PLACE_4, BetType.PLACE_5, BetType.PLACE_6,
    BetType.PLACE_8, BetType.PLACE_9, BetType.PLACE_10,
  ].includes(bet.type)) {
    return true;
  }

  // Buy and Lay bets can be taken down
  if (bet.type.startsWith('BUY_') || bet.type.startsWith('LAY_')) {
    return true;
  }

  // Hardways can be taken down
  if ([BetType.HARD_4, BetType.HARD_6, BetType.HARD_8, BetType.HARD_10].includes(bet.type)) {
    return true;
  }

  // ATS and Fire bets - once placed, must remain until resolution
  if ([BetType.ATS_ALL, BetType.ATS_TALL, BetType.ATS_SMALL, BetType.FIRE].includes(bet.type)) {
    return false;
  }

  // Repeater bets cannot be removed
  if (bet.type.startsWith('REPEATER_')) {
    return false;
  }

  // One-roll proposition bets resolve immediately, no removal needed
  return false;
}

// ============================================================================
// PAYOUT CALCULATIONS
// ============================================================================

/**
 * Calculate the payout for a specific bet given the dice roll and game state.
 * Returns the WINNINGS amount (0 if bet loses or pushes).
 * The original bet amount is always returned separately.
 */
export function calculatePayout(
  bet: Bet,
  dice: [number, number],
  gameState: GameState
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  const [d1, d2] = dice;
  const total = d1 + d2;
  const isHard = d1 === d2;
  const { phase, point } = gameState;

  switch (bet.type) {
    // ========================================================================
    // LINE BETS
    // ========================================================================

    case BetType.PASS_LINE:
      return calculatePassLine(bet, total, d1, d2, phase, point);

    case BetType.DONT_PASS:
      return calculateDontPass(bet, total, d1, d2, phase, point);

    case BetType.COME:
      return calculateCome(bet, total, d1, d2, phase, point);

    case BetType.DONT_COME:
      return calculateDontCome(bet, total, d1, d2, phase, point);

    // ========================================================================
    // ODDS BETS
    // ========================================================================

    case BetType.PASS_ODDS:
      return calculatePassOdds(bet, total, d1, d2, phase, point);

    case BetType.DONT_PASS_ODDS:
      return calculateDontPassOdds(bet, total, d1, d2, phase, point);

    case BetType.COME_ODDS:
      return calculateComeOdds(bet, total, d1, d2, phase, point);

    case BetType.DONT_COME_ODDS:
      return calculateDontComeOdds(bet, total, d1, d2, phase, point);

    // ========================================================================
    // PLACE BETS
    // ========================================================================

    case BetType.PLACE_4:
    case BetType.PLACE_5:
    case BetType.PLACE_6:
    case BetType.PLACE_8:
    case BetType.PLACE_9:
    case BetType.PLACE_10:
      return calculatePlaceBet(bet, total);

    // ========================================================================
    // BUY & LAY BETS
    // ========================================================================

    case BetType.BUY_4: case BetType.BUY_5: case BetType.BUY_6:
    case BetType.BUY_8: case BetType.BUY_9: case BetType.BUY_10:
      return calculateBuyBet(bet, total);

    case BetType.LAY_4: case BetType.LAY_5: case BetType.LAY_6:
    case BetType.LAY_8: case BetType.LAY_9: case BetType.LAY_10:
      return calculateLayBet(bet, total);

    // ========================================================================
    // FIELD BET
    // ========================================================================

    case BetType.FIELD:
      return calculateField(bet, total);

    // ========================================================================
    // HARDWAY BETS
    // ========================================================================

    case BetType.HARD_4:
      return calculateHardway(bet, total, isHard, 4);
    case BetType.HARD_6:
      return calculateHardway(bet, total, isHard, 6);
    case BetType.HARD_8:
      return calculateHardway(bet, total, isHard, 8);
    case BetType.HARD_10:
      return calculateHardway(bet, total, isHard, 10);

    // ========================================================================
    // ONE-ROLL PROPOSITION BETS
    // ========================================================================

    case BetType.ANY_7:
      return total === 7
        ? { payout: bet.amount * 4, outcome: 'win' }
        : { payout: 0, outcome: 'lose' };

    case BetType.ANY_CRAPS:
      return [2, 3, 12].includes(total)
        ? { payout: bet.amount * 7, outcome: 'win' }
        : { payout: 0, outcome: 'lose' };

    case BetType.CRAPS_2:
      return total === 2
        ? { payout: bet.amount * 30, outcome: 'win' }
        : { payout: 0, outcome: 'lose' };

    case BetType.CRAPS_3:
      return total === 3
        ? { payout: bet.amount * 15, outcome: 'win' }
        : { payout: 0, outcome: 'lose' };

    case BetType.CRAPS_12:
      return total === 12
        ? { payout: bet.amount * 30, outcome: 'win' }
        : { payout: 0, outcome: 'lose' };

    case BetType.YO_11:
      return total === 11
        ? { payout: bet.amount * 15, outcome: 'win' }
        : { payout: 0, outcome: 'lose' };

    // ========================================================================
    // HORN BETS
    // ========================================================================

    case BetType.HORN_2:
      return total === 2
        ? { payout: bet.amount * 30, outcome: 'win' }
        : { payout: 0, outcome: 'lose' };

    case BetType.HORN_3:
      return total === 3
        ? { payout: bet.amount * 15, outcome: 'win' }
        : { payout: 0, outcome: 'lose' };

    case BetType.HORN_11:
      return total === 11
        ? { payout: bet.amount * 15, outcome: 'win' }
        : { payout: 0, outcome: 'lose' };

    case BetType.HORN_12:
      return total === 12
        ? { payout: bet.amount * 30, outcome: 'win' }
        : { payout: 0, outcome: 'lose' };

    case BetType.HIGH_LOW:
      return total === 2 || total === 12
        ? { payout: bet.amount * 15, outcome: 'win' }
        : { payout: 0, outcome: 'lose' };

    // ========================================================================
    // HOP BETS
    // ========================================================================

    default:
      if (bet.type.startsWith('HOP_')) {
        return calculateHopBet(bet, d1, d2);
      }

      // ======================================================================
      // C&E (CRAPS AND ELEVEN)
      // ======================================================================

      if (bet.type === BetType.C_AND_E) {
        return calculateCAndE(bet, total);
      }

      // ======================================================================
      // WORLD / WHIRL
      // ======================================================================

      if (bet.type === BetType.WORLD) {
        return calculateWorld(bet, total);
      }

      // ======================================================================
      // ATS (ALL, TALL, SMALL)
      // ======================================================================

      if ([BetType.ATS_ALL, BetType.ATS_TALL, BetType.ATS_SMALL].includes(bet.type)) {
        return calculateATS(bet, total, gameState);
      }

      // ======================================================================
      // FIRE BET
      // ======================================================================

      if (bet.type === BetType.FIRE) {
        return calculateFire(bet, total, gameState);
      }

      // ======================================================================
      // REPEATER BETS
      // ======================================================================

      if (bet.type.startsWith('REPEATER_')) {
        return calculateRepeater(bet, total, gameState);
      }

      return { payout: 0, outcome: 'lose' };
  }
}

// ============================================================================
// INDIVIDUAL BET CALCULATORS
// ============================================================================

/**
 * Pass Line bet logic:
 * - Come-out roll: 7 or 11 wins, 2, 3, or 12 loses (craps)
 * - Point established: rolling the point wins, 7 loses
 * - Any other number: bet stands (no action)
 */
function calculatePassLine(
  bet: Bet, total: number, _d1: number, _d2: number,
  phase: GamePhase, point: number | null
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  if (phase === 'come-out') {
    if (total === 7 || total === 11) {
      return { payout: bet.amount, outcome: 'win' };  // Even money
    }
    if (total === 2 || total === 3 || total === 12) {
      return { payout: 0, outcome: 'lose' };  // Craps
    }
    return { payout: 0, outcome: 'stand' };  // Point not yet established
  }

  // Point phase
  if (total === point) {
    return { payout: bet.amount, outcome: 'win' };  // Point made, even money
  }
  if (total === 7) {
    return { payout: 0, outcome: 'lose' };  // Seven out
  }
  return { payout: 0, outcome: 'stand' };  // No action
}

/**
 * Don't Pass bet logic:
 * - Come-out roll: 2 or 3 wins, 7 or 11 loses, 12 pushes
 * - Point established: 7 wins, point loses
 */
function calculateDontPass(
  bet: Bet, total: number, _d1: number, _d2: number,
  phase: GamePhase, point: number | null
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  if (phase === 'come-out') {
    if (total === 2 || total === 3) {
      return { payout: bet.amount, outcome: 'win' };  // Even money
    }
    if (total === 7 || total === 11) {
      return { payout: 0, outcome: 'lose' };
    }
    if (total === 12) {
      return { payout: 0, outcome: 'push' };  // Bar 12 - push
    }
    return { payout: 0, outcome: 'stand' };
  }

  // Point phase
  if (total === 7) {
    return { payout: bet.amount, outcome: 'win' };  // Seven out, don't pass wins
  }
  if (total === point) {
    return { payout: 0, outcome: 'lose' };  // Point made, don't pass loses
  }
  return { payout: 0, outcome: 'stand' };
}

/**
 * Come bet logic:
 * - First roll after bet placed: 7 or 11 wins, 2, 3, or 12 loses
 * - Any other number establishes a come point
 * - After come point: come point wins, 7 loses
 */
function calculateCome(
  bet: Bet, total: number, _d1: number, _d2: number,
  phase: GamePhase, point: number | null
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  // Come bet with no point yet - acts like pass line
  if (bet.point === undefined) {
    if (total === 7 || total === 11) {
      return { payout: bet.amount, outcome: 'win' };
    }
    if (total === 2 || total === 3 || total === 12) {
      return { payout: 0, outcome: 'lose' };
    }
    // Establish come point
    return { payout: 0, outcome: 'come_point' };
  }

  // Come bet with established come point
  if (total === bet.point) {
    return { payout: bet.amount, outcome: 'win' };  // Come point made
  }
  if (total === 7) {
    return { payout: 0, outcome: 'lose' };  // Seven out
  }
  return { payout: 0, outcome: 'stand' };
}

/**
 * Don't Come bet logic:
 * - First roll: 2 or 3 wins, 7 or 11 loses, 12 pushes
 * - Any other number establishes a don't come point
 * - After point: 7 wins, come point loses
 */
function calculateDontCome(
  bet: Bet, total: number, _d1: number, _d2: number,
  phase: GamePhase, point: number | null
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  if (bet.point === undefined) {
    if (total === 2 || total === 3) {
      return { payout: bet.amount, outcome: 'win' };
    }
    if (total === 7 || total === 11) {
      return { payout: 0, outcome: 'lose' };
    }
    if (total === 12) {
      return { payout: 0, outcome: 'push' };  // Bar 12
    }
    return { payout: 0, outcome: 'come_point' };
  }

  // Don't come with established point
  if (total === 7) {
    return { payout: bet.amount, outcome: 'win' };
  }
  if (total === bet.point) {
    return { payout: 0, outcome: 'lose' };
  }
  return { payout: 0, outcome: 'stand' };
}

/**
 * Pass Line Odds bet - true odds behind the pass line.
 * Only active when a point is established.
 * Payouts: 4/10 = 2:1, 5/9 = 3:2, 6/8 = 6:5
 */
function calculatePassOdds(
  bet: Bet, total: number, _d1: number, _d2: number,
  phase: GamePhase, point: number | null
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  if (phase !== 'point' || point === null) {
    return { payout: 0, outcome: 'stand' };
  }

  const betPoint = bet.point ?? point;

  if (total === betPoint) {
    // Point made - pay true odds
    const odds = getBetOdds(BetType.PASS_ODDS, betPoint);
    return { payout: Math.floor(bet.amount * odds), outcome: 'win' };
  }
  if (total === 7) {
    return { payout: 0, outcome: 'lose' };
  }
  return { payout: 0, outcome: 'stand' };
}

/**
 * Don't Pass Odds (Lay odds) - true odds behind don't pass.
 * Pays: 4/10 = 1:2, 5/9 = 2:3, 6/8 = 5:6
 */
function calculateDontPassOdds(
  bet: Bet, total: number, _d1: number, _d2: number,
  phase: GamePhase, point: number | null
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  if (phase !== 'point' || point === null) {
    return { payout: 0, outcome: 'stand' };
  }

  const betPoint = bet.point ?? point;

  if (total === 7) {
    // Seven out - lay odds win
    const odds = getBetOdds(BetType.DONT_PASS_ODDS, betPoint);
    return { payout: Math.floor(bet.amount * odds), outcome: 'win' };
  }
  if (total === betPoint) {
    return { payout: 0, outcome: 'lose' };
  }
  return { payout: 0, outcome: 'stand' };
}

/**
 * Come Odds - true odds on a come bet point.
 */
function calculateComeOdds(
  bet: Bet, total: number, _d1: number, _d2: number,
  phase: GamePhase, point: number | null
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  if (bet.point === undefined) {
    return { payout: 0, outcome: 'stand' };
  }

  if (total === bet.point) {
    const odds = getBetOdds(BetType.COME_ODDS, bet.point);
    return { payout: Math.floor(bet.amount * odds), outcome: 'win' };
  }
  if (total === 7) {
    return { payout: 0, outcome: 'lose' };
  }
  return { payout: 0, outcome: 'stand' };
}

/**
 * Don't Come Odds - lay odds on a don't come point.
 */
function calculateDontComeOdds(
  bet: Bet, total: number, _d1: number, _d2: number,
  phase: GamePhase, point: number | null
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  if (bet.point === undefined) {
    return { payout: 0, outcome: 'stand' };
  }

  if (total === 7) {
    const odds = getBetOdds(BetType.DONT_COME_ODDS, bet.point);
    return { payout: Math.floor(bet.amount * odds), outcome: 'win' };
  }
  if (total === bet.point) {
    return { payout: 0, outcome: 'lose' };
  }
  return { payout: 0, outcome: 'stand' };
}

/**
 * Place bet logic:
 * - Wins if the placed number rolls before a 7
 * - Loses if 7 rolls first
 * - Other numbers: no action
 * 
 * Payouts: 4/10 = 9:5, 5/9 = 7:5, 6/8 = 7:6
 */
function calculatePlaceBet(
  bet: Bet, total: number
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  const placeNumber = parseInt(bet.type.replace('PLACE_', ''));
  
  if (total === 7) {
    return { payout: 0, outcome: 'lose' };
  }
  if (total === placeNumber) {
    const odds = getBetOdds(bet.type);
    return { payout: Math.floor(bet.amount * odds), outcome: 'win' };
  }
  return { payout: 0, outcome: 'stand' };
}

/**
 * Buy bet - true odds with 5% commission.
 * Same win/lose conditions as place bets but true odds payout.
 */
function calculateBuyBet(
  bet: Bet, total: number
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  const buyNumber = parseInt(bet.type.replace('BUY_', ''));
  
  if (total === 7) {
    return { payout: 0, outcome: 'lose' };
  }
  if (total === buyNumber) {
    const odds = getBetOdds(bet.type);
    // Commission is typically taken upfront (already deducted from bankroll)
    return { payout: Math.floor(bet.amount * odds), outcome: 'win' };
  }
  return { payout: 0, outcome: 'stand' };
}

/**
 * Lay bet - betting against a number with true odds.
 * Wins if 7 comes before the laid number.
 */
function calculateLayBet(
  bet: Bet, total: number
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  const layNumber = parseInt(bet.type.replace('LAY_', ''));
  
  if (total === 7) {
    const odds = getBetOdds(bet.type);
    return { payout: Math.floor(bet.amount * odds), outcome: 'win' };
  }
  if (total === layNumber) {
    return { payout: 0, outcome: 'lose' };
  }
  return { payout: 0, outcome: 'stand' };
}

/**
 * Field bet - one-roll bet:
 * - 2 pays 2:1 (some casinos 3:1)
 * - 12 pays 3:1 (some casinos 2:1) - we use 3:1 for 12
 * - 3, 4, 9, 10, 11 pay 1:1
 * - All other numbers (5, 6, 7, 8) lose
 */
function calculateField(
  bet: Bet, total: number
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  if (total === 2) {
    return { payout: bet.amount * 2, outcome: 'win' };  // 2:1
  }
  if (total === 12) {
    return { payout: bet.amount * 3, outcome: 'win' };  // 3:1
  }
  if ([3, 4, 9, 10, 11].includes(total)) {
    return { payout: bet.amount, outcome: 'win' };  // Even money
  }
  return { payout: 0, outcome: 'lose' };  // 5, 6, 7, 8 lose
}

/**
 * Hardway bet logic:
 * - Wins if the hardway combination rolls before 7 or easy version
 * - Hard 4 = (2,2), Hard 6 = (3,3), Hard 8 = (4,4), Hard 10 = (5,5)
 * - Payouts: Hard 4/10 = 7:1, Hard 6/8 = 9:1
 * 
 * A hardway loses on:
 * - 7 rolling
 * - The easy version of the number (e.g., 1+3 or 3+1 for 4)
 */
function calculateHardway(
  bet: Bet, total: number, isHard: boolean, hardNumber: number
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  if (total === 7) {
    return { payout: 0, outcome: 'lose' };  // Seven out kills hardways
  }
  if (total === hardNumber) {
    if (isHard) {
      // Hardway made!
      const odds = getBetOdds(bet.type);
      return { payout: Math.floor(bet.amount * odds), outcome: 'win' };
    } else {
      // Easy version rolled - hardway loses
      return { payout: 0, outcome: 'lose' };
    }
  }
  return { payout: 0, outcome: 'stand' };
}

/**
 * Hop bet - bet on a specific dice combination:
 * - Easy hop (e.g., 1+2): 15:1 (two ways to roll)
 * - Hard hop (e.g., 1+1): 30:1 (one way to roll)
 */
function calculateHopBet(
  bet: Bet, d1: number, d2: number
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  const hopDice = bet.hopDice;
  if (!hopDice) return { payout: 0, outcome: 'lose' };

  const [h1, h2] = hopDice;
  
  // Check if dice match the hop combination (order doesn't matter)
  const diceMatches = (d1 === h1 && d2 === h2) || (d1 === h2 && d2 === h1);
  
  if (!diceMatches) {
    return { payout: 0, outcome: 'lose' };
  }

  // Determine if this is a hard hop (matching dice)
  const isHardHop = h1 === h2;
  const multiplier = isHardHop ? 30 : 15;
  
  return { payout: bet.amount * multiplier, outcome: 'win' };
}

/**
 * C&E (Craps and Eleven) - split bet:
 * - Half goes to Any Craps (7:1)
 * - Half goes to Yo 11 (15:1)
 * - If 2, 3, or 12: craps portion wins
 * - If 11: Yo portion wins
 * - Anything else: lose
 */
function calculateCAndE(
  bet: Bet, total: number
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  const halfBet = bet.amount / 2;
  
  if ([2, 3, 12].includes(total)) {
    // Craps hits - half the bet pays 7:1
    return { payout: Math.floor(halfBet * 7), outcome: 'win' };
  }
  if (total === 11) {
    // Yo hits - half the bet pays 15:1
    return { payout: Math.floor(halfBet * 15), outcome: 'win' };
  }
  return { payout: 0, outcome: 'lose' };
}

/**
 * World / Whirl bet - split 5 ways:
 * - 1/5 on each horn number (2, 3, 11, 12)
 * - 1/5 on Any 7
 * - Horn 2/12 pay 30:1, Horn 3/11 pay 15:1
 * - Any 7 pays 4:1
 * - On 7: push (win 4:1 on 1/5 = 4/5, lose 4/5, net push)
 */
function calculateWorld(
  bet: Bet, total: number
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  const fifth = bet.amount / 5;
  
  if (total === 2 || total === 12) {
    // Horn 2 or 12 wins 30:1 on 1/5, other 4/5 lose
    const win = Math.floor(fifth * 30);
    return { payout: win, outcome: 'win' };
  }
  if (total === 3 || total === 11) {
    // Horn 3 or 11 wins 15:1 on 1/5, other 4/5 lose
    const win = Math.floor(fifth * 15);
    return { payout: win, outcome: 'win' };
  }
  if (total === 7) {
    // Any 7 portion wins 4:1 on 1/5 = 4/5, losing horn = 4/5
    // Net = push
    const win = Math.floor(fifth * 4);
    const loss = fifth * 4;
    const net = win - loss;
    if (net > 0) return { payout: net, outcome: 'win' };
    if (net < 0) return { payout: 0, outcome: 'lose' };
    return { payout: 0, outcome: 'push' };
  }
  return { payout: 0, outcome: 'lose' };
}

/**
 * ATS (All, Tall, Small) bets:
 * - These are "fire and forget" bets placed before come-out
 * - They stay active until a 7-out or the requirement is met
 * 
 * Small: Numbers 2, 3, 4, 5, 6 must all hit before 7-out. Pays 34:1
 * Tall: Numbers 4, 5, 6, 8, 9, 10 must all hit before 7-out. Pays 34:1
 * All: Both Small and Tall (all numbers 2-12 except 7) before 7-out. Pays 175:1
 */
function calculateATS(
  bet: Bet, total: number, gameState: GameState
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  const numbersHit = bet.numbersHit || new Set<number>();
  
  // On a 7, all ATS bets lose
  if (total === 7) {
    return { payout: 0, outcome: 'lose' };
  }

  // Track the number hit
  const newNumbersHit = new Set(numbersHit);
  newNumbersHit.add(total);

  let requiredNumbers: number[];
  let payoutMultiplier: number;

  switch (bet.type) {
    case BetType.ATS_SMALL:
      requiredNumbers = [2, 3, 4, 5, 6];
      payoutMultiplier = 34;
      break;
    case BetType.ATS_TALL:
      requiredNumbers = [4, 5, 6, 8, 9, 10];
      payoutMultiplier = 34;
      break;
    case BetType.ATS_ALL:
      requiredNumbers = [2, 3, 4, 5, 6, 8, 9, 10, 11, 12];
      payoutMultiplier = 175;
      break;
    default:
      return { payout: 0, outcome: 'stand' };
  }

  // Check if all required numbers have been hit
  const allHit = requiredNumbers.every(n => newNumbersHit.has(n));
  if (allHit) {
    return { payout: Math.floor(bet.amount * payoutMultiplier), outcome: 'win' };
  }

  // Bet continues - we store updated numbersHit via the bet object
  bet.numbersHit = newNumbersHit;
  return { payout: 0, outcome: 'stand' };
}

/**
 * Fire Bet:
 * - Placed before come-out
 * - Tracks how many DISTINCT points are made before a 7-out
 * - A "point" is a number established and then made (not just established)
 * - Payouts based on unique points made:
 *   - 0-2 points: lose
 *   - 3 points: 2:1
 *   - 4 points: 25:1
 *   - 5 points: 250:1
 *   - 6 points: 1000:1
 */
function calculateFire(
  bet: Bet, total: number, gameState: GameState
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  // Fire bet only resolves on a 7-out
  if (total !== 7) {
    return { payout: 0, outcome: 'stand' };
  }

  // Seven out - count how many unique points were made
  const pointsMadeCount = gameState.pointsMade.size;
  const payoutMultiplier = FIRE_BET_PAYOUTS[pointsMadeCount] || 0;

  if (payoutMultiplier > 0) {
    return { payout: Math.floor(bet.amount * payoutMultiplier), outcome: 'win' };
  }
  return { payout: 0, outcome: 'lose' };
}

/**
 * Repeater Bets:
 * - Each number must be rolled a specific number of times before 7-out
 * - Repeater 4 = 4 hits, Repeater 5 = 5 hits, etc.
 * - On 7-out, all active repeaters lose
 */
function calculateRepeater(
  bet: Bet, total: number, gameState: GameState
): { payout: number; outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point' } {
  const repeaterNumber = parseInt(bet.type.replace('REPEATER_', ''));
  
  // Seven out - all repeaters lose
  if (total === 7) {
    return { payout: 0, outcome: 'lose' };
  }

  // Track the hit
  if (total === repeaterNumber) {
    const newCount = (bet.hitCount || 0) + 1;
    bet.hitCount = newCount;

    // Check if requirement is met
    const required = parseInt(bet.type.replace('REPEATER_', ''));
    if (newCount >= required) {
      const payoutMultiplier = REPEATER_PAYOUTS[repeaterNumber] || 0;
      return { payout: Math.floor(bet.amount * payoutMultiplier), outcome: 'win' };
    }
  }

  return { payout: 0, outcome: 'stand' };
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Calculate total payout including returning the original bet amount.
 */
export function calculateTotalReturn(bet: Bet, payout: number): number {
  if (payout > 0) {
    return bet.amount + payout;  // Return original bet + winnings
  }
  return 0;  // Lost bet
}

/**
 * Format payout odds as a human-readable string.
 */
export function formatOdds(betType: BetType, point?: number): string {
  const odds = getBetOdds(betType, point);
  if (odds === 0) return 'N/A';
  if (Number.isInteger(odds)) return `${odds}:1`;
  return `${odds.toFixed(2)}:1`;
}

