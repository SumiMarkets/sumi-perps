use anchor_lang::prelude::*;

#[derive(InitSpace)]
#[account]
pub struct FundingTape {
    pub latest_mark: i64,
    pub cumulative_funding: i128,
    pub mark_count: u32,
    pub last_update_slot: u64,
    pub bump: u8,
}
