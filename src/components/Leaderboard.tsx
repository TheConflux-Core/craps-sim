'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { Player } from '../lib/types';

interface LeaderboardProps {
  players: Player[];
}

function PlayerRow({ player, rank }: { player: Player; rank: number }) {
  const prevBankroll = useRef(player.bankroll);
  const [flashClass, setFlashClass] = useState('');
  const starting = player.startingBankroll ?? player.bankroll - player.sessionProfit;
  const netProfit = player.bankroll - starting;

  useEffect(() => {
    if (prevBankroll.current !== player.bankroll) {
      setFlashClass(player.bankroll > prevBankroll.current ? 'flash-green' : 'flash-red');
      prevBankroll.current = player.bankroll;
      const t = setTimeout(() => setFlashClass(''), 800);
      return () => clearTimeout(t);
    }
  }, [player.bankroll]);

  return (
    <div
      className={`
        flex items-center gap-3 px-3 py-2 rounded-lg transition-all duration-300
        ${player.isShooter ? 'bg-yellow-900/30 ring-1 ring-yellow-500/40' : 'bg-gray-800/40'}
        ${player.isHuman ? 'border-l-2 border-l-blue-400' : ''}
        ${flashClass}
      `}
    >
      {/* Rank */}
      <div className="w-6 text-center">
        <span className={`
          text-sm font-bold
          ${rank === 1 ? 'text-yellow-400' : rank === 2 ? 'text-gray-300' : rank === 3 ? 'text-amber-600' : 'text-gray-500'}
        `}>
          {rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`}
        </span>
      </div>

      {/* Name */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5">
          <span className={`text-sm font-medium truncate ${player.isHuman ? 'text-blue-300' : 'text-gray-200'}`}>
            {player.name}
          </span>
          {player.isShooter && (
            <span className="text-[9px] bg-yellow-600/30 text-yellow-300 px-1.5 py-0.5 rounded-full font-medium">
              🎲 SHOOTER
            </span>
          )}
          {player.isHuman && (
            <span className="text-[9px] bg-blue-600/30 text-blue-300 px-1.5 py-0.5 rounded-full font-medium">
              YOU
            </span>
          )}
        </div>
      </div>

      {/* Bankroll */}
      <div className="text-right">
        <div className={`text-sm font-bold font-mono ${player.bankroll >= starting ? 'text-green-400' : 'text-red-400'}`}>
          ${player.bankroll.toLocaleString()}
        </div>
        <div className={`text-[10px] font-mono ${netProfit >= 0 ? 'text-green-500/70' : 'text-red-500/70'}`}>
          {netProfit >= 0 ? '+' : ''}${netProfit.toLocaleString()}
        </div>
      </div>

      <style>{`
        .flash-green {
          animation: flashGreen 0.8s ease-out;
        }
        .flash-red {
          animation: flashRed 0.8s ease-out;
        }
        @keyframes flashGreen {
          0% { background-color: rgba(34, 197, 94, 0.2); }
          100% { background-color: transparent; }
        }
        @keyframes flashRed {
          0% { background-color: rgba(239, 68, 68, 0.2); }
          100% { background-color: transparent; }
        }
      `}</style>
    </div>
  );
}

export default function Leaderboard({ players }: LeaderboardProps) {
  const sorted = [...players].sort((a, b) => b.bankroll - a.bankroll);

  return (
    <div className="w-full bg-gray-900/80 rounded-xl border border-gray-700/50 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-gray-800 to-gray-900 border-b border-gray-700/50">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-yellow-400/90 tracking-wider uppercase">
            Players
          </h3>
          <span className="text-[10px] text-gray-500">
            {players.length} players
          </span>
        </div>
      </div>

      {/* Player list */}
      <div className="p-2 flex flex-col gap-1.5">
        {sorted.map((player, i) => (
          <PlayerRow key={player.id} player={player} rank={i + 1} />
        ))}
      </div>

      {/* Total pot */}
      <div className="px-4 py-2 bg-gray-800/40 border-t border-gray-700/30">
        <div className="flex justify-between text-[10px]">
          <span className="text-gray-500 uppercase tracking-wider">Total on Table</span>
          <span className="text-gray-400 font-mono font-medium">
            ${players.reduce((sum, p) => sum + p.bets.reduce((bSum, b) => bSum + b.amount, 0), 0).toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
