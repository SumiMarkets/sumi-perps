# Release process

Release notes are cut from reviewed source commits in this public engine repo.

1. Run `npm install`.
2. Run `npm run build`.
3. Run `npm run test:program`.
4. Run `npm run proof:render-mainnet`.
5. Confirm README, IDL, SDK, CLI, and proof docs group the same program ID and instruction surface.
6. Tag only public-safe engine milestones with notes that avoid adoption, TVL, guarantee, or external-audit claims.
