use anchor_lang::prelude::*;

#[derive(AnchorSerialize, AnchorDeserialize, Clone, PartialEq, Eq)]
pub enum MarketStatus {
    Active,
    Sealed,
}

impl Space for MarketStatus {
    const INIT_SPACE: usize = 1;
}

#[derive(InitSpace)]
#[account]
pub struct RiskSlab {
    pub authority: Pubkey,
    pub market_id: [u8; 32],
    pub base_mint: Pubkey,
    pub collateral_mint: Pubkey,
    pub oracle_adapter: Pubkey,
    pub start_slot: u64,
    pub end_slot: u64,
    pub status: MarketStatus,
    pub settlement_cursor: u32,
    pub bump: u8,
}
