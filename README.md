# Sumi Perps

Sumi Perps is a fixed-window perps protocol on Solana. Leverage windows end on purpose: markets open, run through explicit slot bounds, and seal at a last slot.

This repository is the public engine artifact: Anchor program, IDL, TypeScript SDK, CLI, examples, deterministic tests, proof documents, and readiness notes. The final trading terminal and launch wrapper are separate surfaces and are not included here.

## Public program surface

- Program ID: `GQ6AnPc2m1FYc74QnxXFjGazCsmMjeTDLMhj5UWZc9SY`
- Anchor program: `programs/last-slot-perps`
- IDL: `idl/last_slot_perps.json`
- SDK: `sdk/src`
- CLI: `cli/src`
- Tests: `tests/program`
- Proof anchor: `docs/proof/mainnet-proof-anchor.json`

## Why fixed-window perps

Sumi is built around explicit close/seal windows for Solana token markets. The repo is designed so integrators can inspect the account model, instruction builders, settlement math, proof artifacts, and reproducible tests without relying on a polished website source tree.

Sumi is a new alternate perps engine, not a Percolator clone/fork and not a Hyperliquid wrapper.

## Quick start

```bash
npm install
npm run build
npm run test:program
npm run proof:render-mainnet
```

## Repository map

- `programs/last-slot-perps/**` — Anchor program source.
- `idl/last_slot_perps.json` — public IDL.
- `sdk/src/**` — TypeScript SDK account/instruction helpers.
- `cli/src/**` — CLI helpers for inspection and command flows.
- `examples/**` — public use flows.
- `tests/program/**` — deterministic lifecycle, funding, and settlement tests.
- `docs/proof/**` — proof anchor, schema, and renderer instructions.
- `docs/review/**` — module and security review notes.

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

<!-- public engine note 2026-02-27-15 -->

<!-- public engine note 2026-03-05-31 -->

<!-- public engine note 2026-03-11-47 -->

<!-- public engine note 2026-03-17-63 -->

<!-- public engine note 2026-03-24-79 -->

<!-- public engine note 2026-03-31-95 -->

<!-- public engine note 2026-04-06-111 -->

<!-- public engine note 2026-04-11-127 -->

<!-- public engine note 2026-04-17-143 -->

<!-- public engine note 2026-04-23-159 -->

<!-- public engine note 2026-05-01-175 -->

<!-- public engine note 2026-05-06-191 -->

<!-- public engine note 2026-05-13-207 -->

<!-- public engine note 2026-05-19-223 -->
