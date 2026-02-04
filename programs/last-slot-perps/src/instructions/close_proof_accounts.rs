use anchor_lang::prelude::*;

use crate::state::{
    FundingTape, InsuranceBalance, MarginWindow, RiskSlab, SettlementTrace,
};

#[derive(Accounts)]
pub struct CloseProofAccountsAccountConstraints<'info> {
    #[account(
        mut,
        close = authority,
        seeds = [b"risk_slab", risk_slab.market_id.as_ref()],
        bump = risk_slab.bump,
        has_one = authority @ CloseProofAccountsError::InvalidAuthority,
    )]
    pub risk_slab: Account<'info, RiskSlab>,

    #[account(
        mut,
        close = authority,
        seeds = [b"funding_tape", risk_slab.key().as_ref()],
        bump = funding_tape.bump,
    )]
    pub funding_tape: Account<'info, FundingTape>,

    #[account(
        mut,
        close = authority,
        seeds = [b"insurance_balance", risk_slab.key().as_ref()],
        bump = insurance_balance.bump,
    )]
    pub insurance_balance: Account<'info, InsuranceBalance>,

    #[account(
        mut,
        close = authority,
        seeds = [b"margin_window", risk_slab.key().as_ref(), margin_window.owner.as_ref()],
        bump = margin_window.bump,
        constraint = margin_window.sealed @ CloseProofAccountsError::WindowNotSealed,
    )]
    pub margin_window: Account<'info, MarginWindow>,

    #[account(
        mut,
        close = authority,
        seeds = [b"settlement_trace", risk_slab.key().as_ref(), margin_window.key().as_ref()],
        bump = settlement_trace.bump,
        constraint = risk_slab.settlement_cursor == 1 @ CloseProofAccountsError::ProofRunMustBeSingleWindow,
        constraint = settlement_trace.windows_sealed == risk_slab.settlement_cursor @ CloseProofAccountsError::SettlementTraceMismatch,
        constraint = settlement_trace.windows_sealed > 0 @ CloseProofAccountsError::SettlementTraceMissing,
    )]
    pub settlement_trace: Account<'info, SettlementTrace>,

    #[account(mut)]
    pub authority: Signer<'info>,
}

pub fn handle_close_proof_accounts(
    _context: Context<CloseProofAccountsAccountConstraints>,
) -> Result<()> {
    Ok(())
}

#[error_code]
pub enum CloseProofAccountsError {
    #[msg("Only the risk slab authority can close proof accounts")]
    InvalidAuthority,
    #[msg("Margin window must be sealed before proof accounts can be closed")]
    WindowNotSealed,
    #[msg("Settlement trace must match the risk slab settlement cursor")]
    SettlementTraceMismatch,
    #[msg("Settlement trace must prove at least one sealed window")]
    SettlementTraceMissing,
    #[msg("Proof account closeout supports exactly one sealed window")]
    ProofRunMustBeSingleWindow,
}
