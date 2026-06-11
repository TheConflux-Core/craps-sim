'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import type { DiceRoll } from '../lib/types';

interface DiceRollerProps {
  rollHistory: DiceRoll[];
  currentRoll?: [number, number] | null;
  onRoll: (die1: number, die2: number) => void;
  disabled?: boolean;
}

// Pip positions for each face value (1-6) on a standard die
const PIP_POSITIONS: Record<number, { top: number; left: number }[]> = {
  1: [{ top: 50, left: 50 }],
  2: [{ top: 25, left: 25 }, { top: 75, left: 75 }],
  3: [{ top: 25, left: 25 }, { top: 50, left: 50 }, { top: 75, left: 75 }],
  4: [{ top: 25, left: 25 }, { top: 25, left: 75 }, { top: 75, left: 25 }, { top: 75, left: 75 }],
  5: [{ top: 25, left: 25 }, { top: 25, left: 75 }, { top: 50, left: 50 }, { top: 75, left: 25 }, { top: 75, left: 75 }],
  6: [
    { top: 25, left: 25 }, { top: 25, left: 75 },
    { top: 50, left: 25 }, { top: 50, left: 75 },
    { top: 75, left: 25 }, { top: 75, left: 75 },
  ],
};

function DiceFace({ value, size = 60 }: { value: number; size?: number }) {
  const pips = PIP_POSITIONS[value] || [];
  return (
    <div
      className="relative rounded-lg"
      style={{
        width: size,
        height: size,
        background: 'linear-gradient(135deg, #ffffff 0%, #f0f0f0 50%, #e0e0e0 100%)',
        boxShadow: 'inset 0 1px 3px rgba(0,0,0,0.15), 0 2px 6px rgba(0,0,0,0.3)',
      }}
    >
      {pips.map((pos, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            width: size * 0.16,
            height: size * 0.16,
            background: 'radial-gradient(circle at 40% 40%, #333, #111)',
            top: `${pos.top}%`,
            left: `${pos.left}%`,
            transform: 'translate(-50%, -50%)',
            boxShadow: 'inset 0 1px 1px rgba(255,255,255,0.1)',
          }}
        />
      ))}
    </div>
  );
}

function RollingDie({ finalValue, delay }: { finalValue: number; delay: number }) {
  return (
    <div
      className="relative"
      style={{
        width: 60,
        height: 60,
        perspective: '200px',
      }}
    >
      <div
        className="w-full h-full"
        style={{
          animation: `diceRoll ${0.8 + delay}s ease-out forwards`,
          animationDelay: `${delay}s`,
          transformStyle: 'preserve-3d',
        }}
      >
        <DiceFace value={finalValue} />
      </div>
    </div>
  );
}

export default function DiceRoller({ rollHistory, currentRoll, onRoll, disabled }: DiceRollerProps) {
  const [isAnimating, setIsAnimating] = useState(false);
  const [displayValues, setDisplayValues] = useState<[number, number]>([1, 1]);
  const animRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Sync display when currentRoll changes externally (e.g., auto-play bypasses animation)
  useEffect(() => {
    if (currentRoll && !isAnimating) {
      setDisplayValues(currentRoll);
    }
  }, [currentRoll, isAnimating]);

  const handleRoll = useCallback(() => {
    if (isAnimating || disabled) return;
    setIsAnimating(true);

    // Rapid dice shuffling animation
    let ticks = 0;
    const maxTicks = 12;
    animRef.current = setInterval(() => {
      setDisplayValues([
        Math.ceil(Math.random() * 6) as number,
        Math.ceil(Math.random() * 6) as number,
      ]);
      ticks++;
      if (ticks >= maxTicks) {
        if (animRef.current) clearInterval(animRef.current);
        const die1 = Math.ceil(Math.random() * 6);
        const die2 = Math.ceil(Math.random() * 6);
        setDisplayValues([die1, die2]);
        // Pass the ACTUAL final values to the parent
        onRoll(die1, die2);
        // Brief hold on final frame, then allow next roll
        setTimeout(() => setIsAnimating(false), 300);
      }
    }, 80);
  }, [isAnimating, disabled, onRoll]);

  const lastRoll = rollHistory[rollHistory.length - 1];

  return (
    <div className="flex flex-col items-center gap-4 p-5 bg-gray-900/80 rounded-xl border border-gray-700/50">
      {/* Dice display */}
      <div className="flex items-center gap-6">
        {isAnimating ? (
          <>
            <RollingDie finalValue={displayValues[0]} delay={0} />
            <RollingDie finalValue={displayValues[1]} delay={0.1} />
          </>
        ) : (
          <>
            <div
              className="relative"
              style={{ width: 60, height: 60, perspective: '200px' }}
            >
              <DiceFace value={displayValues[0]} />
            </div>
            <div
              className="relative"
              style={{ width: 60, height: 60, perspective: '200px' }}
            >
              <DiceFace value={displayValues[1]} />
            </div>
          </>
        )}
      </div>

      {/* Total display */}
      {lastRoll && !isAnimating && (
        <div className="text-center">
          <span className="text-2xl font-bold text-yellow-400">
            {lastRoll.total}
          </span>
          {lastRoll.isHardWay && (
            <span className="ml-2 text-xs text-green-400 font-medium">Hard Way!</span>
          )}
        </div>
      )}

      {/* Roll button */}
      <button
        onClick={handleRoll}
        disabled={isAnimating || disabled}
        className={`
          px-8 py-3 rounded-lg font-bold text-lg uppercase tracking-wider
          transition-all duration-200
          ${isAnimating || disabled
            ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
            : 'bg-gradient-to-b from-red-600 to-red-800 text-white hover:from-red-500 hover:to-red-700 active:from-red-800 active:to-red-900 shadow-lg hover:shadow-red-500/20'
          }
        `}
      >
        {isAnimating ? 'Rolling...' : 'Roll Dice'}
      </button>

      {/* Roll History */}
      {rollHistory.length > 0 && (
        <div className="w-full mt-2">
          <div className="text-[10px] text-gray-500 uppercase tracking-wider mb-1 font-medium">
            Recent Rolls
          </div>
          <div className="flex flex-wrap gap-1">
            {rollHistory.slice(-15).map((roll, i) => (
              <div
                key={i}
                className={`
                  w-8 h-8 rounded flex items-center justify-center text-xs font-bold
                  ${roll.total === 7 ? 'bg-red-800/60 text-red-200' :
                    roll.total === 11 ? 'bg-green-800/60 text-green-200' :
                    [2, 3, 12].includes(roll.total) ? 'bg-yellow-800/60 text-yellow-200' :
                    'bg-gray-700/60 text-gray-300'}
                `}
                title={`Die 1: ${roll.die1}, Die 2: ${roll.die2}`}
              >
                {roll.total}
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes diceRoll {
          0% { transform: rotateX(0deg) rotateY(0deg) scale(1); }
          25% { transform: rotateX(180deg) rotateY(90deg) scale(1.1); }
          50% { transform: rotateX(360deg) rotateY(180deg) scale(1.05); }
          75% { transform: rotateX(540deg) rotateY(270deg) scale(1.1); }
          100% { transform: rotateX(720deg) rotateY(360deg) scale(1); }
        }
      `}</style>
    </div>
  );
}
