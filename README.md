# Sumi Perps

**Fixed-window perps protocol on Solana**

[![CI](https://github.com/SumiMarkets/sumi-perps/actions/workflows/ci.yml/badge.svg)](https://github.com/SumiMarkets/sumi-perps/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/SumiMarkets/sumi-perps?include_prereleases&label=release)](https://github.com/SumiMarkets/sumi-perps/releases)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
![Solana](https://img.shields.io/badge/Solana-mainnet-14F195)
![Anchor](https://img.shields.io/badge/Anchor-program-512DA8)
![TypeScript](https://img.shields.io/badge/TypeScript-SDK%20%2B%20CLI-3178C6)
![Proof](https://img.shields.io/badge/proof-anchor%20published-111827)

Sumi Perps is the base fixed-window perps layer for bounded Solana markets. Markets define their close boundary up front, run through an explicit slot window, then seal at the last slot.

This repository contains the base fixed-window perps engine, SDK, CLI, tests, and proof surfaces for builders.

## What builders can inspect

| Feature | Status | Evidence |
| --- | --- | --- |
| Fixed-window markets | Stable | [`programs/last-slot-perps`](programs/last-slot-perps) + [`tests/program/lifecycle.ts`](tests/program/lifecycle.ts) |
| Last-slot sealing | Stable | [`docs/settlement.md`](docs/settlement.md) + [`tests/program/settlement.ts`](tests/program/settlement.ts) |
| Funding tape | Stable | [`programs/last-slot-perps/src/state/funding_tape.rs`](programs/last-slot-perps/src/state/funding_tape.rs) + [`tests/program/funding.ts`](tests/program/funding.ts) |
| Insurance balance | Stable | [`docs/insurance.md`](docs/insurance.md) + [`programs/last-slot-perps/src/state/insurance_balance.rs`](programs/last-slot-perps/src/state/insurance_balance.rs) |
| TypeScript SDK | Available | [`sdk/src`](sdk/src) |
| Operator/developer CLI | Beta | [`cli/src/main.ts`](cli/src/main.ts) |
| Mainnet proof anchor | Published | [`docs/proof/mainnet-proof-anchor.json`](docs/proof/mainnet-proof-anchor.json) |
| Base perps layer infra | Next expansion | Developer-facing surfaces for teams building bounded perps markets |

## Protocol shape

```mermaid
flowchart LR
  Developer[Developer / market operator]
  SDK[TypeScript SDK / CLI]
  Window[Margin window PDA]
  Slab[Risk slab]
  Funding[Funding tape]
  Insurance[Insurance balance]
  Settlement[Settlement trace]
  Proof[Proof anchor]

  Developer --> SDK
  SDK --> Window
  Window --> Slab
  Slab --> Funding
  Funding --> Insurance
  Insurance --> Settlement
  Settlement --> Proof
```

A Sumi market revolves around a **risk slab**, a bounded **margin window**, an append-only **funding tape**, an **insurance balance**, and a sealed **settlement trace**. The proof anchor ties the public program, IDL hash, lifecycle accounts, and mainnet transaction trace together for source-level review.

## Quick start

Install and validate the public engine surfaces:

```bash
npm install
npm run build
npm run test:public
npm run proof:render-mainnet
```

Run local validator-backed program tests when a Solana validator is available:

```bash
npm run test:program
```

## SDK and CLI entry points

Build with the SDK from `sdk/src`:

```ts
import {
  LAST_SLOT_PERPS_PROGRAM_ADDRESS,
  buildOpenWindowInstruction,
  buildSealWindowInstruction,
} from "@sumi-perps/sdk";
```

Use the CLI package for operator and developer flows:

```bash
npm --workspace @sumi-perps/cli run start -- --help
```

See [`examples/`](examples) for slab initialization, window opening, and last-slot sealing flows.

## Public product tree

```text
programs/last-slot-perps/   Anchor program
idl/                        Anchor IDL
sdk/                        TypeScript SDK
cli/                        operator/developer CLI
examples/                   integration examples
tests/program/              deterministic lifecycle/funding/settlement tests
docs/proof/                 mainnet proof anchor + schema
scripts/proof/              proof renderer
.github/workflows/          CI/release checks
```

## Verifiable surfaces

| Surface | Value |
| --- | --- |
| Program ID | [`GQ6AnPc2m1FYc74QnxXFjGazCsmMjeTDLMhj5UWZc9SY`](https://solscan.io/account/GQ6AnPc2m1FYc74QnxXFjGazCsmMjeTDLMhj5UWZc9SY) |
| IDL | [`idl/last_slot_perps.json`](idl/last_slot_perps.json) |
| Proof anchor | [`docs/proof/mainnet-proof-anchor.json`](docs/proof/mainnet-proof-anchor.json) |
| Proof schema | [`docs/proof/mainnet-proof-anchor.schema.json`](docs/proof/mainnet-proof-anchor.schema.json) |
| Proof renderer | [`scripts/proof/render-mainnet-proof.mjs`](scripts/proof/render-mainnet-proof.mjs) |
| Public validation | `npm run build` + `npm run test:public` + `npm run proof:render-mainnet` |
| Releases | [`v0.1.0-prep` through `v0.4.0-rc.1`](https://github.com/SumiMarkets/sumi-perps/releases) |

## Documentation

- [Architecture](docs/architecture.md)
- [Instructions](docs/instructions.md)
- [Integration](docs/integration.md)
- [Settlement](docs/settlement.md)
- [Insurance](docs/insurance.md)
- [Proof walkthrough](docs/proof/README.md)
- [Operations readiness](docs/readiness/OPERATIONS.md)
- [Module review](docs/review/MODULE_REVIEW.md)
- [Security review](docs/review/SECURITY_REVIEW.md)
- [Release process](docs/RELEASE_PROCESS.md)

## Program links

- Solscan program: [`GQ6AnPc2m1FYc74QnxXFjGazCsmMjeTDLMhj5UWZc9SY`](https://solscan.io/account/GQ6AnPc2m1FYc74QnxXFjGazCsmMjeTDLMhj5UWZc9SY)
- Proof docs: [`docs/proof/README.md`](docs/proof/README.md)
- Module review: [`docs/review/MODULE_REVIEW.md`](docs/review/MODULE_REVIEW.md)
- Security policy: [`SECURITY.md`](SECURITY.md)

## Next expansion

Sumi is building the base fixed-window perps layer that other developers can build markets on. The next repo-facing expansion is developer-facing infra: market creation interfaces, SDK/CLI guardrails, and integration docs for teams building bounded perps markets.

## Security

Please read [SECURITY.md](SECURITY.md). Do not include private keys, custody material, wallet seed phrases, or deployment secrets in issues or examples.

## License

MIT. See [LICENSE](LICENSE).

<!-- SUMI_PROOF_ANCHOR_START -->
## Mainnet Proof Anchor

Sumi Perps publishes a compact proof anchor: program source, Anchor IDL, and one mainnet lifecycle trace.

| Artifact | Value |
|----------|-------|
| Network | Solana mainnet |
| Program ID | [GQ6AnPc2m1FYc74QnxXFjGazCsmMjeTDLMhj5UWZc9SY](https://solscan.io/account/GQ6AnPc2m1FYc74QnxXFjGazCsmMjeTDLMhj5UWZc9SY) |
| RiskSlab | `GigkW5X5aWmavjSci1rDcPTr5gdebdFnDCsRfBv8Nfh3` |
| FundingTape | `GV9qtJV4eUDyF2K1bUYkmfxJDWgiVAGFbV6Bu6MHHUEx` |
| InsuranceBalance | `3Tee1hTUYbM9hAKf9GGmLy1w93ENRNw8nJBd7zHgGNA2` |
| MarginWindow | `3cPQYxwRumXxc6XKiV1QaPovswCXFSVtQLxNAuNpqHL1` |
| SettlementTrace | `EFmqG734MyduYfHWNg9ettYzHnK2XqAzUNd2MTyUZn5u` |
| Lifecycle hash | `ac9c3a3de04860f4c45d161e41f0daaeedbab8846aa5b164b86eea5371e290a3` |
| Repo commit | `3ec1f30` |
| IDL hash | `6d084a6d7b4811f5ea608dd369ba51a69f89f44e8a3d3c869b83455c45c787c4` |

Lifecycle transactions:

1. [init_slab](https://solscan.io/tx/28oF4vEog5bASJcv95TrhLGXecQCLSQp4T7GfPhvU1DThL7jPkSfpVdqrjwW54bb6pJY2aaoqPi6TEBqUjTbCnew)
2. [open_window](https://solscan.io/tx/2DkQGP3sciiMH45vt8HhTiZpi8tBcitA2iNLNiht3ERfLEtmeranqZC8SaccBBq1hn3R6q6AMvAfNZKZV9KzGvsP)
3. [mark_funding](https://solscan.io/tx/4LpVoNU4BTTHtLcwDQg9LCTVrrJzoYPYiWQVLCuxarngrkfTUgMCHkaWJMsRHZrF6rh5LaoxquZCqn4WAYTvXF7n)
4. [route_cover](https://solscan.io/tx/3cowmsijMurGH31R8zQLM7cwm4P71y8enfnGJALMfq78RR5666j76ZBYfnpnNMmoFSPuQQU7XtHG2XNf7cQQmhzH)
5. [seal_window](https://solscan.io/tx/2KsunYY3RkxpBGM3haYvCuxcU83jQAhPnLwA4jwh6ehLjhhKgrBBhKCRUDBnbq8XdjTG5xk6g26f6oviSE889gfX)

<!-- SUMI_PROOF_ANCHOR_END -->
