import { existsSync, readFileSync } from 'node:fs';

const required = [
  'programs/last-slot-perps/src/lib.rs',
  'idl/last_slot_perps.json',
  'sdk/src/index.ts',
  'cli/src/main.ts',
  'tests/program/lifecycle.ts',
  'tests/program/funding.ts',
  'tests/program/settlement.ts',
  'docs/proof/mainnet-proof-anchor.json',
  'scripts/proof/render-mainnet-proof.mjs'
];
for (const path of required) {
  if (!existsSync(path)) throw new Error(`Missing required public surface: ${path}`);
}
const idl = JSON.parse(readFileSync('idl/last_slot_perps.json', 'utf8'));
const proof = JSON.parse(readFileSync('docs/proof/mainnet-proof-anchor.json', 'utf8'));
const expectedProgram = 'GQ6AnPc2m1FYc74QnxXFjGazCsmMjeTDLMhj5UWZc9SY';
if (!JSON.stringify(idl).includes(expectedProgram)) throw new Error('IDL program id mismatch');
if (!JSON.stringify(proof).includes(expectedProgram)) throw new Error('Proof program id mismatch');
console.log('public surfaces validated');
