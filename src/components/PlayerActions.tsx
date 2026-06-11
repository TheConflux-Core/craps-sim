'use client';

import React, { useState } from 'react';
import { BetType, type Bet, BET_TYPE_NAMES, BET_PAYOUTS, POINT_NUMBERS } from '../lib/types';

interface PlayerActionsProps {
  selectedChipValue: number;
  onPlaceBet: (betType: BetType, position?: number) => void;
  onClearBets: () => void;
  playerBets: Bet[];
  isRolling: boolean;
  phase: 'come-out' | 'point';
  hasPoint: boolean;
}

interface QuickBetButton {
  label: string;
  description: string;
  payout: string;
  bets: { type: BetType; position?: number }[];
  disabled?: boolean;
  color: string;
}

function Tooltip({ children, text }: { children: React.ReactNode; text: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative inline-block">
      <div
        onMouseEnter={() => setShow(true)}
        onMouseLeave={() => setShow(false)}
      >
        {children}
      </div>
      {show && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-48 p-2 bg-gray-900 text-xs text-gray-200 rounded-lg shadow-xl border border-gray-700">
          {text}
          <div className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 border-r border-b border-gray-700 transform rotate-45 -mt-1" />
        </div>
      )}
    </div>
  );
}

export default function PlayerActions({
  selectedChipValue,
  onPlaceBet,
  onClearBets,
  playerBets,
  isRolling,
  phase,
  hasPoint,
}: PlayerActionsProps) {
  // Check if contract bets exist (pass/don't pass with point established)
  const hasContractBets = playerBets.some(
    (b) => b.contractBet && (b.type === BetType.PASS_LINE || b.type === BetType.DONT_PASS) && hasPoint
  );

  const quickBets: QuickBetButton[] = [
    {
      label: 'PASS LINE',
      description: 'Win on 7 or 11 come out. Point must hit before 7.',
      payout: '1:1',
      bets: [{ type: BetType.PASS_LINE }],
      disabled: phase !== 'come-out' || isRolling,
      color: 'from-green-700 to-green-900 hover:from-green-600 hover:to-green-800',
    },
    {
      label: "DON'T PASS",
      description: 'Win on 2 or 3 come out. 7 out before point.',
      payout: '1:1',
      bets: [{ type: BetType.DONT_PASS }],
      disabled: phase !== 'come-out' || isRolling,
      color: 'from-red-800 to-red-950 hover:from-red-700 hover:to-red-900',
    },
    {
      label: 'FIELD',
      description: 'One-roll bet. Win on 2, 3, 4, 9, 10, 11, 12.',
      payout: '1:1 (2:1 on 2 or 12)',
      bets: [{ type: BetType.FIELD }],
      disabled: isRolling,
      color: 'from-blue-700 to-blue-900 hover:from-blue-600 hover:to-blue-800',
    },
    {
      label: 'ACROSS',
      description: 'Place bet on all numbers: 4, 5, 6, 8, 9, 10.',
      payout: 'Various (7:6 on 6/8)',
      bets: [
        { type: BetType.PLACE_4 }, { type: BetType.PLACE_5 }, { type: BetType.PLACE_6 },
        { type: BetType.PLACE_8 }, { type: BetType.PLACE_9 }, { type: BetType.PLACE_10 },
      ],
      disabled: isRolling,
      color: 'from-purple-700 to-purple-900 hover:from-purple-600 hover:to-purple-800',
    },
    {
      label: 'INSIDE',
      description: 'Place bet on inside numbers: 5, 6, 8, 9.',
      payout: '7:5 on 5/9, 7:6 on 6/8',
      bets: [
        { type: BetType.PLACE_5 }, { type: BetType.PLACE_6 },
        { type: BetType.PLACE_8 }, { type: BetType.PLACE_9 },
      ],
      disabled: isRolling,
      color: 'from-indigo-700 to-indigo-900 hover:from-indigo-600 hover:to-indigo-800',
    },
    {
      label: 'HARDWAYS',
      description: 'Hard 4, 6, 8, 10. Must hit as doubles.',
      payout: '7:1 (4/10), 9:1 (6/8)',
      bets: [
        { type: BetType.HARD_4 }, { type: BetType.HARD_6 },
        { type: BetType.HARD_8 }, { type: BetType.HARD_10 },
      ],
      disabled: isRolling,
      color: 'from-amber-700 to-amber-900 hover:from-amber-600 hover:to-amber-800',
    },
  ];

  return (
    <div className="flex flex-col gap-3 p-4 bg-gray-900/80 rounded-xl border border-gray-700/50">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Quick Bets</h3>
        <span className="text-[10px] text-gray-500">Chip: ${selectedChipValue}</span>
      </div>

      {/* Quick bet buttons */}
      <div className="grid grid-cols-3 gap-2">
        {quickBets.map((qb) => (
          <Tooltip key={qb.label} text={`${qb.description}\nPayout: ${qb.payout}`}>
            <button
              disabled={qb.disabled || isRolling}
              onClick={() => qb.bets.forEach((b) => onPlaceBet(b.type, b.position))}
              className={`
                w-full py-2.5 px-3 rounded-lg font-bold text-[11px] uppercase tracking-wider
                transition-all duration-150
                bg-gradient-to-b text-white
                ${qb.disabled || isRolling
                  ? 'opacity-50 from-gray-700 to-gray-800! text-gray-500 cursor-not-allowed'
                  : `${qb.color} shadow-md hover:shadow-lg active:scale-95`
                }
              `}
            >
              {qb.label}
            </button>
          </Tooltip>
        ))}
      </div>

      {/* Horn bets row */}
      <div className="grid grid-cols-4 gap-1.5">
        {[
          { label: '2', type: BetType.HORN_2, payout: '30:1' },
          { label: '3', type: BetType.HORN_3, payout: '15:1' },
          { label: '11', type: BetType.HORN_11, payout: '15:1' },
          { label: '12', type: BetType.HORN_12, payout: '30:1' },
        ].map((hb) => (
          <Tooltip key={hb.label} text={`Horn bet on ${hb.label}. Payout: ${hb.payout}`}>
            <button
              disabled={isRolling}
              onClick={() => onPlaceBet(hb.type)}
              className={`
                py-2 rounded-md text-xs font-bold
                transition-all duration-150
                bg-gradient-to-b from-orange-800 to-orange-950 text-orange-100
                ${isRolling
                  ? 'opacity-40 cursor-not-allowed from-gray-700 to-gray-800 text-gray-500'
                  : 'hover:from-orange-700 hover:to-orange-900 shadow active:scale-95'
                }
              `}
            >
              {hb.label}
            </button>
          </Tooltip>
        ))}
      </div>

      {/* Prop bets row */}
      <div className="grid grid-cols-3 gap-1.5">
        {[
          { label: 'ANY 7', type: BetType.ANY_7, payout: '4:1' },
          { label: 'ANY CRAPS', type: BetType.ANY_CRAPS, payout: '7:1' },
          { label: 'C&E', type: BetType.C_AND_E, payout: '7:1 / 15:1' },
        ].map((pb) => (
          <Tooltip key={pb.label} text={`${BET_TYPE_NAMES[pb.type]}. Payout: ${pb.payout}`}>
            <button
              disabled={isRolling}
              onClick={() => onPlaceBet(pb.type)}
              className={`
                py-2 rounded-md text-[10px] font-bold uppercase
                transition-all duration-150
                bg-gradient-to-b from-red-800 to-red-950 text-red-100
                ${isRolling
                  ? 'opacity-40 cursor-not-allowed from-gray-700 to-gray-800 text-gray-500'
                  : 'hover:from-red-700 hover:to-red-900 shadow active:scale-95'
                }
              `}
            >
              {pb.label}
            </button>
          </Tooltip>
        ))}
      </div>

      {/* Clear bets */}
      <button
        onClick={onClearBets}
        disabled={isRolling || playerBets.length === 0}
        className={`
          w-full py-2.5 rounded-lg font-bold text-sm uppercase tracking-wider
          transition-all duration-150
          ${isRolling || playerBets.length === 0
            ? 'bg-gray-800 text-gray-600 cursor-not-allowed'
            : 'bg-gradient-to-b from-gray-600 to-gray-800 text-gray-200 hover:from-gray-500 hover:to-gray-700 shadow active:scale-95'
          }
        `}
      >
        {hasContractBets ? 'Clear Non-Contract Bets' : 'Clear All Bets'}
      </button>
    </div>
  );
}
