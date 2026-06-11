'use client';

import React from 'react';
import { BetType, type Bet, BET_TYPE_NAMES, BET_PAYOUTS, getOddsDisplay } from '../lib/types';

interface CrapsTableProps {
  bets: Bet[];
  selectedChipValue: number;
  onPlaceBet: (betType: BetType, position?: number) => void;
  isRolling: boolean;
  point: number | null;
  phase: 'come-out' | 'point';
}

// Helper to render a chip stack at a bet area
function ChipStack({ bets }: { bets: Bet[] }) {
  if (bets.length === 0) return null;
  const totalAmount = bets.reduce((sum, b) => sum + b.amount, 0);
  const stackCount = Math.min(bets.length, 5);
  return (
    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 pointer-events-none z-10">
      {Array.from({ length: stackCount }).map((_, i) => (
        <div
          key={i}
          className="absolute rounded-full border border-yellow-600"
          style={{
            width: 22,
            height: 22,
            bottom: i * 3,
            left: -11,
            background: `radial-gradient(circle at 30% 30%, #ffd700, #b8860b 60%, #8B6914)`,
            boxShadow: '0 1px 2px rgba(0,0,0,0.5)',
          }}
        />
      ))}
      <span
        className="absolute text-[9px] font-bold text-white bg-black/70 rounded px-1 whitespace-nowrap"
        style={{ bottom: stackCount * 3 + 2, left: -12 }}
      >
        ${totalAmount}
      </span>
    </div>
  );
}

// A clickable bet area
function BetArea({
  betType,
  position,
  children,
  className = '',
  style = {},
  bets,
  onClick,
}: {
  betType: BetType;
  position?: number;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  bets: Bet[];
  onClick: (betType: BetType, position?: number) => void;
}) {
  const odds = getOddsDisplay(betType);
  const name = BET_TYPE_NAMES[betType] || betType;
  const payoutStr = BET_PAYOUTS[betType.toLowerCase()] || odds;
  const tooltip = `${name} — Payout: ${payoutStr}`;
  return (
    <div
      className={`relative cursor-pointer group transition-all duration-150 ${className}`}
      style={{
        background: 'radial-gradient(ellipse at center, rgba(10,92,54,0.0) 40%, rgba(0,0,0,0.08) 100%)',
        ...style,
      }}
      onClick={() => onClick(betType, position)}
      title={tooltip}
    >
      {children}
      <ChipStack bets={bets} />
      <div className="absolute inset-0 bg-yellow-400/0 group-hover:bg-yellow-400/10 transition-colors rounded pointer-events-none" />
      <div className="absolute inset-0 ring-0 group-hover:ring-2 ring-yellow-400/50 rounded transition-all pointer-events-none" />
    </div>
  );
}

export default function CrapsTable({ bets, selectedChipValue, onPlaceBet, isRolling, point, phase }: CrapsTableProps) {
  const getBets = (type: BetType, pos?: number) =>
    bets.filter((b) => b.type === type && (pos === undefined || b.point === pos));

  // Ensure clicks don't propagate when rolling
  const handleBet = (bt: BetType, pos?: number) => {
    if (!isRolling) onPlaceBet(bt, pos);
  };

  return (
    <div className="w-full flex justify-center" style={{ perspective: '1200px' }}>
      <div
        className="relative rounded-xl overflow-hidden"
        style={{
          width: 860,
          height: 480,
          transform: 'rotateX(18deg) scale(0.92)',
          transformOrigin: 'center bottom',
          boxShadow: '0 25px 60px rgba(0,0,0,0.5), 0 5px 20px rgba(0,0,0,0.3), inset 0 0 80px rgba(0,0,0,0.15)',
        }}
      >
        {/* Outer rail - wood grain */}
        <div
          className="absolute inset-0 rounded-xl"
          style={{
            background: `
              repeating-linear-gradient(
                90deg,
                #5C3A1E 0px, #6B4226 2px, #4E2E14 4px, #7A502E 6px, #5C3A1E 8px
              )
            `,
            padding: '14px',
          }}
        >
          {/* Inner felt surface */}
          <div
            className="relative rounded-lg w-full h-full overflow-hidden"
            style={{
              background: `
                linear-gradient(180deg, rgba(0,0,0,0.12) 0%, transparent 3%, transparent 97%, rgba(0,0,0,0.12) 100%),
                linear-gradient(90deg, rgba(0,0,0,0.12) 0%, transparent 3%, transparent 97%, rgba(0,0,0,0.12) 100%),
                radial-gradient(ellipse at 50% 0%, rgba(255,255,255,0.06) 0%, transparent 60%),
                radial-gradient(ellipse at 50% 100%, rgba(0,0,0,0.08) 0%, transparent 50%),
                repeating-linear-gradient(0deg, transparent, transparent 1px, rgba(255,255,255,0.02) 1px, rgba(255,255,255,0.02) 2px),
                repeating-linear-gradient(90deg, transparent, transparent 1px, rgba(0,0,0,0.015) 1px, rgba(0,0,0,0.015) 2px),
                #0a5c36
              `,
            }}
          >
            {/* Overhead lighting effect */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `
                  radial-gradient(ellipse 70% 40% at 50% 0%, rgba(255,255,200,0.08) 0%, transparent 100%),
                  radial-gradient(ellipse 40% 30% at 30% 20%, rgba(255,255,200,0.05) 0%, transparent 100%),
                  radial-gradient(ellipse 40% 30% at 70% 20%, rgba(255,255,200,0.05) 0%, transparent 100%)
                `,
              }}
            />

            {/* ===== TABLE LAYOUT ===== */}
            <div className="absolute inset-0 flex flex-col">
              
              {/* TOP RAIL area - Don't Pass, ATS, Fire, etc */}
              <div className="h-[72px] flex items-stretch gap-[2px] p-[4px]">
                {/* Don't Pass Bar */}
                <BetArea
                  betType={BetType.DONT_PASS}
                  bets={getBets(BetType.DONT_PASS)}
                  onClick={handleBet}
                  className="flex-[2] bg-black/20 rounded flex items-center justify-center border border-white/10"
                >
                  <div className="text-center">
                    <div className="text-[10px] text-yellow-200/80 font-bold tracking-wider">DON&apos;T PASS</div>
                    <div className="text-[8px] text-yellow-100/50">Bar 2</div>
                  </div>
                </BetArea>

                {/* ATS - Small */}
                <BetArea
                  betType={BetType.ATS_SMALL}
                  bets={getBets(BetType.ATS_SMALL)}
                  onClick={handleBet}
                  className="flex-1 bg-black/20 rounded flex items-center justify-center border border-white/10"
                >
                  <div className="text-center">
                    <div className="text-[9px] text-cyan-300/80 font-bold">SMALL</div>
                    <div className="text-[7px] text-cyan-200/50">2-3-4-5-6</div>
                  </div>
                </BetArea>

                {/* ATS - All */}
                <BetArea
                  betType={BetType.ATS_ALL}
                  bets={getBets(BetType.ATS_ALL)}
                  onClick={handleBet}
                  className="flex-1 bg-black/20 rounded flex items-center justify-center border border-white/10"
                >
                  <div className="text-center">
                    <div className="text-[9px] text-yellow-300/90 font-bold">ALL</div>
                    <div className="text-[7px] text-yellow-200/50">Every #</div>
                  </div>
                </BetArea>

                {/* ATS - Tall */}
                <BetArea
                  betType={BetType.ATS_TALL}
                  bets={getBets(BetType.ATS_TALL)}
                  onClick={handleBet}
                  className="flex-1 bg-black/20 rounded flex items-center justify-center border border-white/10"
                >
                  <div className="text-center">
                    <div className="text-[9px] text-cyan-300/80 font-bold">TALL</div>
                    <div className="text-[7px] text-cyan-200/50">8-9-10-11-12</div>
                  </div>
                </BetArea>

                {/* Fire Bet */}
                <BetArea
                  betType={BetType.FIRE}
                  bets={getBets(BetType.FIRE)}
                  onClick={handleBet}
                  className="flex-[1.2] bg-black/20 rounded flex items-center justify-center border border-white/10"
                >
                  <div className="text-center">
                    <div className="text-[9px] text-orange-400/80 font-bold">🔥 FIRE</div>
                    <div className="text-[7px] text-orange-300/50">Make 4+</div>
                  </div>
                </BetArea>

                {/* Repeater (uses REPEATER_6 as representative) */}
                <BetArea
                  betType={BetType.REPEATER_6}
                  bets={[...getBets(BetType.REPEATER_4), ...getBets(BetType.REPEATER_5), ...getBets(BetType.REPEATER_6), ...getBets(BetType.REPEATER_8), ...getBets(BetType.REPEATER_9), ...getBets(BetType.REPEATER_10)]}
                  onClick={handleBet}
                  className="flex-1 bg-black/20 rounded flex items-center justify-center border border-white/10"
                >
                  <div className="text-center">
                    <div className="text-[9px] text-purple-300/80 font-bold">REPEAT</div>
                    <div className="text-[7px] text-purple-200/50">5x</div>
                  </div>
                </BetArea>
              </div>

              {/* MAIN TABLE AREA */}
              <div className="flex-1 flex gap-[2px] p-[4px]">
                {/* LEFT SIDE - Come / Place bets */}
                <div className="flex-[3] flex flex-col gap-[2px]">
                  {/* Come area */}
                  <BetArea
                    betType={BetType.COME}
                    bets={getBets(BetType.COME)}
                    onClick={handleBet}
                    className="h-[56px] bg-black/15 rounded border border-white/10 flex items-center justify-center"
                  >
                    <span className="text-sm text-yellow-100/70 font-bold tracking-widest">COME</span>
                  </BetArea>

                  {/* Don't Come */}
                  <BetArea
                    betType={BetType.DONT_COME}
                    bets={getBets(BetType.DONT_COME)}
                    onClick={handleBet}
                    className="h-[36px] bg-black/15 rounded border border-white/10 flex items-center justify-center"
                  >
                    <span className="text-[10px] text-yellow-100/60 font-bold tracking-wider">DON&apos;T COME</span>
                  </BetArea>

                  {/* Place bet spots row */}
                  <div className="flex-1 flex gap-[2px]">
                    {([4, 5, 6, 8, 9, 10] as const).map((num) => {
                      const bt = BetType[`PLACE_${num}` as keyof typeof BetType] as BetType;
                      return (
                        <BetArea
                          key={num}
                          betType={bt}
                          bets={getBets(bt)}
                          onClick={handleBet}
                          className="flex-1 bg-black/15 rounded border border-white/10 flex items-center justify-center"
                        >
                          <span className="text-lg font-bold text-white/60">{num}</span>
                        </BetArea>
                      );
                    })}
                  </div>

                  {/* Hardways row */}
                  <div className="flex gap-[2px] h-[42px]">
                    {([4, 6, 8, 10] as const).map((num) => {
                      const bt = BetType[`HARD_${num}` as keyof typeof BetType] as BetType;
                      return (
                        <BetArea
                          key={num}
                          betType={bt}
                          bets={getBets(bt)}
                          onClick={handleBet}
                          className="flex-1 bg-black/15 rounded border border-white/10 flex items-center justify-center"
                        >
                          <div className="text-center">
                            <div className="text-[10px] text-red-300/70 font-bold">H:{num}</div>
                          </div>
                        </BetArea>
                      );
                    })}
                  </div>
                </div>

                {/* CENTER - Field + Horn + Prop bets */}
                <div className="flex-[4] flex flex-col gap-[2px]">
                  {/* Horn bet area */}
                  <div className="flex gap-[2px] h-[32px]">
                    {([2, 3, 11, 12] as const).map((num) => {
                      const bt = num === 2 ? BetType.HORN_2 : num === 3 ? BetType.HORN_3 : num === 11 ? BetType.HORN_11 : BetType.HORN_12;
                      return (
                        <BetArea
                          key={num}
                          betType={bt}
                          bets={getBets(bt)}
                          onClick={handleBet}
                          className="flex-1 bg-black/20 rounded border border-white/10 flex items-center justify-center"
                        >
                          <span className="text-[10px] text-orange-200/70 font-bold">{num}</span>
                        </BetArea>
                      );
                    })}
                  </div>

                  {/* FIELD - large center */}
                  <BetArea
                    betType={BetType.FIELD}
                    bets={getBets(BetType.FIELD)}
                    onClick={handleBet}
                    className="flex-1 bg-green-700/30 rounded border-2 border-yellow-600/30 flex items-center justify-center relative"
                    style={{
                      boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.3), inset 0 -2px 8px rgba(255,255,255,0.05)',
                    }}
                  >
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-100/80 tracking-wider">FIELD</div>
                      <div className="text-[10px] text-yellow-200/50 tracking-widest">2, 3, 4, 9, 10, 11, 12</div>
                    </div>
                  </BetArea>

                  {/* Prop bets row */}
                  <div className="flex gap-[2px] h-[38px]">
                    <BetArea
                      betType={BetType.ANY_7}
                      bets={getBets(BetType.ANY_7)}
                      onClick={handleBet}
                      className="flex-1 bg-red-900/30 rounded border border-white/10 flex items-center justify-center"
                    >
                      <span className="text-[9px] text-red-200/70 font-bold">ANY 7</span>
                    </BetArea>
                    <BetArea
                      betType={BetType.ANY_CRAPS}
                      bets={getBets(BetType.ANY_CRAPS)}
                      onClick={handleBet}
                      className="flex-1 bg-red-900/30 rounded border border-white/10 flex items-center justify-center"
                    >
                      <span className="text-[9px] text-red-200/70 font-bold">ANY CRAPS</span>
                    </BetArea>
                    <BetArea
                      betType={BetType.C_AND_E}
                      bets={getBets(BetType.C_AND_E)}
                      onClick={handleBet}
                      className="flex-1 bg-red-900/30 rounded border border-white/10 flex items-center justify-center"
                    >
                      <span className="text-[9px] text-red-200/70 font-bold">C&amp;E</span>
                    </BetArea>
                  </div>

                  {/* Hop bets */}
                  <div className="flex gap-[2px] h-[30px]">
                    <div className="flex-1 bg-black/15 rounded border border-white/8 flex items-center justify-center opacity-70">
                      <span className="text-[8px] text-yellow-100/40">HOP BETS</span>
                    </div>
                    {[
                      { label: '1-2,5-6', bt: BetType.HOP_1_2 },
                      { label: '1-3,3-5', bt: BetType.HOP_1_3 },
                      { label: '1-4,2-5', bt: BetType.HOP_1_4 },
                    ].map(({ label, bt }) => (
                      <BetArea
                        key={label}
                        betType={bt}
                        bets={getBets(bt)}
                        onClick={handleBet}
                        className="flex-1 bg-black/15 rounded border border-white/8 flex items-center justify-center"
                      >
                        <span className="text-[8px] text-yellow-100/50">{label}</span>
                      </BetArea>
                    ))}
                  </div>
                </div>

                {/* RIGHT SIDE - mirrors place bets + right rail bets */}
                <div className="flex-[3] flex flex-col gap-[2px]">
                  {/* Come area (right) */}
                  <BetArea
                    betType={BetType.COME}
                    bets={getBets(BetType.COME)}
                    onClick={handleBet}
                    className="h-[56px] bg-black/15 rounded border border-white/10 flex items-center justify-center"
                  >
                    <span className="text-sm text-yellow-100/70 font-bold tracking-widest">COME</span>
                  </BetArea>

                  {/* Pass Line Odds area */}
                  <BetArea
                    betType={BetType.PASS_ODDS}
                    bets={getBets(BetType.PASS_ODDS)}
                    onClick={handleBet}
                    className="h-[36px] bg-black/15 rounded border border-white/10 flex items-center justify-center"
                  >
                    <span className="text-[10px] text-yellow-100/50 font-bold tracking-wider">ODDS</span>
                  </BetArea>

                  {/* Place bets (right side) */}
                  <div className="flex-1 flex gap-[2px]">
                    {([10, 9, 8, 6, 5, 4] as const).map((num) => {
                      const bt = BetType[`PLACE_${num}` as keyof typeof BetType] as BetType;
                      return (
                        <BetArea
                          key={num}
                          betType={bt}
                          bets={getBets(bt)}
                          onClick={handleBet}
                          className="flex-1 bg-black/15 rounded border border-white/10 flex items-center justify-center"
                        >
                          <span className="text-lg font-bold text-white/60">{num}</span>
                        </BetArea>
                      );
                    })}
                  </div>

                  {/* Big 6 / Big 8 */}
                  <div className="flex gap-[2px] h-[42px]">
                    <BetArea
                      betType={BetType.PLACE_6}
                      bets={getBets(BetType.PLACE_6)}
                      onClick={handleBet}
                      className="flex-1 bg-black/15 rounded border border-white/10 flex items-center justify-center"
                    >
                      <div className="text-center">
                        <div className="text-[11px] text-blue-200/60 font-bold">BIG 6</div>
                      </div>
                    </BetArea>
                    <BetArea
                      betType={BetType.PLACE_8}
                      bets={getBets(BetType.PLACE_8)}
                      onClick={handleBet}
                      className="flex-1 bg-black/15 rounded border border-white/10 flex items-center justify-center"
                    >
                      <div className="text-center">
                        <div className="text-[11px] text-blue-200/60 font-bold">BIG 8</div>
                      </div>
                    </BetArea>
                  </div>
                </div>
              </div>

              {/* BOTTOM RAIL - Pass Line */}
              <div className="h-[72px] flex items-stretch gap-[2px] p-[4px]">
                {/* Pass Line - wide strip */}
                <BetArea
                  betType={BetType.PASS_LINE}
                  bets={getBets(BetType.PASS_LINE)}
                  onClick={handleBet}
                  className="flex-[5] bg-green-600/20 rounded border border-yellow-500/20 flex items-center justify-center"
                >
                  <span className="text-base text-yellow-100/70 font-bold tracking-[0.3em]">PASS LINE</span>
                </BetArea>

                {/* Point marker area */}
                <div
                  className="flex-1 bg-black/20 rounded border border-white/10 flex items-center justify-center"
                  style={{
                    boxShadow: point ? 'inset 0 0 12px rgba(255,215,0,0.3)' : 'none',
                  }}
                >
                  <div className="text-center">
                    <div className="text-[8px] text-yellow-100/40">POINT</div>
                    {point && (
                      <div className="text-lg font-bold text-yellow-300 animate-pulse">{point}</div>
                    )}
                    {!point && phase === 'come-out' && (
                      <div className="text-[9px] text-yellow-100/30">OFF</div>
                    )}
                  </div>
                </div>

                {/* Don't Pass right side bottom */}
                <BetArea
                  betType={BetType.DONT_PASS}
                  bets={getBets(BetType.DONT_PASS)}
                  onClick={handleBet}
                  className="flex-[2] bg-black/20 rounded border border-white/10 flex items-center justify-center"
                >
                  <div className="text-center">
                    <div className="text-[10px] text-yellow-200/70 font-bold">DON&apos;T PASS</div>
                    <div className="text-[8px] text-yellow-100/40">Bar 12</div>
                  </div>
                </BetArea>
              </div>
            </div>

            {/* Table border/edge highlight */}
            <div
              className="absolute inset-0 rounded-lg pointer-events-none"
              style={{
                boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.08)',
              }}
            />
          </div>
        </div>

        {/* Padded rail top highlight */}
        <div
          className="absolute top-0 left-0 right-0 h-[14px] rounded-t-xl pointer-events-none"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, transparent 100%)',
          }}
        />
        {/* Padded rail bottom highlight */}
        <div
          className="absolute bottom-0 left-0 right-0 h-[14px] rounded-b-xl pointer-events-none"
          style={{
            background: 'linear-gradient(0deg, rgba(0,0,0,0.2) 0%, transparent 100%)',
          }}
        />

        {/* Chip stacks on the rail (decorative) */}
        <div className="absolute top-[3px] right-[20px] flex gap-1">
          {[1, 5, 25].map((val) => (
            <div
              key={val}
              className="rounded-full"
              style={{
                width: 18,
                height: 18,
                background: val === 1 ? 'radial-gradient(circle at 30% 30%, #fff, #ddd)' : val === 5 ? 'radial-gradient(circle at 30% 30%, #e33, #a00)' : 'radial-gradient(circle at 30% 30%, #0a0, #060)',
                boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
