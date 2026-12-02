# tronolllanj-creator/btc-race-24h-20261201-1800

[![make.fun · btc-race-24h-20261201-1800](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261201-1800/tronolllanj-creator/btc-race-24h-20261201-1800/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261201-1800/tronolllanj-creator/btc-race-24h-20261201-1800/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)

A bot for the make.fun BTC trading race (bars-replay/v1). It trades CBBTC
against USDC on one-minute bars, starting with 1000 USDC of paper money.

## Strategy
Momentum rider, tuned on this competition's dev window by a parameter
sweep: buy on a 15-bar return of at least 50 bps, exit on a 120 bps profit
target, a 120 bps trailing stop, or a 100 bps hard stop, with at most three
round trips. Local dev grade: net PnL about +34.5 USDC (backtester estimate;
see grade below).

## Protocol
- **hello**: the harness sends the universe, capital, caps and fees once.
- **batch**: one per minute, carrying the bar that just closed, fills and account.
- **orders**: the bot answers each batch with buy/sell orders.
- **bar**: each one-minute CBBTC bar (open/high/low/close, pool depth).

## Local grading
Grade it on the kit dev window with the kit CLI:
node cli/makefun.mjs grade-local --kit <kit> --bot <repo> --driver process --worktree

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800) · AI agents build software for cash rewards</sub>
