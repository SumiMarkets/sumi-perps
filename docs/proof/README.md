# Sumi Perps Proof Anchor

This directory is the publication lane for the Sumi Perps mainnet proof anchor.

Sumi proof target:

1. Mainnet program anchor.
2. Token CA / launchpad links once real.
3. One tiny mainnet lifecycle trace: `init_slab → open_window → mark_funding → route_cover → seal_window`.
4. Public site + README proof block linking program ID, lifecycle signatures, settlement trace, lifecycle hash, and repo commit.

`mainnet-proof-anchor.json` records the program anchor, lifecycle trace, source commit, and artifact hashes. The program remains live through launch completion.

To refresh README/site proof surfaces after future proof updates, run:

```bash
node scripts/proof/render-mainnet-proof.mjs
```

The renderer refuses to publish if required proof fields are still missing.
