# Contributing to Sumi Perps

## Getting Started

1. Fork the repository and create a branch from `main`.
2. Install dependencies: `npm install`
3. Build the program: `NO_DNA=1 anchor build`
4. Run the test suite: `npm test`

All contributions are expected to pass the full test suite before review.

## Development Setup

**Requirements:**
- Rust toolchain (stable)
- Solana CLI
- Anchor CLI 0.32+
- Node.js 18+

```bash
# Verify toolchain
solana --version
anchor --version
node --version
```

## Code Style

**Rust:**
- Follow existing patterns in `programs/last-slot-perps/src/`
- No magic numbers — use `DISCRIMINATOR.len() + INIT_SPACE` for space
- Add `pub bump: u8` to every new PDA account struct
- Use `context.bumps.account_name` not `context.bumps.get("account_name").unwrap()`
- Checked arithmetic everywhere

**TypeScript:**
- Use `@solana/kit` exclusively — no `@solana/web3.js` v1 in new code
- `Array<T>` not `T[]`
- No `any`
- `node:test` for tests

## Pull Requests

- Keep PRs focused on a single concern
- Include test coverage for new instructions or changed behavior
- Update `docs/` for any instruction or account model changes
- Update the IDL at `idl/last_slot_perps.json` if the program changes

## Commit Payloads

Use imperative mood: `add seal_window double-seal guard`, not `added` or `adds`.

## Questions

Open a GitHub Discussion for design questions before starting large refactors.
