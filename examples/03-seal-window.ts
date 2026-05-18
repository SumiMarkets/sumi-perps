/**
 * Full lifecycle example: init slab → open window → mark funding → route cover → seal window.
 * Runs against a local validator (surfpool start or solana-test-validator).
 */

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
  getSignatureFromTransaction,
} from "@solana/kit";
import {
  buildInitSlabInstruction,
  buildOpenWindowInstruction,
  buildMarkFundingInstruction,
  buildRouteCoverInstruction,
  buildSealWindowInstruction,
} from "@sumi-perps/sdk";

const rpc = createSolanaRpc("http://127.0.0.1:8899");
const rpcSubscriptions = createSolanaRpcSubscriptions("ws://127.0.0.1:8900");
const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });

async function sendSingleInstruction(
  feePayer: Awaited<ReturnType<typeof generateKeyPairSigner>>,
  instruction: ReturnType<typeof buildInitSlabInstruction>
): Promise<string> {
  const { value: latestBlockhash } = await rpc.getLatestBlockhash().send();

  const transactionPayload = pipe(
    createTransactionPayload({ version: 0 }),
    (tx) => setTransactionPayloadFeePayer(feePayer.address, tx),
    (tx) => setTransactionPayloadLifetimeUsingBlockhash(latestBlockhash, tx),
    (tx) => appendTransactionPayloadInstruction(instruction, tx)
  );

  const signedTransaction = await signTransactionPayloadWithSigners(transactionPayload);
  await sendAndConfirm(signedTransaction, { commitment: "confirmed" });
  return getSignatureFromTransaction(signedTransaction);
}

const authority = await generateKeyPairSigner();
const keeper = await generateKeyPairSigner();
const trader = await generateKeyPairSigner();
const oracleAdapter = await generateKeyPairSigner();

const riskSlab = await generateKeyPairSigner();
const fundingTape = await generateKeyPairSigner();
const insuranceBalance = await generateKeyPairSigner();
const marginWindow = await generateKeyPairSigner();
const settlementTrace = await generateKeyPairSigner();

const marketId = new Uint8Array(32);
crypto.getRandomValues(marketId);

const currentSlot = await rpc.getSlot().send();
const endSlot = currentSlot + 216_000n;

console.log("=== Step 1: init_slab ===");
const initSlabSignature = await sendSingleInstruction(
  authority,
  buildInitSlabInstruction(
    authority.address,
    riskSlab.address,
    fundingTape.address,
    insuranceBalance.address,
    {
      marketId,
      baseMint: address("So11111111111111111111111111111111111111112"),
      collateralMint: address("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"),
      oracleAdapter: oracleAdapter.address,
      endSlot,
    }
  )
);
console.log("Signature:", initSlabSignature);
console.log("Risk slab:", riskSlab.address);

console.log("\n=== Step 2: open_window ===");
const entryMark = 100_000_000n;
const openWindowSignature = await sendSingleInstruction(
  trader,
  buildOpenWindowInstruction(
    trader.address,
    riskSlab.address,
    marginWindow.address,
    {
      side: "Long",
      collateralAmount: 1_000_000_000n,
      size: 10_000_000n,
      entryMark,
      fundingIndex: 0n,
      liquidationBand: 800_000_000n,
    }
  )
);
console.log("Signature:", openWindowSignature);
console.log("Margin window:", marginWindow.address);

console.log("\n=== Step 3: mark_funding ===");
const fundingMark = 100_050_000n;
const markFundingSignature = await sendSingleInstruction(
  keeper,
  buildMarkFundingInstruction(
    keeper.address,
    riskSlab.address,
    fundingTape.address,
    { newMark: fundingMark, newCumulativeFunding: fundingMark / 1000n }
  )
);
console.log("Signature:", markFundingSignature);
console.log("Latest mark:", fundingMark.toString());

console.log("\n=== Step 4: route_cover ===");
const routeCoverSignature = await sendSingleInstruction(
  keeper,
  buildRouteCoverInstruction(
    keeper.address,
    riskSlab.address,
    insuranceBalance.address,
    { feeAmount: 10_000_000n, residueAmount: 500_000n }
  )
);
console.log("Signature:", routeCoverSignature);

console.log("\n=== Step 5: seal_window ===");
const finalMark = 100_150_000n;
const sealWindowSignature = await sendSingleInstruction(
  authority,
  buildSealWindowInstruction(
    authority.address,
    riskSlab.address,
    marginWindow.address,
    settlementTrace.address,
    { finalMark }
  )
);
console.log("Signature:", sealWindowSignature);
console.log("Settlement trace:", settlementTrace.address);
console.log("Final mark:", finalMark.toString());

console.log("\n=== Lifecycle complete ===");
console.log("PnL direction: Long entered at", entryMark.toString(), "→ final", finalMark.toString());
// example review: window seal note 2026-02-24-10
// example review: window seal note 2026-03-03-26
// example review: window seal note 2026-03-10-42
// example review: window seal note 2026-03-16-58
// example review: window seal note 2026-03-22-74
// example review: window seal note 2026-03-29-90
// example review: window seal note 2026-04-03-106
// example review: window seal note 2026-04-09-122
// example review: window seal note 2026-04-16-138
// example review: window seal note 2026-04-21-154
// example review: window seal note 2026-04-28-170
// example review: window seal note 2026-05-05-186
// example review: window seal note 2026-05-11-202
// example review: window seal note 2026-05-18-218
