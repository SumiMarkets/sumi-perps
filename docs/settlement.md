# Settlement Mechanics

## Overview

Settlement in Sumi Perps is deterministic and slot-bounded. Every `MarginWindow` is settled by the `seal_window` instruction at or after the slab's `end_slot`. The outcome of every position is committed to a `SettlementTrace` account whose `lifecycle_hash` provides a cryptographic audit trail.

## PnL Calculation

PnL is computed from the difference between `entry_mark` and `final_mark`, scaled by position size:

```
Long PnL  = (final_mark - entry_mark) × size / 1_000_000
Short PnL = (entry_mark - final_mark) × size / 1_000_000
```

Both marks are `i64` values representing price × 10⁶. A positive PnL means the position is in profit; negative PnL means a loss.

## Funding Adjustment

The effective exit price is adjusted by the funding delta accumulated between window open and seal:

```
funding_delta = (cumulative_funding_now - funding_index_at_open) × size / 1_000_000_000
```

Longs pay a positive `funding_delta`; shorts receive it. The delta is subtracted from the long's PnL and added to the short's PnL.

## Lifecycle Hash

The `SettlementTrace.lifecycle_hash` is a 32-byte SHA-256 digest committing to:

| Input | Type |
|-------|------|
| `risk_slab` key | 32 bytes (Pubkey) |
| `final_mark` | 8 bytes (i64 LE) |
| `sealed_slot` | 8 bytes (u64 LE) |
| `windows_sealed` | 4 bytes (u32 LE) |

```rust
let hash = hashv(&[
    risk_slab_key.as_ref(),
    &final_mark.to_le_bytes(),
    &sealed_slot.to_le_bytes(),
    &windows_sealed.to_le_bytes(),
]);
```

The hash provides a tamper-evident record that settlement state was written at a specific slot with a specific mark. Any third party can recompute and verify it from the `SettlementTrace` account fields.

## Settlement Cursor

`RiskSlab.settlement_cursor` is a monotonically increasing counter incremented by every `seal_window` call. It provides an at-a-glance count of how many positions have been settled within the slab.

## Finality

A `MarginWindow` with `sealed = true` is final. Its corresponding `SettlementTrace` is immutable. The lifecycle hash is included in the `windows_sealed` running total, making every subsequent settlement hash a function of all prior settlements in the slab.

## Light-Compression Compatibility

`SettlementTrace` accounts are designed with compressed indexing in mind. The account structure uses fixed-size fields (`[u8; 32]`, `u64`, `u32`) with no variable-length data, allowing compression into a Merkle tree via Light Protocol without schema changes.
