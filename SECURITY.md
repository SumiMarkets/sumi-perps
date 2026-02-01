# Security Policy

## Scope

This policy covers the Sumi Perps on-chain program (`programs/last-slot-perps`), the TypeScript SDK (`sdk/`), and the CLI (`cli/`).

## Reporting a Vulnerability

**Do not open a public GitHub issue for security vulnerabilities.**

Report security issues by email to `security@sumiperps.xyz`. Include:

1. A description of the vulnerability and its potential impact
2. Steps to reproduce or a proof-of-concept
3. Any suggested mitigations

We aim to acknowledge reports within 48 hours and provide a fix timeline within 7 days for critical issues.

## Disclosure Policy

- We follow coordinated disclosure: vulnerabilities are kept confidential until a fix is available.
- We credit reporters in release notes unless they prefer to remain anonymous.
- We do not offer a bug bounty program at this time.

## Out of Scope

- Vulnerabilities in dependencies (report those to the respective maintainers)
- Issues requiring physical access to a machine
- Social engineering attacks
- Theoretical vulnerabilities without proof of concept

## Security Notes

See [docs/security.md](docs/security.md) for on-chain security design rationale.
