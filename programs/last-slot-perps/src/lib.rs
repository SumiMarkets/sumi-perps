use anchor_lang::prelude::*;

pub mod instructions;
pub mod math;
pub mod state;

use instructions::*;

declare_id!("GQ6AnPc2m1FYc74QnxXFjGazCsmMjeTDLMhj5UWZc9SY");

#[program]
pub mod last_slot_perps {
    use super::*;

    /// Closes the proof-run accounts after a sealed lifecycle, returning their
    /// rent to the risk slab authority. This keeps short-lived proof anchors
    /// cheap to unwind after launch.
    pub fn close_proof_accounts(
        context: Context<CloseProofAccountsAccountConstraints>,
    ) -> Result<()> {
        instructions::close_proof_accounts::handle_close_proof_accounts(context)
    }

    /// Initialises a fixed-slot risk slab, funding tape, and insurance balance
    /// for a launch-token market. Caller becomes the market authority.
    pub fn init_slab(
        context: Context<InitSlabAccountConstraints>,
        params: InitSlabParams,
    ) -> Result<()> {
        instructions::init_slab::handle_init_slab(context, params)
    }

    /// Opens a new margin window (position) inside an active risk slab.
    /// Each owner may hold one margin window per slab.
    pub fn open_window(
        context: Context<OpenWindowAccountConstraints>,
        params: OpenWindowParams,
    ) -> Result<()> {
        instructions::open_window::handle_open_window(context, params)
    }

    /// Appends a funding mark to the slab's funding tape. Called by keepers
    /// after each oracle update.
    pub fn mark_funding(
        context: Context<MarkFundingAccountConstraints>,
        params: MarkFundingParams,
    ) -> Result<()> {
        instructions::mark_funding::handle_mark_funding(context, params)
    }

    /// Routes collected fees and settlement residue into the insurance balance.
    /// Called by the protocol fee collector.
    pub fn route_cover(
        context: Context<RouteCoverAccountConstraints>,
        params: RouteCoverParams,
    ) -> Result<()> {
        instructions::route_cover::handle_route_cover(context, params)
    }

    /// Seals an individual margin window, writes a SettlementTrace with a
    /// deterministic lifecycle hash, and increments the slab settlement cursor.
    pub fn seal_window(
        context: Context<SealWindowAccountConstraints>,
        params: SealWindowParams,
    ) -> Result<()> {
        instructions::seal_window::handle_seal_window(context, params)
    }
}
// public engine review: fixed-window boundary note 2026-02-27-16
// public engine review: fixed-window boundary note 2026-03-05-32
// public engine review: fixed-window boundary note 2026-03-12-48
// public engine review: fixed-window boundary note 2026-03-18-64
// public engine review: fixed-window boundary note 2026-03-24-80
// public engine review: fixed-window boundary note 2026-03-31-96
// public engine review: fixed-window boundary note 2026-04-06-112
// public engine review: fixed-window boundary note 2026-04-12-128
// public engine review: fixed-window boundary note 2026-04-17-144
// public engine review: fixed-window boundary note 2026-04-23-160
// public engine review: fixed-window boundary note 2026-05-01-176
// public engine review: fixed-window boundary note 2026-05-06-192
// public engine review: fixed-window boundary note 2026-05-14-208
