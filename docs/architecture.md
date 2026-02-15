# Architecture

Sumi Perps is an on-chain fixed-window perps protocol artifact for Solana. The public engine repo is the product surface: Anchor program source, IDL, TypeScript SDK, CLI, examples, deterministic tests, proof artifacts, and operational readiness notes.

## Core flow

1. A risk slab defines market parameters and supported window policy.
2. A margin window opens with explicit slot bounds.
3. Traders and integrators use SDK/CLI helpers to inspect accounts and build instructions.
4. Funding and settlement math are deterministic and testable from repo-local fixtures.
5. A window seals at the last slot and proof artifacts document the public anchor state.

Sumi is an alternate perps engine for explicit close/seal windows. It is not a Percolator clone/fork and not a Hyperliquid wrapper.
