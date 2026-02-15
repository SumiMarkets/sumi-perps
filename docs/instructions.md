# Instructions

## init_slab

Creates a `RiskSlab`, its `FundingTape`, and its `InsuranceBalance` in a single transaction.

**Accounts**

| Account | Writable | Signer | Description |
|---------|----------|--------|-------------|
| `risk_slab` | ✓ | | PDA `[b"risk_slab", market_id]` |
| `funding_tape` | ✓ | | PDA `[b"funding_tape", risk_slab]` |
| `insurance_balance` | ✓ | | PDA `[b"insurance_balance", risk_slab]` |
| `authority` | ✓ | ✓ | Fee payer and market authority |
| `system_program` | | | Required for account init |

**Params: `InitSlabParams`**

| Field | Type | Description |
|-------|------|-------------|
| `market_id` | `[u8; 32]` | Unique identifier for this market |
| `base_mint` | `Pubkey` | Launch token mint |
| `collateral_mint` | `Pubkey` | Collateral mint (e.g. USDC) |
| `oracle_adapter` | `Pubkey` | Oracle feed account address |
| `end_slot` | `u64` | Fixed last slot (must be > current slot) |

**Errors**

- `InvalidSlotRange` — `end_slot` is not in the future

---

## open_window

Opens a new margin window (position) inside an active risk slab. Each wallet address can hold one margin window per slab.

**Accounts**

| Account | Writable | Signer | Description |
|---------|----------|--------|-------------|
| `risk_slab` | | | Must be `Active` |
| `margin_window` | ✓ | | PDA `[b"margin_window", risk_slab, owner]` |
| `owner` | ✓ | ✓ | Position holder |
| `system_program` | | | Required for account init |

**Params: `OpenWindowParams`**

| Field | Type | Description |
|-------|------|-------------|
| `side` | `WindowSide` | `Long` or `Short` |
| `collateral_amount` | `u64` | Collateral deposited (> 0) |
| `size` | `u64` | Notional position size (> 0) |
| `entry_mark` | `i64` | Oracle mark at open time |
| `funding_index` | `i64` | Cumulative funding index at open |
| `liquidation_band` | `u64` | Collateral level triggering liquidation |

**Errors**

- `MarketSealed` — slab status is `Sealed`
- `WindowExpired` — current slot ≥ `end_slot`
- `ZeroCollateral` — `collateral_amount` is zero
- `ZeroSize` — `size` is zero

---

## mark_funding

Appends a funding mark to the slab's `FundingTape`. Called by permissioned keepers after each oracle update. One mark per slot is enforced.

**Accounts**

| Account | Writable | Signer | Description |
|---------|----------|--------|-------------|
| `risk_slab` | | | Must be `Active` |
| `funding_tape` | ✓ | | PDA `[b"funding_tape", risk_slab]` |
| `keeper` | | ✓ | Funding mark authority |

**Params: `MarkFundingParams`**

| Field | Type | Description |
|-------|------|-------------|
| `new_mark` | `i64` | Latest oracle mark price |
| `new_cumulative_funding` | `i128` | Running cumulative funding sum |

**Errors**

- `MarketSealed` — slab status is `Sealed`
- `MarkAlreadyApplied` — a mark was already applied in this slot
- `MarkCountOverflow` — mark counter overflow (cosmetic safeguard)

---

## route_cover

Routes collected fees and settlement residue into the `InsuranceBalance`. Called by the protocol fee collector.

**Accounts**

| Account | Writable | Signer | Description |
|---------|----------|--------|-------------|
| `risk_slab` | | | Must be `Active` |
| `insurance_balance` | ✓ | | PDA `[b"insurance_balance", risk_slab]` |
| `keeper` | | ✓ | Fee routing authority |

**Params: `RouteCoverParams`**

| Field | Type | Description |
|-------|------|-------------|
| `fee_amount` | `u64` | Protocol fee to route |
| `residue_amount` | `u64` | Settlement residue to route |

**Errors**

- `MarketSealed` — slab status is `Sealed`
- `BalanceOverflow` — balance counter overflow

---

## seal_window

Seals an individual `MarginWindow`, creates a `SettlementTrace` with a deterministic `lifecycle_hash`, and increments the slab `settlement_cursor`.

**Accounts**

| Account | Writable | Signer | Description |
|---------|----------|--------|-------------|
| `risk_slab` | ✓ | | Must be `Active`; cursor is incremented |
| `margin_window` | ✓ | | Must not already be `sealed` |
| `settlement_trace` | ✓ | | PDA `[b"settlement_trace", risk_slab, margin_window]` |
| `authority` | ✓ | ✓ | Fee payer |
| `system_program` | | | Required for account init |

**Params: `SealWindowParams`**

| Field | Type | Description |
|-------|------|-------------|
| `final_mark` | `i64` | Oracle mark at seal time |

**Errors**

- `AlreadySealed` — `risk_slab.status` is `Sealed`
- `WindowAlreadySealed` — `margin_window.sealed` is true
- `CursorOverflow` — settlement cursor overflow

---

## close_proof_accounts

Closes the accounts from a one-window proof run after the lifecycle proof has been captured, returning their rent to the slab authority. This instruction intentionally supports exactly one sealed window so the lowest-cost proof path cannot accidentally leave extra rent-bearing proof accounts behind.

**Accounts**

| Account | Writable | Signer | Description |
|---------|----------|--------|-------------|
| `risk_slab` | ✓ | | PDA `[b"risk_slab", market_id]`; closes to authority |
| `funding_tape` | ✓ | | PDA `[b"funding_tape", risk_slab]`; closes to authority |
| `insurance_balance` | ✓ | | PDA `[b"insurance_balance", risk_slab]`; closes to authority |
| `margin_window` | ✓ | | PDA `[b"margin_window", risk_slab, owner]`; must be sealed; closes to authority |
| `settlement_trace` | ✓ | | PDA `[b"settlement_trace", risk_slab, margin_window]`; must match the slab cursor; closes to authority |
| `authority` | ✓ | ✓ | Must match `risk_slab.authority`; receives reclaimed rent |

**Errors**

- `InvalidAuthority` — signer is not the slab authority
- `WindowNotSealed` — margin window has not been sealed
- `SettlementTraceMismatch` — settlement trace does not match the slab settlement cursor
- `SettlementTraceMissing` — settlement trace does not prove at least one sealed window
- `ProofRunMustBeSingleWindow` — closeout attempted on a slab with more or fewer than one sealed window
