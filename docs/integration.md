# Integration Guide

## TypeScript SDK

Install the SDK from the monorepo:

```bash
npm install @sumi-perps/sdk
```

### Initialise a Risk Slab

```typescript
import {
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  generateKeyPairSigner,
  address,
  pipe,
  createTransactionPayload,
  setTransactionPayloadFeePayer,
  setTransactionPayloadLifetimeUsingBlockhash,
  appendTransactionPayloadInstruction,
  signTransactionPayloadWithSigners,
  sendAndConfirmTransactionFactory,
} from "@solana/kit";
import { buildInitSlabInstruction } from "@sumi-perps/sdk";

const rpc = createSolanaRpc("https://api.devnet.solana.com");
const rpcSubscriptions = createSolanaRpcSubscriptions("wss://api.devnet.solana.com");
const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });

const authority = await generateKeyPairSigner();
const marketId = new Uint8Array(32);
crypto.getRandomValues(marketId);

const { value: latestBlockhash } = await rpc.getLatestBlockhash().send();
const currentSlot = await rpc.getSlot().send();

const instruction = buildInitSlabInstruction(
  authority.address,
  authority.address,
  authority.address,
  authority.address,
  {
    marketId,
    baseMint: address("<LAUNCH_TOKEN_MINT>"),
    collateralMint: address("<COLLATERAL_MINT>"),
    oracleAdapter: address("<ORACLE_FEED>"),
    endSlot: currentSlot + 216_000n,
  }
);

const transactionPayload = pipe(
  createTransactionPayload({ version: 0 }),
  (tx) => setTransactionPayloadFeePayer(authority.address, tx),
  (tx) => setTransactionPayloadLifetimeUsingBlockhash(latestBlockhash, tx),
  (tx) => appendTransactionPayloadInstruction(instruction, tx)
);

const signedTransaction = await signTransactionPayloadWithSigners(transactionPayload);
await sendAndConfirm(signedTransaction, { commitment: "confirmed" });
```

## CLI

```bash
# Set your RPC
export RPC_URL=http://127.0.0.1:8899
export WS_URL=ws://127.0.0.1:8900

# Initialise a risk slab (market_id as 64 hex chars, end_slot as slot number)
npx tsx cli/src/main.ts init-slab <market-id-hex> <end-slot>

# Open a Long position
npx tsx cli/src/main.ts open-window <risk-slab-address> Long 1000000000 10000000 100000000

# Mark funding
npx tsx cli/src/main.ts mark-funding <risk-slab> <funding-tape> 100050000

# Route cover
npx tsx cli/src/main.ts route-cover <risk-slab> <insurance-balance> 10000000

# Seal a position window
npx tsx cli/src/main.ts seal-window <risk-slab> <margin-window> <settlement-trace> 100150000
```

## Oracle Integration

The `oracle_adapter` field in `RiskSlab` is a `Pubkey` pointing to the oracle price feed. The program does not validate the oracle account on-chain — oracle verification is performed by the keeper layer offchain before submitting `mark_funding` transactions.

### Pyth-Ready

To integrate with Pyth, pass a `PriceUpdateV2` account address as `oracle_adapter`. The keeper reads the price using:

```typescript
import { HermesClient } from "@pythnetwork/hermes-client";

const client = new HermesClient("https://hermes.pyth.network");
const updates = await client.getLatestPriceUpdates([FEED_ID]);
const latestMark = BigInt(updates.parsed[0].price.price);
```

### Switchboard-Compatible

For Switchboard on-demand feeds, pass the `PullFeed` account address as `oracle_adapter` and use the Oracle Quote pattern to derive the mark before submitting `mark_funding`.

## Keeper Architecture

A keeper loop for Sumi Perps performs three actions per slot cycle:

1. **Fetch mark**: Read the latest price from Pyth or Switchboard.
2. **Submit mark_funding**: Call `mark_funding` with the new mark and updated cumulative funding.
3. **Monitor for expiry**: After `end_slot`, iterate open windows and call `seal_window` for each.

A minimal keeper using Surfpool for local development:

```bash
# Start local network with Solana mainnet oracle state
NO_DNA=1 surfpool start -u "$SOLANA_MAINNET_RPC"

# Run keeper loop
npx tsx examples/03-seal-window.ts
```

## Local Testing with Surfpool

Surfpool provides a drop-in local validator with mainnet account forking:

```bash
npm install -g @surfpool/cli
NO_DNA=1 surfpool start
```

The Anchor test suite targets `http://127.0.0.1:8899` by default and works with both `solana-test-validator` and Surfpool.
