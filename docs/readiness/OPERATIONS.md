# Operations readiness

This repo documents reproducible public-engine checks. It does not publish the final trading terminal source.

## Operator checklist

- Build SDK and CLI before cutting release notes.
- Render proof artifacts after proof docs or program IDs change.
- Run deterministic lifecycle, funding, and settlement tests before publishing source links.
- Keep Solana mainnet wording in public docs; use cluster-specific implementation details only in code/config.
- Keep signer, custody, deployment, and launch-wrapper material outside this repository.
