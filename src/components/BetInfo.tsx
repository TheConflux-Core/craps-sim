'use client';

import React from 'react';
import type { Bet } from '../lib/types';
import { BetType, BET_TYPE_NAMES, BET_PAYOUTS, getOddsDisplay } from '../lib/types';

interface BetInfoProps {
  bets: Bet[];
  onRemoveBet: (betId: string) => void;
}

const ODDS_TABLE: { bet: string; payout: string; edge: string }[] = [
  { bet: 'Pass Line', payout: '1:1', edge: '1.41%' },
  { bet: "Don't Pass", payout: '1:1', edge: '1.36%' },
  { bet: 'Come', payout: '1:1', edge: '1.41%' },
  { bet: "Don't Come", payout: '1:1', edge: '1.36%' },
  { bet: 'Field (2,12)', payout: '2:1', edge: '2.78%' },
  { bet: 'Place 6 or 8', payout: '7:6', edge: '1.52%' },
  { bet: 'Place 5 or 9', payout: '7:5', edge: '4.00%' },
  { bet: 'Place 4 or 10', payout: '9:5', edge: '6.67%' },
  { bet: 'Hard 6 or 8', payout: '9:1', edge: '9.09%' },
  { bet: 'Hard 4 or 10', payout: '7:1', edge: '11.11%' },
  { bet: 'Any 7', payout: '4:1', edge: '16.67%' },
  { bet: 'Any Craps', payout: '7:1', edge: '11.11%' },
  { bet: 'Horn 2 or 12', payout: '30:1', edge: '13.89%' },
  { bet: 'Horn 3 or 11', payout: '15:1', edge: '11.11%' },
];

function getBetPayoutDisplay(betType: BetType): string {
  const key = betType.toLowerCase();
  return BET_PAYOUTS[key] || getOddsDisplay(betType);
}

export default function BetInfo({ bets, onRemoveBet }: BetInfoProps) {
  const totalBetAmount = bets.reduce((sum, b) => sum + b.amount, 0);

  return (
    <div className="w-full bg-gray-900/80 rounded-xl border border-gray-700/50 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-gray-800 to-gray-900 border-b border-gray-700/50">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-yellow-400/90 tracking-wider uppercase">
            Your Bets
          </h3>
          <span className="text-[10px] text-gray-500 font-mono">
            Total: ${totalBetAmount.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Active bets list */}
      <div className="max-h-[200px] overflow-y-auto">
        {bets.length === 0 ? (
          <div className="px-4 py-6 text-center text-gray-500 text-sm italic">
            No bets placed
          </div>
        ) : (
          <div className="p-2 flex flex-col gap-1">
            {bets.map((bet) => (
              <div
                key={bet.id}
                className="flex items-center gap-2 px-3 py-2 bg-gray-800/50 rounded-lg hover:bg-gray-800/80 transition-colors"
              >
                {/* Bet type */}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-200 truncate">
                    {BET_TYPE_NAMES[bet.type] || bet.type}
                    {bet.point && (
                      <span className="text-gray-400 ml-1">({bet.point})</span>
                    )}
                  </div>
                  <div className="text-[10px] text-gray-500">
                    Payout: {getBetPayoutDisplay(bet.type)}
                  </div>
                </div>

                {/* Amount */}
                <div className="text-sm font-bold font-mono text-yellow-400">
                  ${bet.amount}
                </div>

                {/* Remove button */}
                <button
                  onClick={() => onRemoveBet(bet.id)}
                  disabled={bet.contractBet}
                  className={`
                    w-6 h-6 rounded-full flex items-center justify-center text-xs
                    transition-all duration-150
                    ${bet.contractBet
                      ? 'bg-gray-700 text-gray-600 cursor-not-allowed'
                      : 'bg-red-900/50 text-red-300 hover:bg-red-800 hover:text-red-200'
                    }
                  `}
                  title={bet.contractBet ? 'Contract bet - cannot remove' : 'Remove bet'}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Odds reference table */}
      <div className="border-t border-gray-700/50">
        <details className="group">
          <summary className="px-4 py-2 cursor-pointer flex items-center justify-between hover:bg-gray-800/30 transition-colors">
            <span className="text-[10px] text-gray-500 uppercase tracking-wider font-medium">
              Odds Reference
            </span>
            <span className="text-gray-600 text-xs group-open:rotate-180 transition-transform">
              ▼
            </span>
          </summary>
          <div className="px-2 pb-2">
            <table className="w-full text-[10px]">
              <thead>
                <tr className="text-gray-500 uppercase">
                  <th className="text-left py-1 px-2">Bet</th>
                  <th className="text-right py-1 px-2">Pays</th>
                  <th className="text-right py-1 px-2">Edge</th>
                </tr>
              </thead>
              <tbody>
                {ODDS_TABLE.map((row) => (
                  <tr key={row.bet} className="border-t border-gray-800/50">
                    <td className="py-1 px-2 text-gray-300">{row.bet}</td>
                    <td className="py-1 px-2 text-right text-yellow-400/70 font-mono">{row.payout}</td>
                    <td className="py-1 px-2 text-right text-gray-400 font-mono">{row.edge}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </div>
  );
}
