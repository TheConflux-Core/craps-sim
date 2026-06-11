/**
 * Craps Game Engine - Betting Strategies
 * 
 * A collection of well-known craps betting strategies, each returning
 * the recommended bets for a given game state and player.
 * 
 * Strategies range from conservative (low house edge) to aggressive
 * (high variance). Each includes descriptions and risk assessments.
 */

import {
  BetAction,
  BetType,
  GameState,
  Player,
  Strategy,
  POINT_NUMBERS,
  INSIDE_NUMBERS,
} from './types';

// ============================================================================
// STRATEGY DEFINITIONS
// ============================================================================

/**
 * All available strategies as a map.
 */
export const STRATEGIES: Record<string, Strategy> = {};

/**
 * Register a strategy.
 */
function registerStrategy(strategy: Strategy): void {
  STRATEGIES[strategy.name] = strategy;
}

// ============================================================================
// PASS LINE + MAX ODDS
// ============================================================================

registerStrategy({
  name: 'PassLineOdds',
  description: 'Pass Line with maximum odds behind the line. The pass line bet has a 1.41% house edge, but odds bets have 0% house edge. This is one of the best strategies mathematically. Risk: Low-Medium. Requires patience.',

  decide(state: GameState, player: Player, minBet: number): BetAction[] {
    const actions: BetAction[] = [];
    const hasPassLine = player.bets.some(b => b.type === BetType.PASS_LINE);

    // Always have a pass line bet during come-out
    if (!hasPassLine && state.phase === 'come-out') {
      actions.push({ type: BetType.PASS_LINE, amount: minBet });
    }

    // When point is established, add max odds (typically 3x-5x depending on casino)
    if (state.phase === 'point' && state.point !== null) {
      const hasOdds = player.bets.some(b => b.type === BetType.PASS_ODDS);
      if (!hasOdds) {
        // Max odds multiplier (3-4-5x is common; we use 3x for conservative)
        const oddsMultiplier = getOddsMultiplier(state.point);
        const oddsAmount = Math.min(
          player.bankroll,
          getPassLineBet(player) * oddsMultiplier
        );
        if (oddsAmount >= minBet) {
          actions.push({
            type: BetType.PASS_ODDS,
            amount: oddsAmount,
            point: state.point,
          });
        }
      }
    }

    return actions;
  },
});

function getPassLineBet(player: Player): number {
  const passLine = player.bets.find(b => b.type === BetType.PASS_LINE);
  return passLine?.amount || 0;
}

function getOddsMultiplier(point: number): number {
  // 3-4-5x odds typical: 6/8 = 5x, 5/9 = 4x, 4/10 = 3x
  switch (point) {
    case 4: case 10: return 3;
    case 5: case 9: return 4;
    case 6: case 8: return 5;
    default: return 3;
  }
}

// ============================================================================
// DON'T PASS (DARK SIDE)
// ============================================================================

registerStrategy({
  name: 'DontPass',
  description: 'Don\'t Pass with lay odds. The "dark side" strategy. Don\'t pass has a 1.36% house edge (slightly better than pass line). Wins when shooter sevens out. Socially unpopular but mathematically sound. Risk: Low.',

  decide(state: GameState, player: Player, minBet: number): BetAction[] {
    const actions: BetAction[] = [];
    const hasDontPass = player.bets.some(b => b.type === BetType.DONT_PASS);

    if (!hasDontPass && state.phase === 'come-out') {
      actions.push({ type: BetType.DONT_PASS, amount: minBet });
    }

    // Add lay odds when point is established
    if (state.phase === 'point' && state.point !== null) {
      const hasOdds = player.bets.some(b => b.type === BetType.DONT_PASS_ODDS);
      if (!hasOdds) {
        // Lay odds require more capital (you're betting against)
        const oddsAmount = Math.min(
          player.bankroll,
          getDontPassBet(player) * 3
        );
        if (oddsAmount >= minBet) {
          actions.push({
            type: BetType.DONT_PASS_ODDS,
            amount: oddsAmount,
            point: state.point,
          });
        }
      }
    }

    return actions;
  },
});

function getDontPassBet(player: Player): number {
  const dontPass = player.bets.find(b => b.type === BetType.DONT_PASS);
  return dontPass?.amount || 0;
}

// ============================================================================
// PLACE 6 AND 8
// ============================================================================

registerStrategy({
  name: 'Place6and8',
  description: 'Place the 6 and 8. These are the most commonly placed numbers because they have the lowest house edge on place bets (1.52%). Both numbers have 5 ways to win vs 6 ways to lose. Risk: Medium.',

  decide(state: GameState, player: Player, minBet: number): BetAction[] {
    const actions: BetAction[] = [];
    
    // Place 6 and 8 in units of $6 (for clean 7:6 payout)
    const betUnit = Math.max(minBet, 6);
    
    if (state.phase === 'point') {
      const has6 = player.bets.some(b => b.type === BetType.PLACE_6);
      const has8 = player.bets.some(b => b.type === BetType.PLACE_8);

      if (!has6 && player.bankroll >= betUnit) {
        actions.push({ type: BetType.PLACE_6, amount: betUnit });
      }
      if (!has8 && player.bankroll >= betUnit) {
        actions.push({ type: BetType.PLACE_8, amount: betUnit });
      }
    }

    return actions;
  },
});

// ============================================================================
// ACROSS (ALL PLACE NUMBERS)
// ============================================================================

registerStrategy({
  name: 'Across',
  description: 'Place all six numbers across: 4, 5, 6, 8, 9, 10. Covers the entire place bet area. High hit frequency (about 27 of 36 rolls are place numbers before a 7). Risk: Medium-High. Requires significant bankroll.',

  decide(state: GameState, player: Player, minBet: number): BetAction[] {
    const actions: BetAction[] = [];
    
    if (state.phase !== 'point') return actions;

    // Bet amounts per number (optimized for payout ratios)
    const bets: Array<{ type: BetType; amount: number }> = [
      { type: BetType.PLACE_4, amount: Math.max(minBet, 5) * 2 },    // 9:5
      { type: BetType.PLACE_5, amount: Math.max(minBet, 5) },        // 7:5
      { type: BetType.PLACE_6, amount: Math.max(minBet, 6) },        // 7:6
      { type: BetType.PLACE_8, amount: Math.max(minBet, 6) },        // 7:6
      { type: BetType.PLACE_9, amount: Math.max(minBet, 5) },        // 7:5
      { type: BetType.PLACE_10, amount: Math.max(minBet, 5) * 2 },   // 9:5
    ];

    let remaining = player.bankroll;
    for (const b of bets) {
      const alreadyBet = player.bets.some(bet => bet.type === b.type);
      if (!alreadyBet && remaining >= b.amount) {
        actions.push({ type: b.type, amount: b.amount });
        remaining -= b.amount;
      }
    }

    return actions;
  },
});

// ============================================================================
// INSIDE (5, 6, 8, 9)
// ============================================================================

registerStrategy({
  name: 'Inside',
  description: 'Place inside numbers: 5, 6, 8, 9. Excludes the 4 and 10 which have higher house edge. Good hit frequency while keeping action manageable. Risk: Medium.',

  decide(state: GameState, player: Player, minBet: number): BetAction[] {
    const actions: BetAction[] = [];
    
    if (state.phase !== 'point') return actions;

    const bets: Array<{ type: BetType; amount: number }> = [
      { type: BetType.PLACE_5, amount: Math.max(minBet, 5) },
      { type: BetType.PLACE_6, amount: Math.max(minBet, 6) },
      { type: BetType.PLACE_8, amount: Math.max(minBet, 6) },
      { type: BetType.PLACE_9, amount: Math.max(minBet, 5) },
    ];

    let remaining = player.bankroll;
    for (const b of bets) {
      const alreadyBet = player.bets.some(bet => bet.type === b.type);
      if (!alreadyBet && remaining >= b.amount) {
        actions.push({ type: b.type, amount: b.amount });
        remaining -= b.amount;
      }
    }

    return actions;
  },
});

// ============================================================================
// IRON CROSS
// ============================================================================

registerStrategy({
  name: 'IronCross',
  description: 'Pass line + field + place 5, 6, 8. Covers every number except 7. You win on every roll except 7. When 7 comes (6 ways), you lose the field + places but win pass line on come-out or lose everything on 7-out. Risk: High variance.',

  decide(state: GameState, player: Player, minBet: number): BetAction[] {
    const actions: BetAction[] = [];
    const betUnit = Math.max(minBet, 5);

    // Always have pass line
    const hasPassLine = player.bets.some(b => b.type === BetType.PASS_LINE);
    if (!hasPassLine && state.phase === 'come-out') {
      actions.push({ type: BetType.PASS_LINE, amount: betUnit });
    }

    if (state.phase === 'point') {
      // Add field every roll
      const hasField = player.bets.some(b => b.type === BetType.FIELD);
      if (!hasField && player.bankroll >= betUnit) {
        actions.push({ type: BetType.FIELD, amount: betUnit });
      }

      // Place 5, 6, 8
      const placeBets = [
        { type: BetType.PLACE_5, amount: betUnit },
        { type: BetType.PLACE_6, amount: Math.max(betUnit, 6) },
        { type: BetType.PLACE_8, amount: Math.max(betUnit, 6) },
      ];

      let remaining = player.bankroll;
      for (const b of placeBets) {
        const alreadyBet = player.bets.some(bet => bet.type === b.type);
        if (!alreadyBet && remaining >= b.amount) {
          actions.push({ type: b.type, amount: b.amount });
          remaining -= b.amount;
        }
      }
    }

    return actions;
  },
});

// ============================================================================
// THREE POINT MOLLY
// ============================================================================

registerStrategy({
  name: 'ThreePointMolly',
  description: 'Pass line with odds + up to 2 come bets with odds. "Three points" refers to having up to 3 numbers working at once. Spreads risk across multiple numbers with odds (0% house edge). Risk: Medium. Bankroll-intensive.',

  decide(state: GameState, player: Player, minBet: number): BetAction[] {
    const actions: BetAction[] = [];
    const betUnit = Math.max(minBet, 5);

    // Always have pass line
    const hasPassLine = player.bets.some(b => b.type === BetType.PASS_LINE);
    if (!hasPassLine) {
      actions.push({ type: BetType.PASS_LINE, amount: betUnit });
    }

    // Add pass line odds when point is set
    if (state.phase === 'point' && state.point !== null) {
      const hasPassOdds = player.bets.some(b => b.type === BetType.PASS_ODDS);
      if (!hasPassOdds && player.bankroll >= betUnit * 2) {
        const oddsAmount = betUnit * getOddsMultiplier(state.point);
        if (player.bankroll >= oddsAmount) {
          actions.push({
            type: BetType.PASS_ODDS,
            amount: oddsAmount,
            point: state.point,
          });
        }
      }

      // Count existing come bets
      const comeBets = player.bets.filter(b => b.type === BetType.COME);
      const establishedComeBets = comeBets.filter(b => b.point !== undefined);

      // Add up to 2 come bets
      if (comeBets.length < 2 && player.bankroll >= betUnit) {
        actions.push({ type: BetType.COME, amount: betUnit });
      }

      // Add odds to established come bets
      for (const comeBet of establishedComeBets) {
        const hasOdds = player.bets.some(
          b => b.type === BetType.COME_ODDS && b.point === comeBet.point
        );
        if (!hasOdds && comeBet.point !== undefined && player.bankroll >= betUnit * 2) {
          const oddsAmount = betUnit * getOddsMultiplier(comeBet.point);
          if (player.bankroll >= oddsAmount) {
            actions.push({
              type: BetType.COME_ODDS,
              amount: oddsAmount,
              point: comeBet.point,
            });
          }
        }
      }
    }

    return actions;
  },
});

// ============================================================================
// HEDGE STRATEGY
// ============================================================================

registerStrategy({
  name: 'HedgeStrategy',
  description: 'Pass line + any 7 on come-out roll. Hedges the pass line by betting any 7 (4:1) during come-out. If 7 hits, pass line wins even money but you also win 4:1 on any 7. Net: win 5x. But hedging increases house edge overall. Risk: Low on come-out, Medium after.',

  decide(state: GameState, player: Player, minBet: number): BetAction[] {
    const actions: BetAction[] = [];
    const betUnit = Math.max(minBet, 5);

    // Always have pass line
    const hasPassLine = player.bets.some(b => b.type === BetType.PASS_LINE);
    if (!hasPassLine) {
      actions.push({ type: BetType.PASS_LINE, amount: betUnit });
    }

    // Hedge on come-out with any 7
    if (state.phase === 'come-out') {
      const hasAny7 = player.bets.some(b => b.type === BetType.ANY_7);
      if (!hasAny7 && player.bankroll >= betUnit) {
        // Bet 1/5 of pass line on any 7 for proper hedge
        const hedgeAmount = Math.max(Math.floor(betUnit / 5), minBet);
        if (player.bankroll >= hedgeAmount) {
          actions.push({ type: BetType.ANY_7, amount: hedgeAmount });
        }
      }
    }

    return actions;
  },
});

// ============================================================================
// AGGRESSIVE HORN
// ============================================================================

registerStrategy({
  name: 'AggressiveHorn',
  description: 'Horn bets + hardways. High-risk, high-reward strategy. Horn numbers (2, 3, 11, 12) hit 6/36 times. Hardways are long shots but pay well. This is a "action player" strategy. Risk: Very High.',

  decide(state: GameState, player: Player, minBet: number): BetAction[] {
    const actions: BetAction[] = [];
    const betUnit = Math.max(minBet, 4); // Horn bets should be divisible by 4

    // Horn bets (must be divisible by 4 for clean split)
    const hasHorn2 = player.bets.some(b => b.type === BetType.HORN_2);
    const hasHorn3 = player.bets.some(b => b.type === BetType.HORN_3);
    const hasHorn11 = player.bets.some(b => b.type === BetType.HORN_11);
    const hasHorn12 = player.bets.some(b => b.type === BetType.HORN_12);

    let remaining = player.bankroll;
    const hornUnit = Math.max(minBet, 1);

    if (!hasHorn2 && remaining >= hornUnit) {
      actions.push({ type: BetType.HORN_2, amount: hornUnit });
      remaining -= hornUnit;
    }
    if (!hasHorn3 && remaining >= hornUnit) {
      actions.push({ type: BetType.HORN_3, amount: hornUnit });
      remaining -= hornUnit;
    }
    if (!hasHorn11 && remaining >= hornUnit) {
      actions.push({ type: BetType.HORN_11, amount: hornUnit });
      remaining -= hornUnit;
    }
    if (!hasHorn12 && remaining >= hornUnit) {
      actions.push({ type: BetType.HORN_12, amount: hornUnit });
      remaining -= hornUnit;
    }

    // Add hardways
    const hardways: BetType[] = [BetType.HARD_4, BetType.HARD_6, BetType.HARD_8, BetType.HARD_10];
    for (const hw of hardways) {
      const alreadyBet = player.bets.some(b => b.type === hw);
      if (!alreadyBet && remaining >= minBet) {
        actions.push({ type: hw, amount: minBet });
        remaining -= minBet;
      }
    }

    return actions;
  },
});

// ============================================================================
// FIRE CHASER
// ============================================================================

registerStrategy({
  name: 'FireChaser',
  description: 'Fire bet + ATS + place numbers. Long-shot strategy chasing the big payouts. Fire bet can pay up to 1000:1, ATS All pays 175:1. Combined with place numbers for action. Risk: Very High. High variance.',

  decide(state: GameState, player: Player, minBet: number): BetAction[] {
    const actions: BetAction[] = [];
    const betUnit = Math.max(minBet, 1);

    // Fire bet (placed at start of hand)
    const hasFire = player.bets.some(b => b.type === BetType.FIRE);
    if (!hasFire && state.phase === 'come-out' && player.bankroll >= betUnit) {
      actions.push({ type: BetType.FIRE, amount: betUnit });
    }

    // ATS bets (placed at start of hand)
    const hasATSAll = player.bets.some(b => b.type === BetType.ATS_ALL);
    const hasATSTall = player.bets.some(b => b.type === BetType.ATS_TALL);
    const hasATSSmall = player.bets.some(b => b.type === BetType.ATS_SMALL);

    if (!hasATSAll && state.phase === 'come-out' && player.bankroll >= betUnit) {
      actions.push({ type: BetType.ATS_ALL, amount: betUnit });
    }
    if (!hasATSTall && state.phase === 'come-out' && player.bankroll >= betUnit) {
      actions.push({ type: BetType.ATS_TALL, amount: betUnit });
    }
    if (!hasATSSmall && state.phase === 'come-out' && player.bankroll >= betUnit) {
      actions.push({ type: BetType.ATS_SMALL, amount: betUnit });
    }

    // Place 6 and 8 for steady action
    if (state.phase === 'point') {
      const placeBets = [
        { type: BetType.PLACE_6, amount: Math.max(betUnit, 6) },
        { type: BetType.PLACE_8, amount: Math.max(betUnit, 6) },
      ];

      let remaining = player.bankroll;
      for (const b of placeBets) {
        const alreadyBet = player.bets.some(bet => bet.type === b.type);
        if (!alreadyBet && remaining >= b.amount) {
          actions.push({ type: b.type, amount: b.amount });
          remaining -= b.amount;
        }
      }
    }

    return actions;
  },
});

// ============================================================================
// CONSERVATIVE
// ============================================================================

registerStrategy({
  name: 'Conservative',
  description: 'Pass line only, minimum bet. The simplest and safest strategy. Only bet on the pass line at minimum. Lowest house edge but also lowest action. Risk: Very Low.',

  decide(state: GameState, player: Player, minBet: number): BetAction[] {
    const actions: BetAction[] = [];

    if (state.phase === 'come-out') {
      const hasPassLine = player.bets.some(b => b.type === BetType.PASS_LINE);
      if (!hasPassLine && player.bankroll >= minBet) {
        actions.push({ type: BetType.PASS_LINE, amount: minBet });
      }
    }

    return actions;
  },
});

// ============================================================================
// MARTINGALE
// ============================================================================

registerStrategy({
  name: 'Martingale',
  description: 'Double your pass line bet after each loss. Classic betting progression. Recovers all previous losses plus one unit on a win. Theoretically works with infinite bankroll, but table limits and finite bankroll make it risky. Risk: High (can lead to large bets quickly).',

  decide(state: GameState, player: Player, minBet: number): BetAction[] {
    const actions: BetAction[] = [];

    if (state.phase !== 'come-out') return actions;

    const hasPassLine = player.bets.some(b => b.type === BetType.PASS_LINE);
    if (hasPassLine) return actions;

    // Track losses to determine bet size
    const consecutiveLosses = getConsecutiveLosses(player);
    const betMultiplier = Math.pow(2, consecutiveLosses);
    const betAmount = minBet * betMultiplier;

    if (player.bankroll >= betAmount) {
      actions.push({ type: BetType.PASS_LINE, amount: betAmount });
    } else {
      // Can't afford the progression, reset to minimum
      actions.push({ type: BetType.PASS_LINE, amount: minBet });
    }

    return actions;
  },
});

/**
 * Estimate consecutive losses based on session stats.
 * This is a simplified tracking - in a real implementation,
 * you'd want more detailed history.
 */
function getConsecutiveLosses(player: Player): number {
  // Simple heuristic based on profit/loss ratio
  if (player.wins === 0 && player.losses > 0) {
    return Math.min(player.losses, 6); // Cap at 6 to prevent catastrophic bets
  }
  const lossRatio = player.losses / Math.max(player.wins, 1);
  return Math.min(Math.floor(lossRatio), 6);
}

// ============================================================================
// FIBONACCI
// ============================================================================

registerStrategy({
  name: 'Fibonacci',
  description: 'Fibonacci sequence progression on pass line losses. Less aggressive than Martingale. After a loss, increase by the next Fibonacci number. After a win, go back two steps. Slower growth than Martingale. Risk: Medium-High.',

  decide(state: GameState, player: Player, minBet: number): BetAction[] {
    const actions: BetAction[] = [];

    if (state.phase !== 'come-out') return actions;

    const hasPassLine = player.bets.some(b => b.type === BetType.PASS_LINE);
    if (hasPassLine) return actions;

    // Fibonacci sequence: 1, 1, 2, 3, 5, 8, 13, 21, 34, ...
    const fibIndex = Math.min(getConsecutiveLosses(player), 9);
    const fibMultiplier = getFibonacci(fibIndex);
    const betAmount = minBet * fibMultiplier;

    if (player.bankroll >= betAmount) {
      actions.push({ type: BetType.PASS_LINE, amount: betAmount });
    } else {
      actions.push({ type: BetType.PASS_LINE, amount: minBet });
    }

    return actions;
  },
});

/**
 * Get the nth Fibonacci number.
 */
function getFibonacci(n: number): number {
  if (n <= 0) return 1;
  if (n === 1) return 1;
  let a = 1, b = 1;
  for (let i = 2; i <= n; i++) {
    [a, b] = [b, a + b];
  }
  return b;
}

// ============================================================================
// REGRESSION
// ============================================================================

registerStrategy({
  name: 'Regression',
  description: 'Hit and reduce strategy. Place 6 and 8, then after first hit, reduce to one unit. Locks in profit after a hit, then rides the rest. Good for grinding out small wins. Risk: Low-Medium.',

  decide(state: GameState, player: Player, minBet: number): BetAction[] {
    const actions: BetAction[] = [];
    const betUnit = Math.max(minBet, 6);

    if (state.phase !== 'point') return actions;

    const has6 = player.bets.some(b => b.type === BetType.PLACE_6);
    const has8 = player.bets.some(b => b.type === BetType.PLACE_8);

    // Check if we've already hit and regressed
    const hasRegressed = player.bets.some(
      b => (b.type === BetType.PLACE_6 || b.type === BetType.PLACE_8) &&
           (b.amount <= minBet)
    );

    if (!hasRegressed) {
      // Initial bet: 2 units on 6 and 8
      if (!has6 && player.bankroll >= betUnit * 2) {
        actions.push({ type: BetType.PLACE_6, amount: betUnit * 2 });
      }
      if (!has8 && player.bankroll >= betUnit * 2) {
        actions.push({ type: BetType.PLACE_8, amount: betUnit * 2 });
      }
    }

    return actions;
  },
});

// ============================================================================
// EXPORTS
// ============================================================================

/**
 * Get a strategy by name.
 */
export function getStrategy(name: string): Strategy | undefined {
  return STRATEGIES[name];
}

/**
 * Get all strategy names.
 */
export function getStrategyNames(): string[] {
  return Object.keys(STRATEGIES);
}

/**
 * Get all strategies as an array.
 */
export function getAllStrategies(): Strategy[] {
  return Object.values(STRATEGIES);
}

/**
 * Get bets to place for a strategy.
 */
export function getStrategyBets(
  strategyName: string,
  state: GameState,
  player: Player,
  minBet: number = 5
): BetAction[] {
  const strategy = getStrategy(strategyName);
  if (!strategy) return [];
  return strategy.decide(state, player, minBet);
}
