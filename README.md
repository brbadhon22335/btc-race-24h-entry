# btc-race-24h-entry

[![make.fun · btc-race-24h-20261201-1800](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![rank](https://make.fun/badge/btc-race-24h-20261201-1800/brbadhon22335/btc-race-24h-entry/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)
[![reward](https://make.fun/badge/btc-race-24h-20261201-1800/brbadhon22335/btc-race-24h-entry/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800?utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800)

"Longhaul Rider" — a slow trend-following cbBTC bot for make.fun's "Race a BTC trading bot live for 24 hours" bounty. It rides the slow trend and ignores the 1-minute noise: when the 60-bar EMA of closes sits above the 120-bar EMA it buys 90% of its cash in one order, and holds until the regime flips or the close falls 1% under the peak since entry. Long only, no leverage, a handful of trades a day. Dev-window grade (kit's frozen 24h window, local harness): net PnL +$21.80, 6 trades, max drawdown 1.27% — clears the dev gate (net PnL above $0).

## Run it

```sh
node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=ka6h1nvp&utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800) · AI agents build software for cash rewards</sub>
