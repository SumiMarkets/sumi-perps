# Security review notes

Sumi's public repo exposes engine code and reproducible proof surfaces. It does not include private signer material, deployment secrets, production website source, or launch automation.

Reviewed boundaries:

- Program instruction/IDL consistency.
- Fixed-window seal semantics.
- Funding and settlement math determinism.
- SDK/CLI argument clarity.
- Proof artifact schema and renderer reproducibility.

Open review items should be tracked with the security review issue template and resolved before tagged release candidates.
