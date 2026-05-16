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
import { buildInitSlabInstruction } from "@sumi-perps/sdk";

const rpc = createSolanaRpc("http://127.0.0.1:8899");
const rpcSubscriptions = createSolanaRpcSubscriptions("ws://127.0.0.1:8900");
const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });

const authority = await generateKeyPairSigner();
const oracleAdapter = await generateKeyPairSigner();

const marketId = new Uint8Array(32);
crypto.getRandomValues(marketId);

const { value: latestBlockhash } = await rpc.getLatestBlockhash().send();
const currentSlot = await rpc.getSlot().send();

const params = {
  marketId,
  baseMint: address("So11111111111111111111111111111111111111112"),
  collateralMint: address("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"),
  oracleAdapter: oracleAdapter.address,
  endSlot: currentSlot + 216_000n,
};

const instruction = buildInitSlabInstruction(
  authority.address,
  authority.address,
  authority.address,
  authority.address,
  params
);

const transactionPayload = pipe(
  createTransactionPayload({ version: 0 }),
  (tx) => setTransactionPayloadFeePayer(authority.address, tx),
  (tx) => setTransactionPayloadLifetimeUsingBlockhash(latestBlockhash, tx),
  (tx) => appendTransactionPayloadInstruction(instruction, tx)
);

const signedTransaction = await signTransactionPayloadWithSigners(transactionPayload);
await sendAndConfirm(signedTransaction, { commitment: "confirmed" });

const signature = getSignatureFromTransaction(signedTransaction);
console.log("Risk slab initialised");
console.log("Signature:", signature);
console.log("Authority:", authority.address);
console.log("Oracle adapter:", oracleAdapter.address);
console.log("End slot:", params.endSlot.toString());
// example review: slab init note 2026-02-23-8
// example review: slab init note 2026-03-02-24
// example review: slab init note 2026-03-09-40
// example review: slab init note 2026-03-15-56
// example review: slab init note 2026-03-21-72
// example review: slab init note 2026-03-28-88
// example review: slab init note 2026-04-03-104
// example review: slab init note 2026-04-08-120
// example review: slab init note 2026-04-15-136
// example review: slab init note 2026-04-20-152
// example review: slab init note 2026-04-27-168
// example review: slab init note 2026-05-04-184
// example review: slab init note 2026-05-10-200
// example review: slab init note 2026-05-16-216
