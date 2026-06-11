/**
 * Craps Game Engine - Type Definitions
 * 
 * Complete type system for a casino-accurate craps simulator.
 * Covers all standard craps bets found in modern casinos.
 */

// ============================================================================
// BET TYPES
// ============================================================================

/**
 * All possible bet types in craps.
 * Organized by category: Line bets, Number bets, Proposition bets, etc.
 */
export enum BetType {
  // --- Line Bets (Contract Bets) ---
  /** Pass Line: Wins on 7/11 come out, loses on 2/3/12, point must repeat */
  PASS_LINE = 'PASS_LINE',
  /** Don't Pass: Wins on 2/3 come out, loses on 7/11, 12 is push, point must 7-out */
  DONT_PASS = 'DONT_PASS',
  /** Come: Like Pass Line but placed after point is established */
  COME = 'COME',
  /** Don't Come: Like Don't Pass but placed after point is established */
  DONT_COME = 'DONT_COME',

  // --- Odds Bets (Behind the line) ---
  /** Free odds on Pass Line (true odds payout) */
  PASS_ODDS = 'PASS_ODDS',
  /** Free odds on Don't Pass (lay odds, true odds payout) */
  DONT_PASS_ODDS = 'DONT_PASS_ODDS',
  /** Free odds on Come bet */
  COME_ODDS = 'COME_ODDS',
  /** Free odds on Don't Come bet */
  DONT_COME_ODDS = 'DONT_COME_ODDS',

  // --- Place Bets ---
  /** Place 4: Wins if 4 rolls before 7 */
  PLACE_4 = 'PLACE_4',
  /** Place 5: Wins if 5 rolls before 7 */
  PLACE_5 = 'PLACE_5',
  /** Place 6: Wins if 6 rolls before 7 */
  PLACE_6 = 'PLACE_6',
  /** Place 8: Wins if 8 rolls before 7 */
  PLACE_8 = 'PLACE_8',
  /** Place 9: Wins if 9 rolls before 7 */
  PLACE_9 = 'PLACE_9',
  /** Place 10: Wins if 10 rolls before 7 */
  PLACE_10 = 'PLACE_10',

  // --- Buy Bets (true odds minus commission) ---
  BUY_4 = 'BUY_4',
  BUY_5 = 'BUY_5',
  BUY_6 = 'BUY_6',
  BUY_8 = 'BUY_8',
  BUY_9 = 'BUY_9',
  BUY_10 = 'BUY_10',

  // --- Lay Bets (true odds minus commission, bet against number) ---
  LAY_4 = 'LAY_4',
  LAY_5 = 'LAY_5',
  LAY_6 = 'LAY_6',
  LAY_8 = 'LAY_8',
  LAY_9 = 'LAY_9',
  LAY_10 = 'LAY_10',

  // --- Field Bet ---
  /** Field: One-roll bet on 2,3,4,9,10,11,12 */
  FIELD = 'FIELD',

  // --- Hardway Bets ---
  /** Hard 4: Both dice show 2 before 7 or easy 4 */
  HARD_4 = 'HARD_4',
  /** Hard 6: Both dice show 3 before 7 or easy 6 */
  HARD_6 = 'HARD_6',
  /** Hard 8: Both dice show 4 before 7 or easy 8 */
  HARD_8 = 'HARD_8',
  /** Hard 10: Both dice show 5 before 7 or easy 10 */
  HARD_10 = 'HARD_10',

  // --- One-Roll Proposition Bets ---
  /** Any 7: Wins if total is 7 */
  ANY_7 = 'ANY_7',
  /** Any Craps: Wins if 2, 3, or 12 */
  ANY_CRAPS = 'ANY_CRAPS',
  /** Craps 2 (Aces): Wins if 2 */
  CRAPS_2 = 'CRAPS_2',
  /** Craps 3 (Ace-Deuce): Wins if 3 */
  CRAPS_3 = 'CRAPS_3',
  /** Craps 12 (Boxcars): Wins if 12 */
  CRAPS_12 = 'CRAPS_12',
  /** Yo (11): Wins if 11 */
  YO_11 = 'YO_11',

  // --- Horn Bets (4-way split on 2,3,11,12) ---
  /** Horn 2: Wins if 2 */
  HORN_2 = 'HORN_2',
  /** Horn 3: Wins if 3 */
  HORN_3 = 'HORN_3',
  /** Horn 11: Wins if 11 */
  HORN_11 = 'HORN_11',
  /** Horn 12: Wins if 12 */
  HORN_12 = 'HORN_12',
  /** High/Low: 2 and 12 */
  HIGH_LOW = 'HIGH_LOW',
  /** Horn High (all horn numbers with extra on one) */

  // --- Hop Bets (specific dice combinations, one-roll) ---
  // Easy hops (non-matching dice) - two ways to roll
  HOP_1_2 = 'HOP_1_2',
  HOP_1_3 = 'HOP_1_3',
  HOP_1_4 = 'HOP_1_4',
  HOP_1_5 = 'HOP_1_5',
  HOP_1_6 = 'HOP_1_6',
  HOP_2_1 = 'HOP_2_1',
  HOP_2_3 = 'HOP_2_3',
  HOP_2_4 = 'HOP_2_4',
  HOP_2_5 = 'HOP_2_5',
  HOP_2_6 = 'HOP_2_6',
  HOP_3_1 = 'HOP_3_1',
  HOP_3_2 = 'HOP_3_2',
  HOP_3_4 = 'HOP_3_4',
  HOP_3_5 = 'HOP_3_5',
  HOP_3_6 = 'HOP_3_6',
  HOP_4_1 = 'HOP_4_1',
  HOP_4_2 = 'HOP_4_2',
  HOP_4_3 = 'HOP_4_3',
  HOP_4_5 = 'HOP_4_5',
  HOP_4_6 = 'HOP_4_6',
  HOP_5_1 = 'HOP_5_1',
  HOP_5_2 = 'HOP_5_2',
  HOP_5_3 = 'HOP_5_3',
  HOP_5_4 = 'HOP_5_4',
  HOP_5_6 = 'HOP_5_6',
  HOP_6_1 = 'HOP_6_1',
  HOP_6_2 = 'HOP_6_2',
  HOP_6_3 = 'HOP_6_3',
  HOP_6_4 = 'HOP_6_4',
  HOP_6_5 = 'HOP_6_5',
  // Hard hops (matching dice) - one way to roll, higher payout
  HOP_HARD_1_1 = 'HOP_HARD_1_1',
  HOP_HARD_2_2 = 'HOP_HARD_2_2',
  HOP_HARD_3_3 = 'HOP_HARD_3_3',
  HOP_HARD_4_4 = 'HOP_HARD_4_4',
  HOP_HARD_5_5 = 'HOP_HARD_5_5',
  HOP_HARD_6_6 = 'HOP_HARD_6_6',

  // --- C&E (Craps and Eleven) ---
  /** C&E: Split bet on Any Craps and Yo 11 */
  C_AND_E = 'C_AND_E',

  // --- World / Whirl Bet ---
  /** Whirl/World: Split horn bet + any 7 */
  WORLD = 'WORLD',

  // --- ATS (All, Tall, Small) ---
  /** All Bet: All numbers 2-12 hit before 7 */
  ATS_ALL = 'ATS_ALL',
  /** Tall Bet: All numbers 4-10 hit before 7 */
  ATS_TALL = 'ATS_TALL',
  /** Small Bet: All numbers 2-6 hit before 7 */
  ATS_SMALL = 'ATS_SMALL',

  // --- Fire Bet ---
  /** Fire Bet: Pays based on how many distinct points are made */
  FIRE = 'FIRE',

  // --- Repeater Bets ---
  /** Repeater 4: Number 4 must hit 4 times before 7 out */
  REPEATER_4 = 'REPEATER_4',
  /** Repeater 5: Number 5 must hit 5 times before 7 out */
  REPEATER_5 = 'REPEATER_5',
  /** Repeater 6: Number 6 must hit 6 times before 7 out */
  REPEATER_6 = 'REPEATER_6',
  /** Repeater 8: Number 8 must hit 8 times before 7 out */
  REPEATER_8 = 'REPEATER_8',
  /** Repeater 9: Number 9 must hit 9 times before 7 out */
  REPEATER_9 = 'REPEATER_9',
  /** Repeater 10: Number 10 must hit 10 times before 7 out */
  REPEATER_10 = 'REPEATER_10',

  // --- Bonus / Progressive ---
  /** Tall Small All combined bet */
  TALL_SMALL_ALL = 'TALL_SMALL_ALL',
}

// ============================================================================
// GAME PHASES
// ============================================================================

/** The current phase of the craps round */
export type GamePhase = 'come-out' | 'point';

// ============================================================================
// INTERFACES
// ============================================================================

/** A single bet placed by a player */
export interface Bet {
  /** Unique identifier for this bet */
  id: string;
  /** The type of bet */
  type: BetType;
  /** Dollar amount wagered */
  amount: number;
  /** Player who owns this bet (used in UI context) */
  playerId?: string;
  /** For Come/Don't Come/Odds bets, the point this bet is tied to */
  point?: number;
  /** If true, this bet is a "contract bet" that cannot be removed */
  contractBet: boolean;
  /** For Hop bets, the specific dice values [die1, die2] */
  hopDice?: [number, number];
  /** For Repeater bets, count of how many times the number has been rolled */
  hitCount?: number;
  /** For ATS/Fire bets, track which numbers/points have been hit */
  numbersHit?: Set<number>;
  /** For Horn High, which number gets the extra unit */
  hornHighNumber?: number;
}

/** Result of processing a single bet after a roll */
export interface BetResult {
  /** Reference to the bet */
  bet: Bet;
  /** Player who owns this bet */
  playerId: string;
  /** Outcome of the bet */
  outcome: 'win' | 'lose' | 'push' | 'stand' | 'come_point';
  /** Amount won (0 if lost or push) */
  payout: number;
  /** Human-readable description of what happened */
  message: string;
  /** Updated bet if it continues (e.g., come bet establishing a point) */
  updatedBet?: Bet;
}

/** A player at the craps table */
export interface Player {
  /** Unique player identifier */
  id: string;
  /** Display name */
  name: string;
  /** Current bankroll (cash on hand) */
  bankroll: number;
  /** Active bets on the table */
  bets: Bet[];
  /** Whether this is the human player or AI */
  isHuman: boolean;
  /** Starting bankroll for tracking profit/loss */
  startingBankroll?: number;
  /** Strategy identifier for AI players */
  strategy?: string;
  /** Running profit/loss for the session */
  sessionProfit: number;
  /** Total amount wagered this session */
  totalWagered: number;
  /** Wins this session */
  wins: number;
  /** Losses this session */
  losses: number;
  /** Is this player currently the shooter */
  isShooter: boolean;
}

/** Complete state of the craps game */
export interface GameState {
  /** Current phase: come-out or point */
  phase: GamePhase;
  /** The established point number (4,5,6,8,9,10) or null during come-out */
  point: number | null;
  /** Most recent dice roll [die1, die2] */
  roll: [number, number] | null;
  /** Total number of rolls this session */
  rollCount: number;
  /** All players at the table */
  players: Player[];
  /** Index of the current shooter in the players array */
  shooterIndex: number;
  /** History of rolls this session */
  rollHistory: Array<{ roll: [number, number]; total: number }>;
  /** Points made for fire bets (unique points that were hit) */
  pointsMade: Set<number>;
  /** All points ever established (for fire bet tracking) */
  pointsEstablished: Set<number>;
  /** Total rolls in the current hand */
  rollCountInHand: number;
  /** Message log */
  messages: string[];
}

/** Action a strategy wants to take */
export interface BetAction {
  /** Type of bet to place */
  type: BetType;
  /** Amount to wager */
  amount: number;
  /** For come/don't come odds, the point */
  point?: number;
  /** For hop bets */
  hopDice?: [number, number];
  /** If true, remove this bet instead of placing it */
  remove?: boolean;
}

/** Strategy definition */
export interface Strategy {
  /** Unique name */
  name: string;
  /** Human-readable description */
  description: string;
  /** Determine bets for the current game state */
  decide: (state: GameState, player: Player, minBet: number) => BetAction[];
}

// ============================================================================
// PAYOUT ODDS CONSTANTS
// ============================================================================

/**
 * Payout ratios expressed as [numerator, denominator].
 * A payout of [9, 5] means you win $9 for every $5 bet (9:5 odds).
 * The actual payout = betAmount * numerator / denominator.
 */
export const PAYOUT_ODDS: Record<string, [number, number]> = {
  // --- Line Bets ---
  [BetType.PASS_LINE]: [1, 1],           // Even money
  [BetType.DONT_PASS]: [1, 1],           // Even money
  [BetType.COME]: [1, 1],                // Even money
  [BetType.DONT_COME]: [1, 1],           // Even money

  // --- Place Bets ---
  [BetType.PLACE_4]: [9, 5],             // 9:5
  [BetType.PLACE_5]: [7, 5],             // 7:5
  [BetType.PLACE_6]: [7, 6],             // 7:6
  [BetType.PLACE_8]: [7, 6],             // 7:6
  [BetType.PLACE_9]: [7, 5],             // 7:5
  [BetType.PLACE_10]: [9, 5],            // 9:5

  // --- Buy Bets (true odds, typically 5% commission) ---
  [BetType.BUY_4]: [2, 1],               // True odds 2:1
  [BetType.BUY_5]: [3, 2],               // True odds 3:2
  [BetType.BUY_6]: [6, 5],               // True odds 6:5
  [BetType.BUY_8]: [6, 5],               // True odds 6:5
  [BetType.BUY_9]: [3, 2],               // True odds 3:2
  [BetType.BUY_10]: [2, 1],              // True odds 2:1

  // --- Lay Bets (true odds, bet against number, 5% commission) ---
  [BetType.LAY_4]: [1, 2],               // True odds 1:2
  [BetType.LAY_5]: [2, 3],               // True odds 2:3
  [BetType.LAY_6]: [5, 6],               // True odds 5:6
  [BetType.LAY_8]: [5, 6],               // True odds 5:6
  [BetType.LAY_9]: [2, 3],               // True odds 2:3
  [BetType.LAY_10]: [1, 2],              // True odds 1:2

  // --- Field Bet ---
  [BetType.FIELD]: [1, 1],               // Base: even money on 3,4,9,10,11

  // --- Hardway Bets ---
  [BetType.HARD_4]: [7, 1],              // 7:1
  [BetType.HARD_6]: [9, 1],              // 9:1
  [BetType.HARD_8]: [9, 1],              // 9:1
  [BetType.HARD_10]: [7, 1],             // 7:1

  // --- One-Roll Proposition Bets ---
  [BetType.ANY_7]: [4, 1],               // 4:1 (6 ways to lose, 6 to win... no: 6 ways to make 7, 30 ways to lose)
  [BetType.ANY_CRAPS]: [7, 1],           // 7:1
  [BetType.CRAPS_2]: [30, 1],            // 30:1
  [BetType.CRAPS_3]: [15, 1],            // 15:1
  [BetType.CRAPS_12]: [30, 1],           // 30:1
  [BetType.YO_11]: [15, 1],              // 15:1

  // --- Horn Bets ---
  [BetType.HORN_2]: [30, 1],             // 30:1 (same as Aces)
  [BetType.HORN_3]: [15, 1],             // 15:1 (same as Ace-Deuce)
  [BetType.HORN_11]: [15, 1],            // 15:1 (same as Yo)
  [BetType.HORN_12]: [30, 1],            // 30:1 (same as Boxcars)
  [BetType.HIGH_LOW]: [15, 1],           // Combined: 2 and 12

  // --- C&E ---
  [BetType.C_AND_E]: [3, 1],             // Average: half to craps (7:1), half to yo (15:1)

  // --- World/Whirl ---
  [BetType.WORLD]: [26, 5],              // Composite: horn + any 7

  // --- ATS ---
  [BetType.ATS_ALL]: [175, 1],           // 175:1 (varies by casino, 150-175:1)
  [BetType.ATS_TALL]: [34, 1],           // 34:1
  [BetType.ATS_SMALL]: [34, 1],          // 34:1

  // --- Fire Bet ---
  [BetType.FIRE]: [0, 1],                // Variable based on points made
};

/**
 * Fire bet payouts based on number of distinct points made.
 * Typical casino payouts (per $1 bet).
 */
export const FIRE_BET_PAYOUTS: Record<number, number> = {
  0: 0,      // No points made: lose
  1: 0,      // 1 point: lose (some casinos pay 1:1)
  2: 0,      // 2 points: lose
  3: 2,      // 3 points: pays 2:1
  4: 25,     // 4 points: pays 25:1
  5: 250,    // 5 points: pays 250:1
  6: 1000,   // 6 points (all possible): pays 1000:1
};

/**
 * Repeater bet requirements: how many times a number must be rolled.
 */
export const REPEATER_REQUIREMENTS: Record<number, number> = {
  4: 4,
  5: 5,
  6: 6,
  8: 8,
  9: 9,
  10: 10,
};

/**
 * Repeater bet payouts (per $1 bet).
 * Payouts increase with difficulty.
 */
export const REPEATER_PAYOUTS: Record<number, number> = {
  4: 5,    // Repeater 4: 5:1 (hit 4 four times)
  5: 8,    // Repeater 5: 8:1
  6: 10,   // Repeater 6: 10:1
  8: 10,   // Repeater 8: 10:1
  9: 8,    // Repeater 9: 8:1
  10: 5,   // Repeater 10: 5:1
};

// ============================================================================
// HELPER CONSTANTS
// ============================================================================

/** Numbers that can be points */
export const POINT_NUMBERS = [4, 5, 6, 8, 9, 10] as const;

/** Numbers on the craps table (place bet numbers) */
export const PLACE_NUMBERS = [4, 5, 6, 8, 9, 10] as const;

/** Numbers inside (5,6,8,9) */
export const INSIDE_NUMBERS = [5, 6, 8, 9] as const;

/** Numbers outside (4,5,9,10) */
export const OUTSIDE_NUMBERS = [4, 5, 9, 10] as const;

/** Field numbers (one-roll bet) */
export const FIELD_NUMBERS = [2, 3, 4, 9, 10, 11, 12] as const;

/** Horn numbers */
export const HORN_NUMBERS = [2, 3, 11, 12] as const;

/** Craps numbers */
export const CRAPS_NUMBERS = [2, 3, 12] as const;

/** Hardway numbers */
export const HARDWAY_NUMBERS = [4, 6, 8, 10] as const;

/** Bet types that are contract bets (cannot be removed) */
export const CONTRACT_BET_TYPES: BetType[] = [
  BetType.PASS_LINE,
  BetType.DONT_PASS,
  BetType.COME,
  BetType.DONT_COME,
];

/** One-roll proposition bets (resolve immediately) */
export const ONE_ROLL_BET_TYPES: BetType[] = [
  BetType.FIELD,
  BetType.ANY_7,
  BetType.ANY_CRAPS,
  BetType.CRAPS_2,
  BetType.CRAPS_3,
  BetType.CRAPS_12,
  BetType.YO_11,
  BetType.HORN_2,
  BetType.HORN_3,
  BetType.HORN_11,
  BetType.HORN_12,
  BetType.HIGH_LOW,
  BetType.C_AND_E,
  BetType.WORLD,
];

/** Generate all hop bet types */
export function getAllHopBets(): BetType[] {
  const bets: BetType[] = [];
  for (let d1 = 1; d1 <= 6; d1++) {
    for (let d2 = 1; d2 <= 6; d2++) {
      if (d1 <= d2) {
        bets.push(`HOP_${d1}_${d2}` as BetType);
      }
    }
  }
  return bets;
}

// ============================================================================
// DICE ROLL
// ============================================================================

/** Result of a dice roll */
export interface DiceRoll {
  die1: number;
  die2: number;
  total: number;
  isHardWay: boolean;
  timestamp: number;
}

// ============================================================================
// CHIP VALUES
// ============================================================================

/** Standard casino chip denominations with display colors */
export const CHIP_VALUES = [
  { value: 1, color: '#ffffff', textColor: '#000000', label: '$1' },
  { value: 5, color: '#cc0000', textColor: '#ffffff', label: '$5' },
  { value: 25, color: '#006600', textColor: '#ffffff', label: '$25' },
  { value: 100, color: '#1a1a1a', textColor: '#ffffff', label: '$100' },
  { value: 500, color: '#660066', textColor: '#ffffff', label: '$500' },
] as const;

/** Bet type display names */
export const BET_TYPE_NAMES: Record<BetType, string> = {
  [BetType.PASS_LINE]: 'Pass Line',
  [BetType.DONT_PASS]: "Don't Pass",
  [BetType.COME]: 'Come',
  [BetType.DONT_COME]: "Don't Come",
  [BetType.PASS_ODDS]: 'Pass Odds',
  [BetType.DONT_PASS_ODDS]: "Don't Pass Odds",
  [BetType.COME_ODDS]: 'Come Odds',
  [BetType.DONT_COME_ODDS]: "Don't Come Odds",
  [BetType.PLACE_4]: 'Place 4',
  [BetType.PLACE_5]: 'Place 5',
  [BetType.PLACE_6]: 'Place 6',
  [BetType.PLACE_8]: 'Place 8',
  [BetType.PLACE_9]: 'Place 9',
  [BetType.PLACE_10]: 'Place 10',
  [BetType.BUY_4]: 'Buy 4',
  [BetType.BUY_5]: 'Buy 5',
  [BetType.BUY_6]: 'Buy 6',
  [BetType.BUY_8]: 'Buy 8',
  [BetType.BUY_9]: 'Buy 9',
  [BetType.BUY_10]: 'Buy 10',
  [BetType.LAY_4]: 'Lay 4',
  [BetType.LAY_5]: 'Lay 5',
  [BetType.LAY_6]: 'Lay 6',
  [BetType.LAY_8]: 'Lay 8',
  [BetType.LAY_9]: 'Lay 9',
  [BetType.LAY_10]: 'Lay 10',
  [BetType.FIELD]: 'Field',
  [BetType.HARD_4]: 'Hard 4',
  [BetType.HARD_6]: 'Hard 6',
  [BetType.HARD_8]: 'Hard 8',
  [BetType.HARD_10]: 'Hard 10',
  [BetType.ANY_7]: 'Any 7',
  [BetType.ANY_CRAPS]: 'Any Craps',
  [BetType.CRAPS_2]: 'Aces (2)',
  [BetType.CRAPS_3]: 'Ace-Deuce (3)',
  [BetType.CRAPS_12]: 'Boxcars (12)',
  [BetType.YO_11]: 'Yo (11)',
  [BetType.HORN_2]: 'Horn 2',
  [BetType.HORN_3]: 'Horn 3',
  [BetType.HORN_11]: 'Horn 11',
  [BetType.HORN_12]: 'Horn 12',
  [BetType.HIGH_LOW]: 'High/Low',
  [BetType.C_AND_E]: 'C&E',
  [BetType.WORLD]: 'World',
  [BetType.ATS_ALL]: 'All Tall Small',
  [BetType.ATS_TALL]: 'Tall',
  [BetType.ATS_SMALL]: 'Small',
  [BetType.FIRE]: 'Fire Bet',
  [BetType.TALL_SMALL_ALL]: 'Tall/Small/All',
  // Dynamic entries for hop bets
  ...Object.fromEntries(
    Array.from({ length: 6 }, (_, i) => i + 1).flatMap(d1 =>
      Array.from({ length: 6 }, (_, i) => i + 1).map(d2 => [`HOP_${d1}_${d2}` as BetType, `Hop ${d1}-${d2}`])
    )
  ),
  ...Object.fromEntries(
    Array.from({ length: 6 }, (_, i) => i + 1).map(d => [`HOP_HARD_${d}_${d}` as BetType, `Hard Hop ${d}-${d}`])
  ),
  ...Object.fromEntries(
    [4, 5, 6, 8, 9, 10].map(n => [`REPEATER_${n}` as BetType, `Repeater ${n}`])
  ),
} as Record<BetType, string>;

/** Short payout string display per bet type key */
export const BET_PAYOUTS: Record<string, string> = {
  pass_line: '1:1',
  dont_pass: '1:1',
  come: '1:1',
  dont_come: '1:1',
  field: '1:1 (2:1 on 2 or 12)',
  place_4: '9:5',
  place_5: '7:5',
  place_6: '7:6',
  place_8: '7:6',
  place_9: '7:5',
  place_10: '9:5',
  hard_4: '7:1',
  hard_6: '9:1',
  hard_8: '9:1',
  hard_10: '7:1',
  horn_2: '30:1',
  horn_3: '15:1',
  horn_11: '15:1',
  horn_12: '30:1',
  any_7: '4:1',
  any_craps: '7:1',
  c_and_e: '7:1 craps / 15:1 yo',
  fire: 'Up to 1000:1',
  ats_all: '175:1',
  ats_tall: '34:1',
  ats_small: '34:1',
};

/** Get the hop dice for a hop bet type */
export function getHopDice(betType: BetType): [number, number] | null {
  const match = betType.match(/^HOP_HARD?_(\d)_(\d)$/);
  if (!match) return null;
  return [parseInt(match[1]), parseInt(match[2])];
}

/** Check if a hop bet is a hardway (matching dice) */
export function isHardHop(betType: BetType): boolean {
  return betType.startsWith('HOP_HARD_');
}

/** Check if a hop bet is easy (non-matching dice) */
export function isEasyHop(betType: BetType): boolean {
  return betType.startsWith('HOP_') && !betType.startsWith('HOP_HARD_');
}

/**
 * Get the odds string for display purposes.
 */
export function getOddsDisplay(betType: BetType): string {
  const odds = PAYOUT_ODDS[betType];
  if (!odds) return 'Unknown';
  if (odds[0] === 0) return 'Variable';
  return `${odds[0]}:${odds[1]}`;
}
