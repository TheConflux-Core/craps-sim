/**
 * Craps Game Engine
 * 
 * Complete casino-accurate craps simulation engine.
 * Exports all types, constants, engine functions, payout calculators, and strategies.
 */

// Types and constants
export * from './types';

// Core game engine
export {
  rollDice,
  getDiceTotal,
  isHardWay,
  getWaysToRoll,
  generateBetId,
  generatePlayerId,
  createPlayer,
  createInitialGameState,
  getNextShooter,
  placeBet,
  removeBet,
  processRoll,
  getCurrentShooter,
  getAllActiveBets,
  getTotalAction,
  getSessionStats,
  canStartNewRound,
  getPointsEstablished,
  getPointsMade,
  simulateRolls,
  getDiceProbabilities,
  calculateExpectedValue,
} from './engine';

// Payout calculations
export {
  calculatePayout,
  calculateTotalReturn,
  formatOdds,
  getBetOdds,
  isContractBet,
  canRemoveBet,
} from './payouts';

// Betting strategies
export {
  STRATEGIES,
  getStrategy,
  getStrategyNames,
  getAllStrategies,
  getStrategyBets,
} from './strategies';
