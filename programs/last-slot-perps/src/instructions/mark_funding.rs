use anchor_lang::prelude::*;

use crate::state::{FundingTape, MarketStatus, RiskSlab};

#[derive(Accounts)]
pub struct MarkFundingAccountConstraints<'info> {
    #[account(
        seeds = [b"risk_slab", risk_slab.market_id.as_ref()],
        bump = risk_slab.bump,
        constraint = risk_slab.status == MarketStatus::Active @ MarkFundingError::MarketSealed,
    )]
    pub risk_slab: Account<'info, RiskSlab>,

    #[account(
        mut,
        seeds = [b"funding_tape", risk_slab.key().as_ref()],
        bump = funding_tape.bump
    )]
    pub funding_tape: Account<'info, FundingTape>,

    pub keeper: Signer<'info>,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct MarkFundingParams {
    pub new_mark: i64,
    pub new_cumulative_funding: i128,
}

pub fn handle_mark_funding(
    context: Context<MarkFundingAccountConstraints>,
    params: MarkFundingParams,
) -> Result<()> {
    let clock = Clock::get()?;

    require!(
        clock.slot > context.accounts.funding_tape.last_update_slot,
        MarkFundingError::MarkAlreadyApplied
    );

    let funding_tape = &mut context.accounts.funding_tape;
    funding_tape.latest_mark = params.new_mark;
    funding_tape.cumulative_funding = params.new_cumulative_funding;
    funding_tape.mark_count = funding_tape
        .mark_count
        .checked_add(1)
        .ok_or(MarkFundingError::MarkCountOverflow)?;
    funding_tape.last_update_slot = clock.slot;

    Ok(())
}

#[error_code]
pub enum MarkFundingError {
    #[msg("Market has already been sealed")]
    MarketSealed,
    #[msg("A mark has already been applied at this slot")]
    MarkAlreadyApplied,
    #[msg("Mark count overflow")]
    MarkCountOverflow,
}
