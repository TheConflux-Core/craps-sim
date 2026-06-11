'use client';

import React from 'react';
import { CHIP_VALUES } from '../lib/types';

interface ChipSelectorProps {
  selectedValue: number;
  onChange: (value: number) => void;
}

export default function ChipSelector({ selectedValue, onChange }: ChipSelectorProps) {
  return (
    <div className="flex items-center gap-3 p-4 bg-gray-900/80 rounded-xl border border-gray-700/50">
      <span className="text-xs text-gray-400 font-medium uppercase tracking-wider mr-1">Chip:</span>
      {CHIP_VALUES.map((chip) => {
        const isSelected = selectedValue === chip.value;
        return (
          <button
            key={chip.value}
            onClick={() => onChange(chip.value)}
            className={`
              relative group flex items-center justify-center
              transition-all duration-200 ease-out
              ${isSelected ? 'scale-110 -translate-y-1' : 'hover:scale-105 hover:-translate-y-0.5'}
            `}
            title={`${chip.label} chip`}
          >
            {/* Glow ring for selected */}
            {isSelected && (
              <div
                className="absolute inset-[-4px] rounded-full animate-pulse"
                style={{
                  boxShadow: `0 0 12px 3px ${chip.color}40, 0 0 24px 6px ${chip.color}20`,
                }}
              />
            )}

            {/* Chip body */}
            <div
              className="relative w-12 h-12 rounded-full flex items-center justify-center"
              style={{
                background: `
                  radial-gradient(circle at 35% 35%, ${chip.color}ee, ${chip.color} 50%, ${chip.color}aa 100%)
                `,
                boxShadow: `
                  0 4px 6px rgba(0,0,0,0.4),
                  0 1px 2px rgba(0,0,0,0.3),
                  inset 0 2px 4px rgba(255,255,255,0.15),
                  inset 0 -2px 4px rgba(0,0,0,0.2),
                  ${isSelected ? `0 0 8px ${chip.color}60` : ''}
                `,
              }}
            >
              {/* Inner ring pattern */}
              <div
                className="absolute inset-[3px] rounded-full border-2 border-dashed"
                style={{
                  borderColor: `${chip.textColor}30`,
                }}
              />
              {/* Edge dots */}
              <div className="absolute inset-0 rounded-full">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1.5 h-1.5 rounded-full"
                    style={{
                      background: chip.textColor,
                      opacity: 0.3,
                      top: '50%',
                      left: '50%',
                      transform: `rotate(${i * 45}deg) translateY(-20px) translate(-50%, -50%)`,
                    }}
                  />
                ))}
              </div>
              {/* Value text */}
              <span
                className="relative text-xs font-black tracking-tight"
                style={{
                  color: chip.textColor,
                  textShadow: '0 1px 1px rgba(0,0,0,0.3)',
                }}
              >
                {chip.label}
              </span>
            </div>
          </button>
        );
      })}
    </div>
  );
}
