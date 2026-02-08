use anchor_lang::prelude::*;

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum WindowSide {
    Long,
    Short,
}

impl Space for WindowSide {
    const INIT_SPACE: usize = 1;
}

#[derive(InitSpace)]
#[account]
pub struct MarginWindow {
    pub owner: Pubkey,
    pub side: WindowSide,
    pub collateral_amount: u64,
    pub size: u64,
    pub entry_mark: i64,
    pub funding_index: i64,
    pub liquidation_band: u64,
    pub sealed: bool,
    pub bump: u8,
}
