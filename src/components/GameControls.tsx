'use client';

import React from 'react';
import type { GamePhase } from '../lib/types';

interface GameControlsProps {
  phase: GamePhase;
  point: number | null;
  rollCount: number;
  onRoll: () => void;
  isRolling: boolean;
  isAutoPlay: boolean;
  onToggleAutoPlay: () => void;
  autoPlaySpeed: number;
  onSpeedChange: (speed: number) => void;
  onReset: () => void;
}

export default function GameControls({
  phase,
  point,
  rollCount,
  onRoll,
  isRolling,
  isAutoPlay,
  onToggleAutoPlay,
  autoPlaySpeed,
  onSpeedChange,
  onReset,
}: GameControlsProps) {
  return (
    <div className="flex flex-col gap-3 p-4 bg-gray-900/80 rounded-xl border border-gray-700/50">
      {/* Phase indicator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Phase badge */}
          <div
            className={`
              px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider
              ${phase === 'come-out'
                ? 'bg-blue-900/60 text-blue-300 ring-1 ring-blue-500/30'
                : 'bg-orange-900/60 text-orange-300 ring-1 ring-orange-500/30'
              }
            `}
          >
            {phase === 'come-out' ? 'Come Out' : `Point: ${point}`}
          </div>

          {/* Roll count */}
          <div className="text-[10px] text-gray-500">
            Roll <span className="text-gray-300 font-mono font-medium">{rollCount}</span>
          </div>
        </div>

        {/* Reset button */}
        <button
          onClick={onReset}
          className="px-3 py-1.5 rounded-lg text-[10px] font-medium uppercase tracking-wider
            bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-300 transition-colors"
        >
          Reset
        </button>
      </div>

      {/* Roll button */}
      <button
        onClick={onRoll}
        disabled={isRolling}
        className={`
          w-full py-4 rounded-xl font-black text-xl uppercase tracking-widest
          transition-all duration-200
          ${isRolling
            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
            : 'bg-gradient-to-b from-red-500 to-red-700 text-white shadow-lg shadow-red-500/20 hover:from-red-400 hover:to-red-600 hover:shadow-red-500/30 active:from-red-700 active:to-red-900 active:scale-[0.98]'
          }
        `}
      >
        {isRolling ? (
          <span className="flex items-center justify-center gap-2">
            <span className="animate-spin">🎲</span>
            Rolling...
          </span>
        ) : (
          '🎲  Roll Dice'
        )}
      </button>

      {/* Auto-play controls */}
      <div className="flex items-center gap-3">
        {/* Auto-play toggle */}
        <button
          onClick={onToggleAutoPlay}
          className={`
            flex-1 py-2 rounded-lg text-xs font-bold uppercase tracking-wider
            transition-all duration-150
            ${isAutoPlay
              ? 'bg-green-900/60 text-green-300 ring-1 ring-green-500/30 hover:bg-green-900/80'
              : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-300'
            }
          `}
        >
          {isAutoPlay ? '⏸  Auto: ON' : '▶  Auto: OFF'}
        </button>

        {/* Speed control */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-500 uppercase">Speed</span>
          <input
            type="range"
            min={100}
            max={2000}
            step={100}
            value={autoPlaySpeed}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            className="w-20 h-1 bg-gray-700 rounded-full appearance-none cursor-pointer
              [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3
              [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-yellow-500
              [&::-webkit-slider-thumb]:shadow-md [&::-webkit-slider-thumb]:cursor-pointer"
          />
          <span className="text-[10px] text-gray-400 font-mono w-10 text-right">
            {(autoPlaySpeed / 1000).toFixed(1)}s
          </span>
        </div>
      </div>

      {/* Game status line */}
      <div className="flex items-center justify-center gap-2 text-[10px] text-gray-600">
        {phase === 'come-out' ? (
          <span>Roll 7 or 11 to win · 2, 3, or 12 loses · Establishes point otherwise</span>
        ) : (
          <span>
            Roll {point} before 7 to win ·
            <span className="text-red-400/60 ml-1">7 out loses</span>
          </span>
        )}
      </div>
    </div>
  );
}
