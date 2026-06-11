'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import CrapsTable from '@/components/CrapsTable';
import ChipSelector from '@/components/ChipSelector';
import DiceRoller from '@/components/DiceRoller';
import Leaderboard from '@/components/Leaderboard';
import PlayerActions from '@/components/PlayerActions';
import BetInfo from '@/components/BetInfo';
import GameControls from '@/components/GameControls';

import {
  BetType,
  Bet,
  BetResult,
  GameState,
  GamePhase,
  Player,
  DiceRoll,
} from '@/lib';

import {
  rollDice,
  getDiceTotal,
  isHardWay,
  createPlayer,
  createInitialGameState,
  placeBet,
  removeBet,
  processRoll,
} from '@/lib';

import { STRATEGIES, getStrategyBets } from '@/lib';

// ─── NPC Configuration ──────────────────────────────────────────────
const NPC_CONFIGS = [
  { name: 'Lady Luck', strategy: 'PassLineOdds' },
  { name: 'The Shark', strategy: 'ThreePointMolly' },
  { name: 'Dice Doctor', strategy: 'IronCross' },
  { name: 'Iron Mike', strategy: 'AggressiveHorn' },
] as const;

const STARTING_BANKROLL = 5000;
const MIN_BET = 5;

// ─── Notification Type ──────────────────────────────────────────────
interface Notification {
  id: number;
  message: string;
  type: 'win' | 'loss' | 'info';
}

let notifId = 0;

export default function Home() {
  // ─── Game State ────────────────────────────────────────────────
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [selectedChip, setSelectedChip] = useState(5);
  const [isRolling, setIsRolling] = useState(false);
  const [rollHistory, setRollHistory] = useState<DiceRoll[]>([]);
  const [currentRoll, setCurrentRoll] = useState<[number, number] | null>(null);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [autoPlaySpeed, setAutoPlaySpeed] = useState(1500);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [humanBankroll, setHumanBankroll] = useState(STARTING_BANKROLL);
  const [showHelp, setShowHelp] = useState(false);

  const autoPlayRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ─── Initialize Game ───────────────────────────────────────────
  const initGame = useCallback(() => {
    const human = createPlayer('You', STARTING_BANKROLL, true);
    const npcs = NPC_CONFIGS.map((cfg) =>
      createPlayer(cfg.name, STARTING_BANKROLL, false, cfg.strategy)
    );
    const players = [human, ...npcs];
    const state = createInitialGameState(players);
    setGameState(state);
    setRollHistory([]);
    setCurrentRoll(null);
    setIsAutoPlay(false);
    setHumanBankroll(STARTING_BANKROLL);
    setNotifications([]);
    addNotif('New game started! Place your bets and roll.', 'info');
  }, []);

  useEffect(() => {
    initGame();
  }, [initGame]);

  // ─── Notifications ─────────────────────────────────────────────
  const addNotif = (message: string, type: 'win' | 'loss' | 'info') => {
    const id = ++notifId;
    setNotifications((prev) => [...prev.slice(-4), { id, message, type }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4000);
  };

  // ─── Get Human Player ──────────────────────────────────────────
  const getHuman = useCallback((): Player | undefined => {
    return gameState?.players.find((p) => p.isHuman);
  }, [gameState]);

  // ─── Place a Bet (Human) ───────────────────────────────────────
  const handlePlaceBet = useCallback(
    (betType: BetType, _position?: number) => {
      if (!gameState || isRolling) return;
      const human = getHuman();
      if (!human) return;

      const result = placeBet(human, betType, selectedChip);
      if (result.error) {
        addNotif(result.error, 'loss');
        return;
      }

      setGameState((prev) => {
        if (!prev) return prev;
        const newPlayers = prev.players.map((p) =>
          p.id === human.id ? result.player : p
        );
        return { ...prev, players: newPlayers };
      });
      setHumanBankroll(result.player.bankroll);
    },
    [gameState, isRolling, selectedChip, getHuman]
  );

  // ─── Remove a Bet (Human) ──────────────────────────────────────
  const handleRemoveBet = useCallback(
    (betId: string) => {
      if (!gameState || isRolling) return;
      const human = getHuman();
      if (!human) return;

      const result = removeBet(human, betId, gameState);
      if (result.error) {
        addNotif(result.error, 'loss');
        return;
      }

      setGameState((prev) => {
        if (!prev) return prev;
        const newPlayers = prev.players.map((p) =>
          p.id === human.id ? result.player : p
        );
        return { ...prev, players: newPlayers };
      });
      setHumanBankroll(result.player.bankroll);
    },
    [gameState, isRolling, getHuman]
  );

  // ─── Clear Non-Contract Bets ───────────────────────────────────
  const handleClearBets = useCallback(() => {
    if (!gameState || isRolling) return;
    const human = getHuman();
    if (!human) return;

    const removable = human.bets.filter((b) => !b.contractBet);
    let updatedPlayer = { ...human };
    let refund = 0;

    for (const bet of removable) {
      refund += bet.amount;
    }

    updatedPlayer.bets = human.bets.filter((b) => b.contractBet);
    updatedPlayer.bankroll += refund;

    setGameState((prev) => {
      if (!prev) return prev;
      const newPlayers = prev.players.map((p) =>
        p.id === human.id ? updatedPlayer : p
      );
      return { ...prev, players: newPlayers };
    });
    setHumanBankroll(updatedPlayer.bankroll);
    addNotif(`Cleared $${refund} in bets`, 'info');
  }, [gameState, isRolling, getHuman]);

  // ─── NPC Bets ──────────────────────────────────────────────────
  const placeNPCBets = useCallback(
    (state: GameState): GameState => {
      let newState = { ...state, players: [...state.players] };

      for (let i = 0; i < newState.players.length; i++) {
        const player = newState.players[i];
        if (player.isHuman || !player.strategy || player.bankroll < MIN_BET) continue;

        const actions = getStrategyBets(player.strategy, newState, player, MIN_BET);
        let updatedPlayer = { ...player, bets: [...player.bets] };

        for (const action of actions) {
          if (action.remove) {
            // Strategy wants to remove a bet
            const betIdx = updatedPlayer.bets.findIndex((b) => b.type === action.type);
            if (betIdx >= 0) {
              const bet = updatedPlayer.bets[betIdx];
              if (!bet.contractBet) {
                updatedPlayer.bankroll += bet.amount;
                updatedPlayer.bets.splice(betIdx, 1);
              }
            }
          } else {
            // Place the bet
            const result = placeBet(updatedPlayer, action.type, action.amount, {
              point: action.point,
              hopDice: action.hopDice,
            });
            if (result.bet) {
              updatedPlayer = result.player;
            }
          }
        }

        newState.players[i] = updatedPlayer;
      }

      return newState;
    },
    []
  );

  // ─── Roll Dice and Process ─────────────────────────────────────
  const handleRoll = useCallback((die1?: number, die2?: number) => {
    if (!gameState || isRolling) return;
    setIsRolling(true);

    // Use the values DiceRoller generated, or roll fresh if called directly
    const roll: [number, number] = (die1 !== undefined && die2 !== undefined)
      ? [die1, die2]
      : rollDice();
    const total = getDiceTotal(roll);
    const hard = isHardWay(roll);

    // Update dice display (for auto-play or direct calls)
    setCurrentRoll(roll);

    // Record roll in history
    const diceRoll: DiceRoll = {
      die1: roll[0],
      die2: roll[1],
      total,
      isHardWay: hard,
      timestamp: Date.now(),
    };
    setRollHistory((prev) => [diceRoll, ...prev.slice(0, 49)]);

    // First have NPCs place their bets
    const stateWithNPCBets = placeNPCBets(gameState);

    // Process the roll
    const { results, newState } = processRoll(stateWithNPCBets, roll);

    // Process results for notifications
    let totalHumanWin = 0;
    let totalHumanLoss = 0;
    const humanId = getHuman()?.id;

    for (const result of results) {
      if (result.playerId === humanId) {
        if (result.outcome === 'win') {
          totalHumanWin += result.payout;
        } else if (result.outcome === 'lose') {
          totalHumanLoss += result.bet.amount;
        }
      }
    }

    // Show notifications
    if (totalHumanWin > 0) {
      addNotif(`You won $${totalHumanWin}! 🎰`, 'win');
    }
    if (totalHumanLoss > 0) {
      addNotif(`You lost $${totalHumanLoss}`, 'loss');
    }

    // Special roll notifications
    if (total === 7 && stateWithNPCBets.phase === 'come-out') {
      addNotif('Natural 7! Pass Line wins! 🎲', 'win');
    } else if (total === 11 && stateWithNPCBets.phase === 'come-out') {
      addNotif('Yo-leven! Pass Line wins! 🎲', 'win');
    } else if ([2, 3, 12].includes(total as 2 | 3 | 12) && stateWithNPCBets.phase === 'come-out') {
      addNotif(`Craps ${total}! Pass Line loses! 💀`, 'loss');
    } else if (total === 7 && stateWithNPCBets.phase === 'point') {
      addNotif('Seven out! New shooter coming up. 💀', 'loss');
    } else if (stateWithNPCBets.phase === 'come-out' && [4, 5, 6, 8, 9, 10].includes(total as 4 | 5 | 6 | 8 | 9 | 10)) {
      addNotif(`Point is ${total}! 🎯`, 'info');
    } else if (stateWithNPCBets.phase === 'point' && total === stateWithNPCBets.point) {
      addNotif(`Point made! ${total} hit! 🎉`, 'win');
    }

    // Update human bankroll tracking
    const updatedHuman = newState.players.find((p) => p.isHuman);
    if (updatedHuman) {
      setHumanBankroll(updatedHuman.bankroll);
    }

    setGameState(newState);
    setIsRolling(false);
  }, [gameState, isRolling, placeNPCBets, getHuman]);

  // ─── Auto Play ─────────────────────────────────────────────────
  useEffect(() => {
    if (isAutoPlay && gameState && !isRolling) {
      autoPlayRef.current = setInterval(() => {
        handleRoll();
      }, autoPlaySpeed);
    }
    return () => {
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
        autoPlayRef.current = null;
      }
    };
  }, [isAutoPlay, gameState, isRolling, autoPlaySpeed, handleRoll]);

  const handleToggleAutoPlay = () => {
    setIsAutoPlay((prev) => !prev);
  };

  const handleReset = () => {
    setIsAutoPlay(false);
    initGame();
  };

  // ─── Dice Roll Handler for DiceRoller component ────────────────
  const handleDiceRoll = (die1: number, die2: number) => {
    handleRoll(die1, die2);
  };

  // ─── Render Loading State ──────────────────────────────────────
  if (!gameState) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-casino-dark">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">🎲</div>
          <div className="text-gold text-xl font-display">Loading Craps Table...</div>
        </div>
      </div>
    );
  }

  const human = getHuman();
  const playerBets = human?.bets || [];
  const totalOnTable = gameState.players.reduce(
    (sum, p) => sum + p.bets.reduce((s, b) => s + b.amount, 0),
    0
  );

  return (
    <div className="min-h-screen bg-casino-dark relative overflow-hidden">
      {/* Ambient casino lighting */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, rgba(139,26,26,0.3), transparent 70%)',
          }}
        />
        <div
          className="absolute top-10 right-1/4 w-80 h-80 rounded-full opacity-15"
          style={{
            background: 'radial-gradient(circle, rgba(212,168,67,0.3), transparent 70%)',
          }}
        />
        <div
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full opacity-10"
          style={{
            background: 'radial-gradient(circle, rgba(13,92,46,0.4), transparent 70%)',
          }}
        />
      </div>

      {/* Notifications */}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {notifications.map((n) => (
          <div key={n.id} className={`notification ${n.type}`}>
            {n.message}
          </div>
        ))}
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-gold/20 bg-casino-dark/90 backdrop-blur-sm">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🎲</span>
            <div>
              <h1 className="text-xl font-display font-bold text-gold tracking-wide">
                Casino Craps
              </h1>
              <p className="text-xs text-foreground/50">
                Table Total: <span className="text-gold">${totalOnTable}</span> | Rolls:{' '}
                <span className="text-gold">{gameState.rollCount}</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="led-display text-sm">
              YOUR BANK:{' '}
              <span className={humanBankroll > STARTING_BANKROLL ? 'text-green-400' : humanBankroll < STARTING_BANKROLL ? 'text-red-400' : ''}>
                ${humanBankroll.toLocaleString()}
              </span>
            </div>
            <button
              onClick={() => setShowHelp(!showHelp)}
              className="w-8 h-8 rounded-full bg-gray-800 border border-gray-600 text-gray-400 hover:text-gold hover:border-gold transition-colors text-sm font-bold"
            >
              ?
            </button>
          </div>
        </div>
      </header>

      {/* Help Overlay */}
      {showHelp && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-8" onClick={() => setShowHelp(false)}>
          <div className="bg-gray-900 rounded-2xl border border-gold/30 max-w-2xl w-full max-h-[80vh] overflow-y-auto p-8" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-display font-bold text-gold mb-4">How to Play Craps</h2>
            <div className="space-y-4 text-sm text-gray-300">
              <div>
                <h3 className="text-gold font-semibold mb-1">🎯 Come-Out Roll</h3>
                <p>Roll 7 or 11 → Pass Line wins. Roll 2, 3, or 12 (craps) → Pass Line loses. Any other number establishes the &quot;point&quot;.</p>
              </div>
              <div>
                <h3 className="text-gold font-semibold mb-1">🎯 Point Phase</h3>
                <p>Roll the point number again before rolling 7 → Pass Line wins. Roll 7 first → &quot;Seven Out&quot; and Pass Line loses.</p>
              </div>
              <div>
                <h3 className="text-gold font-semibold mb-1">💰 Betting</h3>
                <p>Select a chip value, then click areas on the table or use quick bet buttons. Contract bets (Pass Line, Come) cannot be removed.</p>
              </div>
              <div>
                <h3 className="text-gold font-semibold mb-1">🤖 NPCs</h3>
                <p>4 computer players use real craps strategies: Pass Line + Odds, Three Point Molly, Iron Cross, and Aggressive Horn.</p>
              </div>
              <div>
                <h3 className="text-gold font-semibold mb-1">📊 Quick Bets</h3>
                <p><strong>Across</strong> = Place 4,5,6,8,9,10 | <strong>Inside</strong> = Place 5,6,8,9 | <strong>Clear</strong> removes non-contract bets.</p>
              </div>
            </div>
            <button
              onClick={() => setShowHelp(false)}
              className="mt-6 w-full py-2 rounded-lg bg-gold text-casino-dark font-semibold hover:bg-gold-light transition-colors"
            >
              Got it!
            </button>
          </div>
        </div>
      )}

      {/* Main Layout */}
      <main className="relative z-10 max-w-[1600px] mx-auto px-4 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_280px] gap-4">
          {/* Left Sidebar */}
          <div className="space-y-4 order-2 lg:order-1">
            <Leaderboard players={gameState.players} />
            <GameControls
              phase={gameState.phase as GamePhase}
              point={gameState.point}
              rollCount={gameState.rollCount}
              onRoll={handleRoll}
              isRolling={isRolling}
              isAutoPlay={isAutoPlay}
              onToggleAutoPlay={handleToggleAutoPlay}
              autoPlaySpeed={autoPlaySpeed}
              onSpeedChange={setAutoPlaySpeed}
              onReset={handleReset}
            />
          </div>

          {/* Center — Table + Controls */}
          <div className="order-1 lg:order-2 space-y-4">
            {/* Chip Selector */}
            <div className="flex justify-center">
              <ChipSelector selectedValue={selectedChip} onChange={setSelectedChip} />
            </div>

            {/* Craps Table */}
            <div className="table-perspective">
              <CrapsTable
                bets={playerBets}
                selectedChipValue={selectedChip}
                onPlaceBet={handlePlaceBet}
                isRolling={isRolling}
                point={gameState.point}
                phase={gameState.phase as GamePhase}
              />
            </div>

            {/* Dice + Quick Actions Row */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <DiceRoller
                rollHistory={rollHistory}
                currentRoll={currentRoll}
                onRoll={handleDiceRoll}
                disabled={isRolling}
              />
              <PlayerActions
                selectedChipValue={selectedChip}
                onPlaceBet={handlePlaceBet}
                onClearBets={handleClearBets}
                playerBets={playerBets}
                isRolling={isRolling}
                phase={gameState.phase as GamePhase}
                hasPoint={gameState.point !== null}
              />
            </div>
          </div>

          {/* Right Sidebar */}
          <div className="space-y-4 order-3">
            <BetInfo bets={playerBets} onRemoveBet={handleRemoveBet} />

            {/* Strategies Info */}
            <div className="bg-gray-900/80 rounded-xl border border-gray-700/50 p-4">
              <h3 className="text-sm font-display font-semibold text-gold mb-3">
                🤖 NPC Strategies
              </h3>
              <div className="space-y-2">
                {NPC_CONFIGS.map((npc) => {
                  const strat = STRATEGIES[npc.strategy];
                  return (
                    <div key={npc.name} className="text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-300 font-medium">{npc.name}</span>
                        <span className="text-gold/70 text-[10px]">{npc.strategy}</span>
                      </div>
                      <p className="text-gray-500 leading-tight mt-0.5 line-clamp-2">
                        {strat?.description || 'No description'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Game Log */}
            <div className="bg-gray-900/80 rounded-xl border border-gray-700/50 p-4 max-h-48 overflow-y-auto">
              <h3 className="text-sm font-display font-semibold text-gold mb-2">
                📜 Game Log
              </h3>
              <div className="space-y-1 text-xs text-gray-400">
                {gameState.messages.length === 0 ? (
                  <p className="text-gray-600 italic">Place bets and roll to begin...</p>
                ) : (
                  gameState.messages.slice(-15).map((msg, i) => (
                    <p key={i} className="leading-tight">
                      {msg}
                    </p>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-gold/10 bg-casino-dark/90 mt-8">
        <div className="max-w-[1600px] mx-auto px-4 py-2 flex items-center justify-between text-xs text-gray-600">
          <span>Casino Craps Simulator — All bets processed with real casino odds</span>
          <span>
            Phase: <span className="text-gold">{gameState.phase}</span>
            {gameState.point && (
              <>
                {' '}
                | Point: <span className="text-gold">{gameState.point}</span>
              </>
            )}
          </span>
        </div>
      </footer>
    </div>
  );
}
