use anchor_lang::prelude::*;

use crate::state::{FundingTape, InsuranceBalance, MarketStatus, RiskSlab};

#[derive(Accounts)]
#[instruction(params: InitSlabParams)]
pub struct InitSlabAccountConstraints<'info> {
    #[account(
        init,
        payer = authority,
        space = RiskSlab::DISCRIMINATOR.len() + RiskSlab::INIT_SPACE,
        seeds = [b"risk_slab", params.market_id.as_ref()],
        bump
    )]
    pub risk_slab: Account<'info, RiskSlab>,

    #[account(
        init,
        payer = authority,
        space = FundingTape::DISCRIMINATOR.len() + FundingTape::INIT_SPACE,
        seeds = [b"funding_tape", risk_slab.key().as_ref()],
        bump
    )]
    pub funding_tape: Account<'info, FundingTape>,

    #[account(
        init,
        payer = authority,
        space = InsuranceBalance::DISCRIMINATOR.len() + InsuranceBalance::INIT_SPACE,
        seeds = [b"insurance_balance", risk_slab.key().as_ref()],
        bump
    )]
    pub insurance_balance: Account<'info, InsuranceBalance>,

    #[account(mut)]
    pub authority: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct InitSlabParams {
    pub market_id: [u8; 32],
    pub base_mint: Pubkey,
    pub collateral_mint: Pubkey,
    pub oracle_adapter: Pubkey,
    pub end_slot: u64,
}

pub fn handle_init_slab(
    context: Context<InitSlabAccountConstraints>,
    params: InitSlabParams,
) -> Result<()> {
    let clock = Clock::get()?;

    require!(
        params.end_slot > clock.slot,
        LastSlotPerpsError::InvalidSlotRange
    );

    let risk_slab = &mut context.accounts.risk_slab;
    risk_slab.authority = context.accounts.authority.key();
    risk_slab.market_id = params.market_id;
    risk_slab.base_mint = params.base_mint;
    risk_slab.collateral_mint = params.collateral_mint;
    risk_slab.oracle_adapter = params.oracle_adapter;
    risk_slab.start_slot = clock.slot;
    risk_slab.end_slot = params.end_slot;
    risk_slab.status = MarketStatus::Active;
    risk_slab.settlement_cursor = 0;
    risk_slab.bump = context.bumps.risk_slab;

    let funding_tape = &mut context.accounts.funding_tape;
    funding_tape.latest_mark = 0;
    funding_tape.cumulative_funding = 0;
    funding_tape.mark_count = 0;
    funding_tape.last_update_slot = clock.slot;
    funding_tape.bump = context.bumps.funding_tape;

    let insurance_balance = &mut context.accounts.insurance_balance;
    insurance_balance.fee_balance = 0;
    insurance_balance.residue_balance = 0;
    insurance_balance.cover_routed = 0;
    insurance_balance.bump = context.bumps.insurance_balance;

    Ok(())
}

#[error_code]
pub enum LastSlotPerpsError {
    #[msg("end_slot must be greater than the current slot")]
    InvalidSlotRange,
}
