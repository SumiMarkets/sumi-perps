use anchor_lang::prelude::*;

/// Computes the funding delta between two cumulative funding indices scaled to a position size.
/// Returns the funding payment (positive = longs pay shorts, negative = shorts pay longs).
pub fn compute_funding_delta(
    cumulative_funding_now: i128,
    funding_index_at_open: i64,
    position_size: u64,
) -> Result<i64> {
    let delta = cumulative_funding_now
        .checked_sub(funding_index_at_open as i128)
        .ok_or(ErrorCode::MathOverflow)?;

    let payment = delta
        .checked_mul(position_size as i128)
        .ok_or(ErrorCode::MathOverflow)?
        .checked_div(1_000_000_000)
        .ok_or(ErrorCode::MathOverflow)?;

    i64::try_from(payment).map_err(|_| error!(ErrorCode::MathOverflow))
}

/// Applies a new oracle mark to the cumulative funding tape.
/// Rate is expressed as a fixed-point i64 scaled by 1e9.
pub fn apply_funding_mark(
    current_cumulative: i128,
    new_mark: i64,
    slots_elapsed: u64,
    hourly_rate_bps: u64,
) -> Result<i128> {
    let hourly_rate = hourly_rate_bps as i128;
    let slots_per_hour: i128 = 9000;

    let mark_contribution = (new_mark as i128)
        .checked_mul(hourly_rate)
        .ok_or(ErrorCode::MathOverflow)?
        .checked_mul(slots_elapsed as i128)
        .ok_or(ErrorCode::MathOverflow)?
        .checked_div(slots_per_hour.checked_mul(10_000).ok_or(ErrorCode::MathOverflow)?)
        .ok_or(ErrorCode::MathOverflow)?;

    current_cumulative
        .checked_add(mark_contribution)
        .ok_or(error!(ErrorCode::MathOverflow))
}

#[error_code]
pub enum ErrorCode {
    #[msg("Arithmetic overflow in funding calculation")]
    MathOverflow,
}
