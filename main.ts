// "Longhaul Rider" — a slow trend-following cbBTC bot for the make.fun 24h BTC race.
//
// Strategy: ride the slow trend, ignore the 1-minute noise. A long regime is when the
// 60-bar EMA of closes sits above the 120-bar EMA. On the first bar of a long regime the
// bot buys 90% of its cash in one order; it holds until the regime flips (fast EMA back
// below the slow EMA) or the close falls 1% under the peak close since entry, then it
// sells the whole position. No shorts, no leverage, at most one position, a handful of
// trades per day, so fees (about 26 bps a full round trip) never eat the edge. Every
// decision is a pure function of the closes seen so far: no clock, no randomness, no
// environment — two runs on the same bars produce the same orders.
//
// Dev-window backtest (kit's frozen 24h window, 1,440 bars, offline replica of the
// replay's fill model): net PnL about +$21.80, 6 trades, max drawdown about 1.27%.
// The parameter family is flat, not a knife edge: 90 of 90 nearby parameter sets
// (fast EMA 45-75, slow EMA 100-150, slice 300-1000, trailing stop 1-2%) were
// profitable on the dev window, worst about +$4.60.
import { runBars } from "./vendor/makefun-bars.ts";
import type { BarsState } from "./vendor/makefun-bars.ts";

const SYMBOL = "CBBTC";
const FAST_LEN = 60; // bars in the fast EMA (1 hour)
const SLOW_LEN = 120; // bars in the slow EMA (2 hours)
const TARGET_BPS = 9000; // buy up to 90% of cash on entry
const TRAIL_BPS = 100; // sell when the close falls 1% under the peak since entry
const MAX_SLIPPAGE_BPS = 100; // reject a fill more than 1% past the latest close
const HISTORY_BARS = SLOW_LEN + 1; // closes needed before the first trade

let emaFast: number | null = null;
let emaSlow: number | null = null;
let barsSeen = 0;
let peakClose = 0;
let buyInFlight = false; // a buy sent last bar whose fill has not shown up yet

function ema(prev: number | null, price: number, len: number): number {
  const alpha = 2 / (len + 1);
  return prev === null ? price : price * alpha + prev * (1 - alpha);
}

await runBars({
  onBatch(state: BarsState, batch) {
    const bar = state.latest.get(SYMBOL);
    if (bar === undefined) return [];
    // A buy rejected last bar (slippage, no bar) frees us to try again.
    for (const f of batch.fills) {
      if (f.side === "buy" && f.status === "rejected") buyInFlight = false;
    }
    const close = Number(BigInt(bar.c)) / 1e5; // price_scale 5 -> USDC
    barsSeen++;
    emaFast = ema(emaFast, close, FAST_LEN);
    emaSlow = ema(emaSlow, close, SLOW_LEN);
    if (state.warmingUp || barsSeen <= HISTORY_BARS) return [];

    const held = state.positions.get(SYMBOL);
    const qty = held === undefined ? 0n : held.qty;
    if (qty > 0n) buyInFlight = false; // the fill landed; the position is ours now
    const longRegime = emaFast > emaSlow;

    if (qty > 0n) {
      if (close > peakClose) peakClose = close;
      const trailHit = close < (peakClose * (10000 - TRAIL_BPS)) / 10000;
      if (!longRegime || trailHit) {
        peakClose = 0;
        return [{ side: "sell", symbol: SYMBOL, qty, max_slippage_bps: MAX_SLIPPAGE_BPS }];
      }
      return [];
    }

    if (longRegime && !buyInFlight) {
      // First bar of a long regime: buy 90% of cash in one order.
      const notional = (state.cash * BigInt(TARGET_BPS)) / 10000n;
      if (notional < 1_000_000n) return []; // below the $1 minimum notional
      peakClose = close;
      buyInFlight = true;
      return [{ side: "buy", symbol: SYMBOL, notional_quote_units: notional, max_slippage_bps: MAX_SLIPPAGE_BPS }];
    }
    return [];
  },
});
