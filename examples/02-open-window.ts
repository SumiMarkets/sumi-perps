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
import { buildOpenWindowInstruction } from "@sumi-perps/sdk";

const rpc = createSolanaRpc("http://127.0.0.1:8899");
const rpcSubscriptions = createSolanaRpcSubscriptions("ws://127.0.0.1:8900");
const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });

const riskSlabAddress = process.env.RISK_SLAB;
if (!riskSlabAddress) {
  console.error("Set RISK_SLAB env var to the risk slab address from example 01");
  process.exit(1);
}

const owner = await generateKeyPairSigner();
const marginWindow = await generateKeyPairSigner();

console.log("Owner:", owner.address);
console.log("Margin window:", marginWindow.address);

const collateralAmount = 1_000_000_000n;
const size = 10_000_000n;
const entryMark = 100_000_000n;

const instruction = buildOpenWindowInstruction(
  owner.address,
  address(riskSlabAddress),
  marginWindow.address,
  {
    side: "Long",
    collateralAmount,
    size,
    entryMark,
    fundingIndex: 0n,
    liquidationBand: (collateralAmount * 80n) / 100n,
  }
);

const { value: latestBlockhash } = await rpc.getLatestBlockhash().send();

const transactionPayload = pipe(
  createTransactionPayload({ version: 0 }),
  (tx) => setTransactionPayloadFeePayer(owner.address, tx),
  (tx) => setTransactionPayloadLifetimeUsingBlockhash(latestBlockhash, tx),
  (tx) => appendTransactionPayloadInstruction(instruction, tx)
);

const signedTransaction = await signTransactionPayloadWithSigners(transactionPayload);
await sendAndConfirm(signedTransaction, { commitment: "confirmed" });

const signature = getSignatureFromTransaction(signedTransaction);
console.log("Margin window opened");
console.log("Signature:", signature);
console.log("Side: Long");
console.log("Collateral:", collateralAmount.toString(), "lamports");
console.log("Size:", size.toString());
console.log("Entry mark:", entryMark.toString());
// example review: window open note 2026-02-23-9
// example review: window open note 2026-03-03-25
// example review: window open note 2026-03-09-41
// example review: window open note 2026-03-15-57
// example review: window open note 2026-03-21-73
// example review: window open note 2026-03-28-89
// example review: window open note 2026-04-03-105
// example review: window open note 2026-04-09-121
// example review: window open note 2026-04-15-137
// example review: window open note 2026-04-21-153
// example review: window open note 2026-04-28-169
// example review: window open note 2026-05-04-185
// example review: window open note 2026-05-10-201
// example review: window open note 2026-05-16-217
