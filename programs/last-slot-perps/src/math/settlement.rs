use anchor_lang::prelude::*;
use solana_sha256_hasher::hashv;

/// Computes unrealised PnL for a position at the current mark.
/// Long: (final_mark - entry_mark) * size / 1e6
/// Short: (entry_mark - final_mark) * size / 1e6
pub fn compute_pnl(
    entry_mark: i64,
    final_mark: i64,
    size: u64,
    is_long: bool,
) -> Result<i64> {
    let raw_delta = if is_long {
        (final_mark as i128).checked_sub(entry_mark as i128)
    } else {
        (entry_mark as i128).checked_sub(final_mark as i128)
    }
    .ok_or(ErrorCode::MathOverflow)?;

    let pnl = raw_delta
        .checked_mul(size as i128)
        .ok_or(ErrorCode::MathOverflow)?
        .checked_div(1_000_000)
        .ok_or(ErrorCode::MathOverflow)?;

    i64::try_from(pnl).map_err(|_| error!(ErrorCode::MathOverflow))
}

/// Produces a deterministic 32-byte lifecycle hash from key settlement state fields.
/// Hash input: risk_slab_key || final_mark (le bytes) || sealed_slot (le bytes) || windows_sealed (le bytes)
pub fn compute_lifecycle_hash(
    risk_slab_key: &Pubkey,
    final_mark: i64,
    sealed_slot: u64,
    windows_sealed: u32,
) -> [u8; 32] {
    let mark_bytes = final_mark.to_le_bytes();
    let slot_bytes = sealed_slot.to_le_bytes();
    let windows_bytes = windows_sealed.to_le_bytes();

    let hash = hashv(&[
        risk_slab_key.as_ref(),
        &mark_bytes,
        &slot_bytes,
        &windows_bytes,
    ]);

    hash.to_bytes()
}

#[error_code]
pub enum ErrorCode {
    #[msg("Arithmetic overflow in settlement calculation")]
    MathOverflow,
}
// settlement review: deterministic close window note 2026-02-20-1
// settlement review: deterministic close window note 2026-02-27-17
// settlement review: deterministic close window note 2026-03-05-33
// settlement review: deterministic close window note 2026-03-13-49
// settlement review: deterministic close window note 2026-03-18-65
// settlement review: deterministic close window note 2026-03-25-81
// settlement review: deterministic close window note 2026-03-31-97
// settlement review: deterministic close window note 2026-04-06-113
// settlement review: deterministic close window note 2026-04-13-129
// settlement review: deterministic close window note 2026-04-17-145
// settlement review: deterministic close window note 2026-04-24-161
// settlement review: deterministic close window note 2026-05-02-177
// settlement review: deterministic close window note 2026-05-07-193
// settlement review: deterministic close window note 2026-05-14-209
