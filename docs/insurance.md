# Insurance Balance

## Overview

The `InsuranceBalance` account accumulates protocol fees and settlement residue from all activity within a `RiskSlab`. It acts as a first-loss buffer for edge cases where a losing position's collateral is insufficient to cover the full counterparty payoff.

## Account Fields

| Field | Type | Description |
|-------|------|-------------|
| `fee_balance` | `u64` | Accumulated protocol fees (in collateral token lamports) |
| `residue_balance` | `u64` | Accumulated settlement residue |
| `cover_routed` | `u64` | Lifetime total deposited into insurance |
| `bump` | `u8` | PDA bump seed |

`cover_routed` is monotonically increasing and equals `fee_balance + residue_balance + any withdrawn amounts`. It provides a lifetime throughput metric independent of withdrawals.

## Fee Routing

The `route_cover` instruction is called by the protocol fee collector to route two categories of value into the insurance balance:

**Protocol fees** (`fee_amount`): A percentage of trading notional, collected at position open or close. The exact fee schedule is set by governance parameters outside the on-chain program.

**Settlement residue** (`residue_amount`): The difference between a position's final collateral exposure and the exact collateral required for settlement. Residue arises from rounding in fixed-point math and from early partial liquidations.

## Access Control

`route_cover` requires a `keeper` signer. In the current implementation the program does not restrict which pubkey can act as keeper — this is intentional for the initial release to allow flexible operator configuration. Production deployments should constrain the `keeper` account using a PDA-derived authority.

## Insurance Draw

The program does not currently implement an insurance draw instruction. Coverage of socialised losses and the mechanism for drawing from `InsuranceBalance` to satisfy counterparty claims is handled offchain by the settlement operator and is a planned extension to the protocol.

## Jito Integration

The `InsuranceBalance` is Jito-aware in that its state is consistent with Jito's block-engine model: fee routing transactions can be submitted as Jito bundles to guarantee atomicity between a mark and a cover route in the same slot.
