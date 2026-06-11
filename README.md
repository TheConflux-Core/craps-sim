# Casino Craps Simulator

A fully-playable browser craps table with realistic rules, 3D table rendering, animated dice, NPC opponents, and 14 betting strategies.

Built with **Next.js 16 + React 19 + TypeScript + Tailwind v4**. Single-page client app, no backend.

## Run

```bash
npm install
npm run dev
# open http://localhost:3000
```

Other scripts: `npm run build`, `npm run start`, `npm run lint`.

## What's in the box

- **80+ bet types** — Pass / Don't Pass, Come / Don't Come, Place, Buy, Lay, all the Hardways, Horn, Field, Big 6/8, Any Seven, every proposition bet, and the bonus bets. Full payout tables in `src/lib/payouts.ts`.
- **Real craps rules** — come-out roll establishes a point, point phase resolves on hit or seven-out, contract bets are tracked correctly, hardways detect equal-die rolls, the shooter rotates on 7-out. State machine in `src/lib/engine.ts`.
- **5-player table** — you + 4 NPCs, each on a different strategy:
  - **Lady Luck** — PassLineOdds
  - **The Shark** — ThreePointMolly
  - **Dice Doctor** — IronCross
  - **Iron Mike** — AggressiveHorn
  - All start at **$5,000** bankroll.
- **14 betting strategies** defined in `src/lib/strategies.ts` — including dark-side, martingale variants, and aggressive horn-bet systems.
- **3D table with clickable bet zones** — click the table to place bets, or use the quick-bet buttons. Chip-stack animations, dice roll keyframes, glow effects on winning bets, felt texture via CSS gradients.
- **Auto-play loop** — NPCs bet automatically using their assigned strategies, the shooter rotates, and the leaderboard updates after every roll.
- **Casino theme** — dark reds / blacks / golds, Playfair Display for headings, Inter for body, neumorphic chip shadows.

## Project layout

```
src/
├── app/
│   ├── layout.tsx        # root layout, fonts, metadata
│   ├── page.tsx          # main game page (game-state orchestrator)
│   └── globals.css       # casino colors, felt texture, dice/chip anims
├── components/
│   ├── CrapsTable.tsx    # 3D-perspective table, clickable bet zones
│   ├── DiceRoller.tsx    # animated dice, owns internal animation state
│   ├── PlayerActions.tsx # quick-bet buttons, current bets list
│   ├── BetInfo.tsx       # bet type payout reference panel
│   ├── GameControls.tsx  # roll / auto-play / shooter controls
│   ├── Leaderboard.tsx   # 5-player standings
│   └── ChipSelector.tsx  # chip denomination picker
└── lib/
    ├── types.ts          # all type definitions
    ├── engine.ts         # game-state machine: placeBet, processRoll, shooter rotation
    ├── payouts.ts        # 80+ bet types, payout tables
    ├── strategies.ts     # 14 betting strategies
    └── index.ts          # barrel export
```

## Roadmap

- **Head-to-head strategy comparison** — run all 14 strategies against identical dice sequences and rank them by house-edge-adjusted bankroll trajectory. That's the next feature.
- Multi-player network play (out of scope — local-only for now).
