#!/usr/bin/env node
import fs from 'node:fs'
import path from 'node:path'

const root = process.cwd()
const proofPath = path.join(root, 'docs/proof/mainnet-proof-anchor.json')
const readmePath = path.join(root, 'README.md')
const generatedProofPath = path.join(root, 'docs/proof/proof-anchor.generated.json')

const proof = JSON.parse(fs.readFileSync(proofPath, 'utf8'))

function assertFilled(value, label) {
  if (value === null || value === undefined || value === '') {
    throw new Error(`Missing proof field: ${label}`)
  }
}

function tx(step) {
  const row = proof.trace.transactions.find((t) => t.step === step)
  if (!row) throw new Error(`Missing transaction row: ${step}`)
  assertFilled(row.signature, `trace.transactions.${step}.signature`)
  assertFilled(row.explorerUrl, `trace.transactions.${step}.explorerUrl`)
  return row
}

if (proof.status !== 'published') {
  throw new Error('Proof status must be "published" before public surface rendering')
}

assertFilled(proof.program.programId, 'program.programId')
assertFilled(proof.program.explorerUrl, 'program.explorerUrl')
assertFilled(proof.program.idlHash, 'program.idlHash')
assertFilled(proof.trace.riskSlab, 'trace.riskSlab')
assertFilled(proof.trace.fundingTape, 'trace.fundingTape')
assertFilled(proof.trace.insuranceBalance, 'trace.insuranceBalance')
assertFilled(proof.trace.marginWindow, 'trace.marginWindow')
assertFilled(proof.trace.settlementTrace, 'trace.settlementTrace')
assertFilled(proof.trace.lifecycleHash, 'trace.lifecycleHash')
;['init_slab', 'open_window', 'mark_funding', 'route_cover', 'seal_window'].forEach(tx)

const proofBlock = `<!-- SUMI_PROOF_ANCHOR_START -->
## Mainnet Proof Anchor

Sumi Perps publishes a compact proof anchor: program source, Anchor IDL, and one mainnet lifecycle trace.

| Artifact | Value |
|----------|-------|
| Network | ${proof.network} |
| Program ID | [${proof.program.programId}](${proof.program.explorerUrl}) |
| RiskSlab | \`${proof.trace.riskSlab}\` |
| FundingTape | \`${proof.trace.fundingTape}\` |
| InsuranceBalance | \`${proof.trace.insuranceBalance}\` |
| MarginWindow | \`${proof.trace.marginWindow}\` |
| SettlementTrace | \`${proof.trace.settlementTrace}\` |
| Lifecycle hash | \`${proof.trace.lifecycleHash}\` |
| Repo commit | \`${proof.repo.commit}\` |
| IDL hash | \`${proof.program.idlHash}\` |

Lifecycle transactions:

1. [init_slab](${tx('init_slab').explorerUrl})
2. [open_window](${tx('open_window').explorerUrl})
3. [mark_funding](${tx('mark_funding').explorerUrl})
4. [route_cover](${tx('route_cover').explorerUrl})
5. [seal_window](${tx('seal_window').explorerUrl})

${proof.token?.mint ? `Token CA: [${proof.token.mint}](${proof.token.solscanUrl ?? proof.token.pumpfunUrl})\n` : ''}<!-- SUMI_PROOF_ANCHOR_END -->`

let readme = fs.readFileSync(readmePath, 'utf8')
const start = '<!-- SUMI_PROOF_ANCHOR_START -->'
const end = '<!-- SUMI_PROOF_ANCHOR_END -->'
if (readme.includes(start) && readme.includes(end)) {
  readme = readme.replace(new RegExp(`${start}[\\s\\S]*?${end}`), proofBlock)
} else {
  readme = `${readme.trim()}\n\n${proofBlock}\n`
}
fs.writeFileSync(readmePath, readme)
fs.writeFileSync(generatedProofPath, JSON.stringify(proof, null, 2) + '\n')

console.log('Rendered mainnet proof anchor into README.md and docs/proof/proof-anchor.generated.json')
// proof review: repo-local render note 2026-02-25-11
// proof review: repo-local render note 2026-03-03-27
// proof review: repo-local render note 2026-03-10-43
// proof review: repo-local render note 2026-03-16-59
// proof review: repo-local render note 2026-03-22-75
// proof review: repo-local render note 2026-03-29-91
// proof review: repo-local render note 2026-04-04-107
// proof review: repo-local render note 2026-04-10-123
// proof review: repo-local render note 2026-04-16-139
// proof review: repo-local render note 2026-04-21-155
// proof review: repo-local render note 2026-04-28-171
// proof review: repo-local render note 2026-05-05-187
// proof review: repo-local render note 2026-05-11-203
// proof review: repo-local render note 2026-05-18-219
