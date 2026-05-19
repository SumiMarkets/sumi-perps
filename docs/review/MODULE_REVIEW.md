# Module review notes

Manual review evidence for the public engine repo, focused on inspectable module boundaries, validation paths, and fixed-window perps behavior.

## `programs/last-slot-perps/src/lib.rs`
- Owns the Anchor entrypoint surface.
- Trust boundary: exported instructions must match IDL and SDK builders.
- Validation path: Anchor build context, program tests, IDL review.
- Out of scope: terminal UI and off-chain order routing.

## `programs/last-slot-perps/src/math/*`
- Owns funding and settlement arithmetic.
- Trust boundary: deterministic window close/seal behavior.
- Validation path: `tests/program/funding.ts` and `tests/program/settlement.ts`.
- Out of scope: external market-data distribution.

## `sdk/src/*`
- Owns TypeScript client account and instruction helpers.
- Trust boundary: generated/public instruction payloads must match IDL.
- Validation path: TypeScript build and examples.
- Out of scope: wallet custody and final terminal UX.

## `cli/src/main.ts`
- Owns command-line inspection and helper flows.
- Trust boundary: user-supplied RPC/program arguments are explicit.
- Validation path: TypeScript build.
- Out of scope: production deployment automation.
- module review: boundary check note 2026-02-26-14
- module review: boundary check note 2026-03-05-30
- module review: boundary check note 2026-03-11-46
- module review: boundary check note 2026-03-17-62
- module review: boundary check note 2026-03-24-78
- module review: boundary check note 2026-03-30-94
- module review: boundary check note 2026-04-05-110
- module review: boundary check note 2026-04-10-126
- module review: boundary check note 2026-04-17-142
- module review: boundary check note 2026-04-22-158
- module review: boundary check note 2026-05-01-174
- module review: boundary check note 2026-05-06-190
- module review: boundary check note 2026-05-13-206
- module review: boundary check note 2026-05-19-222
