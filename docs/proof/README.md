# Sumi Perps Proof Anchor

This directory is the publication lane for the Sumi Perps mainnet proof anchor.

The proof package connects the public program, Anchor IDL, lifecycle accounts, and transaction trace into one repo-local review surface.

Proof contents:

1. Mainnet program anchor.
2. Anchor IDL hash.
3. Lifecycle trace: `init_slab → open_window → mark_funding → route_cover → seal_window`.
4. Risk slab, funding tape, insurance balance, margin window, and settlement trace accounts.
5. README proof block rendered from `mainnet-proof-anchor.json`.

`mainnet-proof-anchor.json` records the program anchor, lifecycle trace, source commit, and artifact hashes.

Refresh README proof surfaces after proof updates:

```bash
node scripts/proof/render-mainnet-proof.mjs
```

The renderer publishes only when every required proof field is present.
