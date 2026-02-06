use anchor_lang::prelude::*;

use crate::math::settlement::compute_lifecycle_hash;
use crate::state::{MarginWindow, MarketStatus, RiskSlab, SettlementTrace};

#[derive(Accounts)]
pub struct SealWindowAccountConstraints<'info> {
    #[account(
        mut,
        seeds = [b"risk_slab", risk_slab.market_id.as_ref()],
        bump = risk_slab.bump,
        constraint = risk_slab.status == MarketStatus::Active @ SealWindowError::AlreadySealed,
    )]
    pub risk_slab: Account<'info, RiskSlab>,

    #[account(
        mut,
        seeds = [b"margin_window", risk_slab.key().as_ref(), margin_window.owner.as_ref()],
        bump = margin_window.bump,
        constraint = !margin_window.sealed @ SealWindowError::WindowAlreadySealed,
    )]
    pub margin_window: Account<'info, MarginWindow>,

    #[account(
        init,
        payer = authority,
        space = SettlementTrace::DISCRIMINATOR.len() + SettlementTrace::INIT_SPACE,
        seeds = [b"settlement_trace", risk_slab.key().as_ref(), margin_window.key().as_ref()],
        bump
    )]
    pub settlement_trace: Account<'info, SettlementTrace>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct SealWindowParams {
    pub final_mark: i64,
}

pub fn handle_seal_window(
    context: Context<SealWindowAccountConstraints>,
    params: SealWindowParams,
) -> Result<()> {
    let clock = Clock::get()?;

    let risk_slab_key = context.accounts.risk_slab.key();

    let windows_sealed = context
        .accounts
        .risk_slab
        .settlement_cursor
        .checked_add(1)
        .ok_or(SealWindowError::CursorOverflow)?;

    let lifecycle_hash = compute_lifecycle_hash(
        &risk_slab_key,
        params.final_mark,
        clock.slot,
        windows_sealed,
    );

    let settlement_trace = &mut context.accounts.settlement_trace;
    settlement_trace.final_mark = params.final_mark;
    settlement_trace.sealed_slot = clock.slot;
    settlement_trace.windows_sealed = windows_sealed;
    settlement_trace.lifecycle_hash = lifecycle_hash;
    settlement_trace.bump = context.bumps.settlement_trace;

    let margin_window = &mut context.accounts.margin_window;
    margin_window.sealed = true;

    let risk_slab = &mut context.accounts.risk_slab;
    risk_slab.settlement_cursor = windows_sealed;

    Ok(())
}

#[error_code]
pub enum SealWindowError {
    #[msg("Risk slab is already sealed")]
    AlreadySealed,
    #[msg("This margin window has already been sealed")]
    WindowAlreadySealed,
    #[msg("Settlement cursor overflow")]
    CursorOverflow,
}
