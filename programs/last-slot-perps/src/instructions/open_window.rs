use anchor_lang::prelude::*;

use crate::state::{MarginWindow, MarketStatus, RiskSlab, WindowSide};

#[derive(Accounts)]
#[instruction(params: OpenWindowParams)]
pub struct OpenWindowAccountConstraints<'info> {
    #[account(
        seeds = [b"risk_slab", risk_slab.market_id.as_ref()],
        bump = risk_slab.bump,
        constraint = risk_slab.status == MarketStatus::Active @ OpenWindowError::MarketSealed,
    )]
    pub risk_slab: Account<'info, RiskSlab>,

    #[account(
        init,
        payer = owner,
        space = MarginWindow::DISCRIMINATOR.len() + MarginWindow::INIT_SPACE,
        seeds = [b"margin_window", risk_slab.key().as_ref(), owner.key().as_ref()],
        bump
    )]
    pub margin_window: Account<'info, MarginWindow>,

    #[account(mut)]
    pub owner: Signer<'info>,

    pub system_program: Program<'info, System>,
}

#[derive(AnchorSerialize, AnchorDeserialize, Clone)]
pub struct OpenWindowParams {
    pub side: WindowSide,
    pub collateral_amount: u64,
    pub size: u64,
    pub entry_mark: i64,
    pub funding_index: i64,
    pub liquidation_band: u64,
}

pub fn handle_open_window(
    context: Context<OpenWindowAccountConstraints>,
    params: OpenWindowParams,
) -> Result<()> {
    let clock = Clock::get()?;

    require!(
        clock.slot < context.accounts.risk_slab.end_slot,
        OpenWindowError::WindowExpired
    );
    require!(params.collateral_amount > 0, OpenWindowError::ZeroCollateral);
    require!(params.size > 0, OpenWindowError::ZeroSize);

    let margin_window = &mut context.accounts.margin_window;
    margin_window.owner = context.accounts.owner.key();
    margin_window.side = params.side;
    margin_window.collateral_amount = params.collateral_amount;
    margin_window.size = params.size;
    margin_window.entry_mark = params.entry_mark;
    margin_window.funding_index = params.funding_index;
    margin_window.liquidation_band = params.liquidation_band;
    margin_window.sealed = false;
    margin_window.bump = context.bumps.margin_window;

    Ok(())
}

#[error_code]
pub enum OpenWindowError {
    #[msg("Market has already been sealed")]
    MarketSealed,
    #[msg("Current slot is past the market end slot")]
    WindowExpired,
    #[msg("Collateral amount must be greater than zero")]
    ZeroCollateral,
    #[msg("Position size must be greater than zero")]
    ZeroSize,
}
