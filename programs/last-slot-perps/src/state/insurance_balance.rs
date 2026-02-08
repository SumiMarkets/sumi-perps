use anchor_lang::prelude::*;

#[derive(InitSpace)]
#[account]
pub struct InsuranceBalance {
    pub fee_balance: u64,
    pub residue_balance: u64,
    pub cover_routed: u64,
    pub bump: u8,
}
