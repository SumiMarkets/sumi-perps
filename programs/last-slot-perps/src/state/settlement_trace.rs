use anchor_lang::prelude::*;

#[derive(InitSpace)]
#[account]
pub struct SettlementTrace {
    pub final_mark: i64,
    pub sealed_slot: u64,
    pub windows_sealed: u32,
    pub lifecycle_hash: [u8; 32],
    pub bump: u8,
}
