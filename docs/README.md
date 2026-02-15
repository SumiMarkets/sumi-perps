# Sumi Perps — Protocol Documentation

Full technical documentation for the last-slot perps primitive.

## Contents

| Document | Description |
|----------|-------------|
| [architecture.md](./architecture.md) | Account model, PDA derivations, and lifecycle diagram |
| [instructions.md](./instructions.md) | All five instruction handlers with params and constraints |
| [settlement.md](./settlement.md) | End-slot settlement mechanics and lifecycle hash |
| [insurance.md](./insurance.md) | Insurance balance mechanics and fee routing |
| [integration.md](./integration.md) | SDK, CLI, oracle, and keeper integration guide |
| [security.md](./security.md) | Security considerations and Anchor safety patterns |

## Quickstart

```bash
# Build program
anchor build

# Run tests against local validator
npm test

# Run TypeScript tests directly
npm run test:program
```
