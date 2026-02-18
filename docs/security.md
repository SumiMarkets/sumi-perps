# Security Considerations

## Anchor Safety Patterns

### Account Ownership

All accounts are validated by Anchor's generated discriminator checks. `Account<'info, T>` enforces that the account's owner matches the program ID and that the discriminator prefix matches. This prevents account substitution attacks.

### PDA Authority

All protocol state lives in PDAs derived from deterministic seeds. `init_slab` stores the creator as the slab authority so a short-lived proof run can be unwound after the lifecycle is sealed. That authority is limited to reclaiming the exact proof-run accounts through `close_proof_accounts`; it does not have unconstrained write access to protocol state.

### Checked Arithmetic

All arithmetic in instruction handlers and math modules uses `checked_add`, `checked_sub`, `checked_mul`, and `checked_div`. Overflows return `ErrorCode::MathOverflow` rather than silently wrapping.

### Slot Validation

`init_slab` requires `end_slot > current_slot`. `open_window` requires `current_slot < end_slot`. `mark_funding` requires `clock.slot > funding_tape.last_update_slot`. These constraints prevent retroactive state mutation.

### Status Guards

`open_window`, `mark_funding`, and `route_cover` all enforce `risk_slab.status == MarketStatus::Active`. A sealed slab cannot receive new positions or marks, preventing state injection after settlement.

### Double-Seal Prevention

`seal_window` uses a constraint `!margin_window.sealed`, preventing a window from being sealed twice and inflating the settlement cursor.

## Keeper Trust

The current `mark_funding` and `route_cover` instructions accept any signer as `keeper`. This is by design for the initial release. Production deployments should introduce a keeper authority PDA, a multisig, or a governance-controlled signer to restrict who can update the funding tape.

## Oracle Trust

The `oracle_adapter` field is informational — the program does not perform CPI calls to oracle programs. All oracle validation occurs offchain in the keeper layer. This means oracle manipulation risk is borne by the keeper's validation logic, not the on-chain program.

## Reentrancy

Solana's execution model prevents reentrancy by design. Each instruction runs to completion before the next is processed, and the runtime prevents recursive CPI cycles within a single transaction.

## Rent

All accounts are initialised with the full rent-exempt balance computed from `DISCRIMINATOR.len() + INIT_SPACE`. Callers pay rent at account creation time.

For launch-token proof anchors, `close_proof_accounts` lets the slab authority close the single proof-run `RiskSlab`, `FundingTape`, `InsuranceBalance`, sealed `MarginWindow`, and matching `SettlementTrace` after the proof has been captured. This returns those account lamports to the authority and keeps permanent spend close to transaction/prioritization fees. The program deploy rent itself remains reclaimable separately only while the upgrade authority is retained; closing the upgradeable program is done with the Solana CLI (`solana program close <PROGRAM_ID> --bypass-warning`) and permanently retires that Program ID.

## Responsible Disclosure

See [SECURITY.md](../SECURITY.md) for the vulnerability disclosure policy.
