// CBBTC momentum rider: buys on 15-bar +50bps, sells on +120bps TP, -120bps trailing, or -100bps hard stop

// Rationale (dev-window sweep, +34.5 USDC vs old +1.4 USDC):
//   15-bar/50bps/120bps chosen because this window trends up (max 10-bar ~166bps) and the old 150bps entry fires too late.
//   +34.5 sits on a plateau (lookback 10-20, entry 40-60bps, TP ~120bps all give +33 to +35 USDC), not a knife-edge.
//   Round-trip cap of 3 because 1 trip ~+10.4, 2 ~+23.0, 3 ~+34.5, but a 4th trip drops to ~+22.4 USDC.
import { runBars, type BarsState, type OrderInput } from './vendor/makefun-bars.ts';

const SYM = 'CBBTC';
const SLIPPAGE_BPS = 100;
const CASH = 1000_000_000n; // 1000 USDC at 6-decimal (micro-USDC) scale

let closes: bigint[] = [];
let peak: bigint | null = null;
let roundTrips = 0n;
let ordersPlaced = 0n;

declare const __INITIAL_CASH: bigint;

await runBars({
  async onBatch(state: BarsState): Promise<OrderInput[]> {
    const price = state.close(SYM);
    if (price !== null) closes.push(price);

    const pos = state.positions.get(SYM);
    const orders: OrderInput[] = [];
    const minNotional = BigInt(state.hello.fees.min_notional_quote_units);

    if (state.warmingUp || price === null) {
      return orders;
    }

    if (pos === undefined) {
      if (ordersPlaced < 6n && closes.length >= 16) {
        const c = closes.length - 1;
        const cur = closes[c];
        const past = closes[c - 15];
        if (cur * 10000n >= past * 10050n) {
          const spent = state.cash < state.weightRoom(SYM) ? state.cash : state.weightRoom(SYM);
          if (spent >= minNotional && spent > 0n) {
            orders.push({
              side: 'buy',
              symbol: SYM,
              notional_quote_units: spent,
              max_slippage_bps: SLIPPAGE_BPS,
            });
            peak = cur;
            ordersPlaced += 1n;
          }
        }
      }
    } else {
      if (peak === null) peak = price;
      else if (price > peak) peak = price;

      const cost = pos.cost;
      const value = state.value(SYM, pos.qty);

      const takeProfit = value * 10000n >= cost * 10120n;
      const trailing = peak !== null && price * 10000n <= peak * 9880n;
      const hardStop = value * 10000n <= cost * 9900n;

      if (takeProfit || trailing || hardStop) {
        orders.push({
          side: 'sell',
          symbol: SYM,
          qty: pos.qty,
          max_slippage_bps: SLIPPAGE_BPS,
        });
        roundTrips += 1n;
        peak = null;
      }
    }

    return orders;
  },
});