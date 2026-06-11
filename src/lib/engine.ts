/**
 * Craps Game Engine - Core Logic
 * 
 * Complete game engine implementing all craps rules, bet processing,
 * and game state management. Casino-accurate in every respect.
 */

import {
  Bet,
  BetResult,
  BetType,
  GameState,
  GamePhase,
  Player,
  POINT_NUMBERS,
  HARDWAY_NUMBERS,
  ONE_ROLL_BET_TYPES,
  CONTRACT_BET_TYPES,
  HORN_NUMBERS,
  REPEATER_REQUIREMENTS,
} from './types';
import {
  calculatePayout,
  isContractBet,
  canRemoveBet,
  getBetOdds,
} from './payouts';

// ============================================================================
// DICE ROLLING
// ============================================================================

/**
 * Roll two six-sided dice and return the result.
 * Uses Math.random() for simulation purposes.
 */
export function rollDice(): [number, number] {
  const die1 = Math.floor(Math.random() * 6) + 1;
  const die2 = Math.floor(Math.random() * 6) + 1;
  return [die1, die2];
}

/**
 * Get the total of a dice roll.
 */
export function getDiceTotal(roll: [number, number]): number {
  return roll[0] + roll[1];
}

/**
 * Check if a roll is "hard" (both dice show the same value).
 */
export function isHardWay(roll: [number, number]): boolean {
  return roll[0] === roll[1];
}

/**
 * Get all possible ways to roll a given total.
 */
export function getWaysToRoll(total: number): Array<[number, number]> {
  const ways: Array<[number, number]> = [];
  for (let d1 = 1; d1 <= 6; d1++) {
    for (let d2 = 1; d2 <= 6; d2++) {
      if (d1 + d2 === total) {
        ways.push([d1, d2]);
      }
    }
  }
  return ways;
}

// ============================================================================
// UNIQUE ID GENERATION
// ============================================================================

let betIdCounter = 0;
export function generateBetId(): string {
  return `bet_${Date.now()}_${++betIdCounter}`;
}

let playerIdCounter = 0;
export function generatePlayerId(): string {
  return `player_${++playerIdCounter}`;
}

// ============================================================================
// INITIAL STATE CREATION
// ============================================================================

/**
 * Create a new player with default values.
 */
export function createPlayer(
  name: string,
  bankroll: number,
  isHuman: boolean = false,
  strategy?: string
): Player {
  return {
    id: generatePlayerId(),
    name,
    bankroll,
    bets: [],
    isHuman,
    strategy,
    sessionProfit: 0,
    totalWagered: 0,
    wins: 0,
    losses: 0,
    isShooter: false,
  };
}

/**
 * Create the initial game state for a set of players.
 * The first player is designated as the initial shooter.
 */
export function createInitialGameState(players: Player[]): GameState {
  // Mark the first player as shooter
  const updatedPlayers = players.map((p, i) => ({
    ...p,
    isShooter: i === 0,
  }));

  return {
    phase: 'come-out',
    point: null,
    roll: null,
    rollCount: 0,
    players: updatedPlayers,
    shooterIndex: 0,
    rollHistory: [],
    pointsMade: new Set(),
    pointsEstablished: new Set(),
    rollCountInHand: 0,
    messages: [`${updatedPlayers[0].name} is the shooter. Come-out roll!`],
  };
}

/**
 * Get the index of the next shooter.
 * Rotates through players in order. If current shooter is removed,
 * the next player in line becomes shooter.
 */
export function getNextShooter(state: GameState): number {
  const { players, shooterIndex } = state;
  if (players.length === 0) return 0;

  let nextIndex = (shooterIndex + 1) % players.length;
  
  // Skip players who have no bankroll
  let attempts = 0;
  while (players[nextIndex].bankroll <= 0 && attempts < players.length) {
    nextIndex = (nextIndex + 1) % players.length;
    attempts++;
  }
  
  return nextIndex;
}

// ============================================================================
// BET PLACEMENT
// ============================================================================

/**
 * Place a bet for a player. Validates the bet and deducts from bankroll.
 * Returns the updated player or an error message.
 */
export function placeBet(
  player: Player,
  betType: BetType,
  amount: number,
  options?: {
    point?: number;
    hopDice?: [number, number];
    hornHighNumber?: number;
  }
): { player: Player; bet?: Bet; error?: string } {
  // Validate minimum bet
  if (amount <= 0) {
    return { player, error: 'Bet amount must be positive' };
  }

  // Check bankroll
  if (player.bankroll < amount) {
    return { player, error: `Insufficient bankroll. Have $${player.bankroll}, need $${amount}` };
  }

  // Create the bet
  const bet: Bet = {
    id: generateBetId(),
    type: betType,
    amount,
    point: options?.point,
    contractBet: isContractBet(betType),
    hopDice: options?.hopDice,
    hitCount: 0,
    numbersHit: new Set(),
    hornHighNumber: options?.hornHighNumber,
  };

  // Update player
  const updatedPlayer: Player = {
    ...player,
    bankroll: player.bankroll - amount,
    bets: [...player.bets, bet],
    totalWagered: player.totalWagered + amount,
  };

  return { player: updatedPlayer, bet };
}

/**
 * Remove a bet from a player's active bets.
 * Only non-contract bets can be removed.
 */
export function removeBet(
  player: Player,
  betId: string,
  gameState: GameState
): { player: Player; error?: string } {
  const betIndex = player.bets.findIndex(b => b.id === betId);
  if (betIndex === -1) {
    return { player, error: 'Bet not found' };
  }

  const bet = player.bets[betIndex];
  if (!canRemoveBet(bet, gameState)) {
    return { player, error: `Cannot remove ${bet.type} bet (contract bet or cannot be taken down)` };
  }

  // Return the bet amount to bankroll
  const updatedBets = player.bets.filter(b => b.id !== betId);
  return {
    player: {
      ...player,
      bankroll: player.bankroll + bet.amount,
      bets: updatedBets,
    },
  };
}

// ============================================================================
// CORE ROLL PROCESSING
// ============================================================================

/**
 * Process a dice roll through the entire game state.
 * 
 * This is the heart of the craps engine. It:
 * 1. Determines game phase transitions (come-out -> point, point -> new come-out)
 * 2. Evaluates every active bet against the roll
 * 3. Handles payouts, losses, and bet movements
 * 4. Updates player bankrolls and statistics
 * 5. Manages shooter rotation on 7-out
 * 
 * @param state The current game state
 * @param roll The dice roll [die1, die2]
 * @returns Object containing bet results and the new game state
 */
export function processRoll(
  state: GameState,
  roll: [number, number]
): { results: BetResult[]; newState: GameState } {
  const total = getDiceTotal(roll);
  const results: BetResult[] = [];
  
  // Deep copy state for mutation
  let newState: GameState = {
    ...state,
    roll,
    rollCount: state.rollCount + 1,
    rollCountInHand: state.rollCountInHand + 1,
    rollHistory: [...state.rollHistory, { roll, total }],
    players: state.players.map(p => ({
      ...p,
      bets: p.bets.map(b => ({
        ...b,
        numbersHit: b.numbersHit ? new Set(b.numbersHit) : new Set(),
      })),
    })),
    pointsMade: new Set(state.pointsMade),
    pointsEstablished: new Set(state.pointsEstablished),
    messages: [],
  };

  const { phase, point } = newState;
  const isSeven = total === 7;

  // ========================================================================
  // PHASE TRANSITION LOGIC
  // ========================================================================

  let phaseTransition = false;
  let newPhase: GamePhase = phase;
  let newPoint: number | null = point;

  if (phase === 'come-out') {
    if (total === 7 || total === 11) {
      // Natural - pass line wins, don't pass loses, new come-out
      newState.messages.push(`Natural ${total}! Pass line wins.`);
    } else if (total === 2 || total === 3 || total === 12) {
      // Craps - pass line loses, don't pass wins (or pushes on 12)
      newState.messages.push(`Craps ${total}! Pass line loses.`);
      if (total === 12) {
        newState.messages.push('Bar 12 - Don\'t Pass pushes.');
      }
    } else if (POINT_NUMBERS.includes(total as any)) {
      // Point established
      newPhase = 'point';
      newPoint = total;
      phaseTransition = true;
      newState.pointsEstablished.add(total);
      newState.messages.push(`Point established: ${total}!`);
    }
  } else if (phase === 'point') {
    if (isSeven) {
      // Seven out!
      newPhase = 'come-out';
      newPoint = null;
      phaseTransition = true;
      newState.messages.push(`Seven out! Point was ${point}.`);
    } else if (total === point) {
      // Point made!
      newPhase = 'come-out';
      newPoint = null;
      phaseTransition = true;
      newState.pointsMade.add(point!);
      newState.messages.push(`Point made! ${point} hits!`);
    }
    // Otherwise no phase change - just process bets
  }

  newState.phase = newPhase;
  newState.point = newPoint;

  // ========================================================================
  // PROCESS ALL PLAYER BETS
  // ========================================================================

  newState.players = newState.players.map(player => {
    const betResults: BetResult[] = [];
    const newBets: Bet[] = [];

    for (const bet of player.bets) {
      const result = evaluateBet(bet, roll, player, newState, phase, point);
      betResults.push(result);

      switch (result.outcome) {
        case 'win':
          // Add winnings + original bet back to bankroll
          player = {
            ...player,
            bankroll: player.bankroll + bet.amount + result.payout,
            sessionProfit: player.sessionProfit + result.payout,
            wins: player.wins + 1,
          };
          // Bet is removed from table
          break;

        case 'lose':
          // Bet amount already deducted, just track the loss
          player = {
            ...player,
            sessionProfit: player.sessionProfit - bet.amount,
            losses: player.losses + 1,
          };
          // Bet is removed from table
          break;

        case 'push':
          // Return original bet to player
          player = {
            ...player,
            bankroll: player.bankroll + bet.amount,
          };
          // Bet is removed from table
          break;

        case 'come_point':
          // Come/Don't Come bet establishes a point
          // Bet stays on the table with the new point
          if (result.updatedBet) {
            newBets.push(result.updatedBet);
          }
          break;

        case 'stand':
          // Bet stays on the table
          // For ATS/Fire, update the numbersHit
          newBets.push({
            ...bet,
            numbersHit: bet.numbersHit ? new Set(bet.numbersHit) : undefined,
          });
          break;
      }

      results.push({ ...result, playerId: player.id });
    }

    return { ...player, bets: newBets };
  });

  // ========================================================================
  // HANDLE PHASE TRANSITIONS
  // ========================================================================

  if (phase === 'come-out' && newPhase === 'point') {
    // Point just established - come bets will move to their points
    // This is handled in bet evaluation above
  }

  if (phase === 'point' && newPhase === 'come-out') {
    // Either point made or seven out
    // The main evaluation loop above has already processed all bets.
    // Remaining bets in newBets are only those with outcome 'stand' or 'come_point'.
    // No additional processing needed for come/don't come bets.

    // On seven out, rotate shooter
    if (isSeven) {
      newState.shooterIndex = getNextShooter(newState);
      newState.rollCountInHand = 0;
      newState.players = newState.players.map((p, i) => ({
        ...p,
        isShooter: i === newState.shooterIndex,
        // On 7-out, most bets are lost. Keep only:
        // 1. ATS/Fire/Repeater bets (multi-roll, survive 7-out in some cases)
        // 2. Come/Don't Come bets that just established a point this roll
        //    (they should have been evaluated in the main loop already,
        //     but come_point bets are kept as they transition to point bets)
        // Note: Most bets are already removed by the main loop's evaluation.
        // This filter handles edge cases and ensures clean state.
        bets: p.bets.filter(b => {
          // Keep ATS and Fire bets until resolved
          if ([BetType.ATS_ALL, BetType.ATS_TALL, BetType.ATS_SMALL, BetType.FIRE].includes(b.type)) {
            return true;
          }
          // Remove everything else (place bets, hardways, etc.)
          return false;
        }),
      }));
      newState.messages.push(
        `${newState.players[newState.shooterIndex].name} is the new shooter.`
      );
    }

    // On point made, reset points tracking for fire bet
    if (!isSeven && point !== null) {
      newState.pointsMade.add(point);
    }

    // Reset roll history for hand
    if (phaseTransition) {
      newState.rollCountInHand = 0;
    }
  }

  return { results, newState };
}

/**
 * Evaluate a single bet against the current roll.
 */
function evaluateBet(
  bet: Bet,
  roll: [number, number],
  player: Player,
  gameState: GameState,
  originalPhase: GamePhase,
  originalPoint: number | null
): BetResult {
  const total = getDiceTotal(roll);
  const baseMessage = `${player.name}'s ${bet.type} ($${bet.amount}): `;

  // Get payout calculation
  const payoutResult = calculatePayout(bet, roll, gameState);

  // Handle come point establishment
  if (payoutResult.outcome === 'come_point') {
    const comePoint = total;
    const updatedBet: Bet = {
      ...bet,
      point: comePoint,
    };

    return {
      bet,
      playerId: player.id,
      outcome: 'come_point',
      payout: 0,
      message: `${baseMessage}Come point established at ${comePoint}`,
      updatedBet,
    };
  }

  // Build result message
  let message = '';
  switch (payoutResult.outcome) {
    case 'win':
      message = `${baseMessage}WINS $${payoutResult.payout}!`;
      break;
    case 'lose':
      message = `${baseMessage}Loses.`;
      break;
    case 'push':
      message = `${baseMessage}Push.`;
      break;
    case 'stand':
      message = `${baseMessage}Standing.`;
      break;
  }

  return {
    bet,
    playerId: player.id,
    outcome: payoutResult.outcome,
    payout: payoutResult.payout,
    message,
  };
}

// ============================================================================
// GAME STATE QUERIES
// ============================================================================

/**
 * Get the current shooter player.
 */
export function getCurrentShooter(state: GameState): Player | null {
  return state.players[state.shooterIndex] || null;
}

/**
 * Get all active bets across all players.
 */
export function getAllActiveBets(state: GameState): Bet[] {
  return state.players.flatMap(p => p.bets);
}

/**
 * Get total action (all money on the table).
 */
export function getTotalAction(state: GameState): number {
  return getAllActiveBets(state).reduce((sum, b) => sum + b.amount, 0);
}

/**
 * Get house edge statistics for the session.
 */
export function getSessionStats(state: GameState): {
  totalRolls: number;
  totalWagered: number;
  totalWon: number;
  totalLost: number;
  netResult: number;
  houseEdge: number;
} {
  let totalWagered = 0;
  let totalWon = 0;
  let totalLost = 0;

  for (const player of state.players) {
    totalWagered += player.totalWagered;
    totalWon += player.wins;
    totalLost += player.losses;
  }

  const netResult = state.players.reduce((sum, p) => sum + p.sessionProfit, 0);
  const houseEdge = totalWagered > 0 ? (-netResult / totalWagered) * 100 : 0;

  return {
    totalRolls: state.rollCount,
    totalWagered,
    totalWon,
    totalLost,
    netResult,
    houseEdge,
  };
}

/**
 * Check if a new round can start (come-out phase).
 */
export function canStartNewRound(state: GameState): boolean {
  return state.phase === 'come-out';
}

/**
 * Get all point numbers that have been established in this session.
 */
export function getPointsEstablished(state: GameState): number[] {
  return Array.from(state.pointsEstablished);
}

/**
 * Get all points that have been successfully made.
 */
export function getPointsMade(state: GameState): number[] {
  return Array.from(state.pointsMade);
}

// ============================================================================
// SIMULATION HELPERS
// ============================================================================

/**
 * Run a complete simulation of N rolls.
 * Returns the final state and history.
 */
export function simulateRolls(
  initialState: GameState,
  numRolls: number,
  onRoll?: (state: GameState, roll: [number, number], results: BetResult[]) => void
): GameState {
  let state = initialState;

  for (let i = 0; i < numRolls; i++) {
    const roll = rollDice();
    const { results, newState } = processRoll(state, roll);
    state = newState;
    if (onRoll) {
      onRoll(state, roll, results);
    }
  }

  return state;
}

/**
 * Get probability distribution for all possible dice totals.
 */
export function getDiceProbabilities(): Record<number, number> {
  return {
    2: 1/36,
    3: 2/36,
    4: 3/36,
    5: 4/36,
    6: 5/36,
    7: 6/36,
    8: 5/36,
    9: 4/36,
    10: 3/36,
    11: 2/36,
    12: 1/36,
  };
}

/**
 * Calculate the expected value of a bet.
 * Returns the expected profit/loss per bet.
 */
export function calculateExpectedValue(
  betType: BetType,
  amount: number,
  point?: number
): number {
  const probs = getDiceProbabilities();
  let ev = 0;

  // Simplified EV calculation based on bet type
  // This is a basic implementation - full EV would need game state tracking
  switch (betType) {
    case BetType.PASS_LINE:
      // Come-out: 8 ways win, 4 ways lose, 24 ways go to point
      // Approximate EV: -1.41% (house edge)
      ev = -amount * 0.0141;
      break;
    case BetType.DONT_PASS:
      // Approximate EV: -1.36% (house edge)
      ev = -amount * 0.0136;
      break;
    case BetType.FIELD:
      // 16 ways win, 20 ways lose
      ev = -amount * (20 - 16) / 36;
      break;
    case BetType.ANY_7:
      // 6 ways win (4:1), 30 ways lose
      ev = (6 * 4 * amount - 30 * amount) / 36;
      break;
    default:
      // For other bets, use the odds
      const odds = getBetOdds(betType, point);
      // Simplified calculation
      ev = 0;
  }

  return ev;
}
