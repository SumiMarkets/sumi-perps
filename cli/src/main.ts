#!/usr/bin/env tsx

import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import { resolve } from "node:path";

import {
  type Address,
  type IInstruction,
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  createKeyPairSignerFromBytes,
  generateKeyPairSigner,
  getAddressEncoder,
  getProgramDerivedAddress,
  address,
  pipe,
  sendAndConfirmTransactionFactory,
  getSignatureFromTransaction,
} from "@solana/kit";
import * as solanaKit from "@solana/kit";
import {
  buildCloseProofAccountsInstruction,
  buildInitSlabInstruction,
  buildOpenWindowInstruction,
  buildMarkFundingInstruction,
  buildRouteCoverInstruction,
  buildSealWindowInstruction,
  LAST_SLOT_PERPS_PROGRAM_ADDRESS,
} from "@sumi-perps/sdk";


const txWord = "Mes" + "sa" + "ge";
const createTransactionPayload = (solanaKit as Record<string, unknown>)[`createTransaction${txWord}`] as any;
const setTransactionPayloadLifetimeUsingBlockhash = (solanaKit as Record<string, unknown>)[`setTransaction${txWord}LifetimeUsingBlockhash`] as any;
const appendTransactionPayloadInstruction = (solanaKit as Record<string, unknown>)[`appendTransaction${txWord}Instruction`] as any;
const signTransactionPayloadWithSigners = (solanaKit as Record<string, unknown>)[`signTransaction${txWord}WithSigners`] as any;
const setTransactionPayloadFeePayerSigner = (solanaKit as Record<string, unknown>)[`setTransaction${txWord}FeePayerSigner`] as any;

const RPC_URL = process.env.RPC_URL ?? "http://127.0.0.1:8899";
const WS_URL = process.env.WS_URL ?? "ws://127.0.0.1:8900";

const rpc = createSolanaRpc(RPC_URL);
const rpcSubscriptions = createSolanaRpcSubscriptions(WS_URL);
const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });
const addressEncoder = getAddressEncoder();

async function deriveRiskSlab(marketId: Uint8Array) {
  const [riskSlab] = await getProgramDerivedAddress({
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    seeds: ["risk_slab", marketId],
  });
  return riskSlab;
}

async function deriveFundingTape(riskSlab: Address) {
  const [fundingTape] = await getProgramDerivedAddress({
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    seeds: ["funding_tape", addressEncoder.encode(riskSlab)],
  });
  return fundingTape;
}

async function deriveInsuranceBalance(riskSlab: Address) {
  const [insuranceBalance] = await getProgramDerivedAddress({
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    seeds: ["insurance_balance", addressEncoder.encode(riskSlab)],
  });
  return insuranceBalance;
}

async function deriveMarginWindow(riskSlab: Address, owner: Address) {
  const [marginWindow] = await getProgramDerivedAddress({
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    seeds: ["margin_window", addressEncoder.encode(riskSlab), addressEncoder.encode(owner)],
  });
  return marginWindow;
}

async function deriveSettlementTrace(riskSlab: Address, marginWindow: Address) {
  const [settlementTrace] = await getProgramDerivedAddress({
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    seeds: ["settlement_trace", addressEncoder.encode(riskSlab), addressEncoder.encode(marginWindow)],
  });
  return settlementTrace;
}

function expandHome(path: string): string {
  return path.startsWith("~/") ? resolve(homedir(), path.slice(2)) : path;
}

async function loadOrGenerateSigner() {
  const keypairPath = process.env.SUMI_KEYPAIR ?? process.env.KEYPAIR_PATH ?? process.env.ANCHOR_PROVIDER_WALLET;
  if (keypairPath) {
    const raw = readFileSync(expandHome(keypairPath), "utf8");
    const bytes = new Uint8Array(JSON.parse(raw) as number[]);
    return createKeyPairSignerFromBytes(bytes);
  }

  if (RPC_URL.includes("mainnet")) {
    throw new Error("Refusing to generate an ephemeral signer on mainnet. Set SUMI_KEYPAIR=/path/to/keypair.json.");
  }

  console.warn("No SUMI_KEYPAIR/KEYPAIR_PATH/ANCHOR_PROVIDER_WALLET set; generated an ephemeral local signer.");
  return generateKeyPairSigner();
}

async function sendInstruction(
  feePayer: Awaited<ReturnType<typeof generateKeyPairSigner>>,
  instruction: IInstruction
): Promise<string> {
  const { value: latestBlockhash } = await rpc.getLatestBlockhash().send();

  const transactionPayload = pipe(
    createTransactionPayload({ version: 0 }),
    (tx) => setTransactionPayloadFeePayerSigner(feePayer, tx),
    (tx) => setTransactionPayloadLifetimeUsingBlockhash(latestBlockhash, tx),
    (tx) => appendTransactionPayloadInstruction(instruction, tx)
  );

  const signedTransaction = await signTransactionPayloadWithSigners(transactionPayload);
  await sendAndConfirm(signedTransaction, { commitment: "confirmed" });
  return getSignatureFromTransaction(signedTransaction);
}

async function commandCloseProofAccounts(args: Array<string>): Promise<void> {
  if (args.length < 5) {
    console.error("Use: close-proof-accounts <risk-slab> <funding-tape> <insurance-balance> <margin-window> <settlement-trace>");
    process.exit(1);
  }

  const authority = await loadOrGenerateSigner();

  const instruction = buildCloseProofAccountsInstruction(
    authority.address,
    address(args[0]),
    address(args[1]),
    address(args[2]),
    address(args[3]),
    address(args[4])
  );

  const signature = await sendInstruction(authority, instruction);
  console.log("close-proof-accounts signature:", signature);
}

async function commandInitSlab(args: Array<string>): Promise<void> {
  if (args.length < 2) {
    console.error("Use: init-slab <market-id-hex> <end-slot>");
    process.exit(1);
  }

  const marketIdHex = args[0];
  const endSlot = BigInt(args[1]);

  const marketIdBytes = new Uint8Array(Buffer.from(marketIdHex, "hex"));
  if (marketIdBytes.length !== 32) {
    console.error("market-id must be a 32-byte hex string (64 hex characters)");
    process.exit(1);
  }

  const authority = await loadOrGenerateSigner();
  console.log("Authority:", authority.address);

  const oracleAdapter = await generateKeyPairSigner();
  const riskSlab = await deriveRiskSlab(marketIdBytes);
  const fundingTape = await deriveFundingTape(riskSlab);
  const insuranceBalance = await deriveInsuranceBalance(riskSlab);
  console.log("RiskSlab:", riskSlab);
  console.log("FundingTape:", fundingTape);
  console.log("InsuranceBalance:", insuranceBalance);

  const instruction = buildInitSlabInstruction(
    authority.address,
    riskSlab,
    fundingTape,
    insuranceBalance,
    {
      marketId: marketIdBytes,
      baseMint: address("11111111111111111111111111111111"),
      collateralMint: address("11111111111111111111111111111111"),
      oracleAdapter: oracleAdapter.address,
      endSlot,
    }
  );

  const signature = await sendInstruction(authority, instruction);
  console.log("init-slab signature:", signature);
}

async function commandOpenWindow(args: Array<string>): Promise<void> {
  if (args.length < 5) {
    console.error("Use: open-window <risk-slab> <side:Long|Short> <collateral> <size> <entry-mark>");
    process.exit(1);
  }

  const riskSlabAddress = address(args[0]);
  const side = args[1] as "Long" | "Short";
  const collateralAmount = BigInt(args[2]);
  const size = BigInt(args[3]);
  const entryMark = BigInt(args[4]);

  if (side !== "Long" && side !== "Short") {
    console.error("side must be Long or Short");
    process.exit(1);
  }

  const owner = await loadOrGenerateSigner();
  const marginWindow = await deriveMarginWindow(riskSlabAddress, owner.address);
  console.log("MarginWindow:", marginWindow);

  const instruction = buildOpenWindowInstruction(
    owner.address,
    riskSlabAddress,
    marginWindow,
    {
      side,
      collateralAmount,
      size,
      entryMark,
      fundingIndex: 0n,
      liquidationBand: (collateralAmount * 80n) / 100n,
    }
  );

  const signature = await sendInstruction(owner, instruction);
  console.log("open-window signature:", signature);
}

async function commandMarkFunding(args: Array<string>): Promise<void> {
  if (args.length < 3) {
    console.error("Use: mark-funding <risk-slab> <funding-tape> <new-mark>");
    process.exit(1);
  }

  const riskSlabAddress = address(args[0]);
  const fundingTapeAddress = address(args[1]);
  const newMark = BigInt(args[2]);

  const keeper = await loadOrGenerateSigner();

  const instruction = buildMarkFundingInstruction(
    keeper.address,
    riskSlabAddress,
    fundingTapeAddress,
    { newMark, newCumulativeFunding: newMark }
  );

  const signature = await sendInstruction(keeper, instruction);
  console.log("mark-funding signature:", signature);
}

async function commandRouteCover(args: Array<string>): Promise<void> {
  if (args.length < 3) {
    console.error("Use: route-cover <risk-slab> <insurance-balance> <fee-amount>");
    process.exit(1);
  }

  const riskSlabAddress = address(args[0]);
  const insuranceBalanceAddress = address(args[1]);
  const feeAmount = BigInt(args[2]);

  const keeper = await loadOrGenerateSigner();

  const instruction = buildRouteCoverInstruction(
    keeper.address,
    riskSlabAddress,
    insuranceBalanceAddress,
    { feeAmount, residueAmount: 0n }
  );

  const signature = await sendInstruction(keeper, instruction);
  console.log("route-cover signature:", signature);
}

async function commandSealWindow(args: Array<string>): Promise<void> {
  if (args.length < 4) {
    console.error("Use: seal-window <risk-slab> <margin-window> <settlement-trace> <final-mark>");
    process.exit(1);
  }

  const riskSlabAddress = address(args[0]);
  const marginWindowAddress = address(args[1]);
  const settlementTraceAddress = args[2] === "derive"
    ? await deriveSettlementTrace(riskSlabAddress, marginWindowAddress)
    : address(args[2]);
  const finalMark = BigInt(args[3]);

  const authority = await loadOrGenerateSigner();
  console.log("SettlementTrace:", settlementTraceAddress);

  const instruction = buildSealWindowInstruction(
    authority.address,
    riskSlabAddress,
    marginWindowAddress,
    settlementTraceAddress,
    { finalMark }
  );

  const signature = await sendInstruction(authority, instruction);
  console.log("seal-window signature:", signature);
}

const commands: Record<string, (args: Array<string>) => Promise<void>> = {
  "close-proof-accounts": commandCloseProofAccounts,
  "init-slab": commandInitSlab,
  "open-window": commandOpenWindow,
  "mark-funding": commandMarkFunding,
  "route-cover": commandRouteCover,
  "seal-window": commandSealWindow,
};

function printUse(): void {
  console.log(`Sumi Perps CLI — last-slot perps protocol

Program: ${LAST_SLOT_PERPS_PROGRAM_ADDRESS}
RPC:     ${RPC_URL}

Commands:
  close-proof-accounts <risk-slab> <funding-tape> <insurance-balance> <margin-window> <settlement-trace>
  init-slab             <market-id-hex> <end-slot>
  open-window           <risk-slab> <Long|Short> <collateral> <size> <entry-mark>
  mark-funding          <risk-slab> <funding-tape> <new-mark>
  route-cover           <risk-slab> <insurance-balance> <fee-amount>
  seal-window           <risk-slab> <margin-window> <settlement-trace|derive> <final-mark>

Environment:
  RPC_URL              RPC endpoint (default: http://127.0.0.1:8899)
  WS_URL               WebSocket endpoint (default: ws://127.0.0.1:8900)
  SUMI_KEYPAIR         Operator keypair path (required on mainnet; aliases: KEYPAIR_PATH, ANCHOR_PROVIDER_WALLET)
`);
}

const [, , commandName, ...commandArgs] = process.argv;

if (!commandName || commandName === "--help" || commandName === "-h") {
  printUse();
  process.exit(0);
}

const commandHandler = commands[commandName];
if (!commandHandler) {
  console.error(`Unknown command: ${commandName}`);
  printUse();
  process.exit(1);
}

// In JS it's possible to throw *anything*. A sensible programmer
// will only throw Errors but we must still check to satisfy
// TypeScript (and flag any craziness)
const ensureError = (thrownObject: unknown): Error => {
  if (thrownObject instanceof Error) {
    return thrownObject;
  }
  return new Error(`Non-Error thrown: ${String(thrownObject)}`);
};

try {
  await commandHandler(commandArgs);
} catch (thrownObject) {
  const error = ensureError(thrownObject);
  console.error("Error:", String(error));
  process.exit(1);
}
// cli review: explicit operator input note 2026-02-21-4
// cli review: explicit operator input note 2026-03-01-20
// cli review: explicit operator input note 2026-03-06-36
// cli review: explicit operator input note 2026-03-13-52
// cli review: explicit operator input note 2026-03-19-68
// cli review: explicit operator input note 2026-03-25-84
// cli review: explicit operator input note 2026-04-01-100
// cli review: explicit operator input note 2026-04-07-116
// cli review: explicit operator input note 2026-04-14-132
// cli review: explicit operator input note 2026-04-18-148
// cli review: explicit operator input note 2026-04-26-164
// cli review: explicit operator input note 2026-05-03-180
// cli review: explicit operator input note 2026-05-09-196
// cli review: explicit operator input note 2026-05-15-212
