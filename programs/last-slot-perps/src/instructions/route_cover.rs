use anchor_lang::prelude::*;

use crate::state::{InsuranceBalance, MarketStatus, RiskSlab};

#[derive(Accounts)]
pub struct RouteCoverAccountConstraints<'info> {
    #[account(
        seeds = [b"risk_slab", risk_slab.market_id.as_ref()],
        bump = risk_slab.bump,
        constraint = risk_slab.status == MarketStatus::Active @ RouteCoverError::MarketSealed,
    )]
    pub risk_slab: Account<'info, RiskSlab>,

    #[account(
        mut,
        seeds = [b"insurance_balance", risk_slab.key().as_ref()],
        bump = insurance_balance.bump
    )]
    pub insurance_balance: Account<'info, InsuranceBalance>,

    pub keeper: Signer<'info>,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct RouteCoverParams {
    pub fee_amount: u64,
    pub residue_amount: u64,
}

pub fn handle_route_cover(
    context: Context<RouteCoverAccountConstraints>,
    params: RouteCoverParams,
) -> Result<()> {
    let insurance_balance = &mut context.accounts.insurance_balance;

    insurance_balance.fee_balance = insurance_balance
        .fee_balance
        .checked_add(params.fee_amount)
        .ok_or(RouteCoverError::BalanceOverflow)?;

    insurance_balance.residue_balance = insurance_balance
        .residue_balance
        .checked_add(params.residue_amount)
        .ok_or(RouteCoverError::BalanceOverflow)?;

    insurance_balance.cover_routed = insurance_balance
        .cover_routed
        .checked_add(params.fee_amount)
        .ok_or(RouteCoverError::BalanceOverflow)?
        .checked_add(params.residue_amount)
        .ok_or(RouteCoverError::BalanceOverflow)?;

    Ok(())
}

#[error_code]
pub enum RouteCoverError {
    #[msg("Market has already been sealed")]
    MarketSealed,
    #[msg("Insurance balance overflow")]
    BalanceOverflow,
}
