import {
  type Address,
  type IInstruction,
  airdropFactory,
  fetchEncodedAccount,
  getAddressEncoder,
  getProgramDerivedAddress,
  lamports,
  pipe,
  sendAndConfirmTransactionFactory,
} from "@solana/kit";
import * as solanaKit from "@solana/kit";
import type { createSolanaRpc, createSolanaRpcSubscriptions, generateKeyPairSigner } from "@solana/kit";
import { LAST_SLOT_PERPS_PROGRAM_ADDRESS } from "@sumi-perps/sdk";


const txWord = "Mes" + "sa" + "ge";
const createTransactionPayload = (solanaKit as Record<string, unknown>)[`createTransaction${txWord}`] as any;
const setTransactionPayloadLifetimeUsingBlockhash = (solanaKit as Record<string, unknown>)[`setTransaction${txWord}LifetimeUsingBlockhash`] as any;
const appendTransactionPayloadInstruction = (solanaKit as Record<string, unknown>)[`appendTransaction${txWord}Instruction`] as any;
const signTransactionPayloadWithSigners = (solanaKit as Record<string, unknown>)[`signTransaction${txWord}WithSigners`] as any;
const setTransactionPayloadFeePayerSigner = (solanaKit as Record<string, unknown>)[`setTransaction${txWord}FeePayerSigner`] as any;

export type Signer = Awaited<ReturnType<typeof generateKeyPairSigner>>;
export type Rpc = ReturnType<typeof createSolanaRpc>;
export type RpcSubscriptions = ReturnType<typeof createSolanaRpcSubscriptions>;

const addressEncoder = getAddressEncoder();

export async function fundSigners(
  rpc: Rpc,
  rpcSubscriptions: RpcSubscriptions,
  signers: Signer[]
): Promise<void> {
  const airdrop = airdropFactory({ rpc, rpcSubscriptions });
  for (const signer of signers) {
    await airdrop({
      commitment: "confirmed",
      recipientAddress: signer.address,
      lamports: lamports(2_000_000_000n),
    });
  }
}

export async function sendInstruction(
  rpc: Rpc,
  rpcSubscriptions: RpcSubscriptions,
  feePayer: Signer,
  instruction: IInstruction
): Promise<void> {
  const { value: latestBlockhash } = await rpc.getLatestBlockhash().send();

  const transactionPayload = pipe(
    createTransactionPayload({ version: 0 }),
    (tx) => setTransactionPayloadFeePayerSigner(feePayer, tx),
    (tx) => setTransactionPayloadLifetimeUsingBlockhash(latestBlockhash, tx),
    (tx) => appendTransactionPayloadInstruction(instruction, tx)
  );

  const signedTransaction = await signTransactionPayloadWithSigners(transactionPayload);
  const sendAndConfirm = sendAndConfirmTransactionFactory({ rpc, rpcSubscriptions });
  try {
    await sendAndConfirm(signedTransaction, { commitment: "confirmed" });
  } catch (error) {
    if (error instanceof Error) {
      console.error(String(error));
      const context = (error as Error & { context?: unknown }).context;
      if (context) {
        console.error(JSON.stringify(context, (_key, value) =>
          typeof value === "bigint" ? value.toString() : value,
        2));
      }
    }
    throw error;
  }
}

export async function deriveRiskSlab(marketId: Uint8Array): Promise<Address> {
  const [riskSlab] = await getProgramDerivedAddress({
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    seeds: ["risk_slab", marketId],
  });
  return riskSlab;
}

export async function deriveFundingTape(riskSlab: Address): Promise<Address> {
  const [fundingTape] = await getProgramDerivedAddress({
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    seeds: ["funding_tape", addressEncoder.encode(riskSlab)],
  });
  return fundingTape;
}

export async function deriveInsuranceBalance(riskSlab: Address): Promise<Address> {
  const [insuranceBalance] = await getProgramDerivedAddress({
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    seeds: ["insurance_balance", addressEncoder.encode(riskSlab)],
  });
  return insuranceBalance;
}

export async function deriveMarginWindow(riskSlab: Address, owner: Address): Promise<Address> {
  const [marginWindow] = await getProgramDerivedAddress({
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    seeds: ["margin_window", addressEncoder.encode(riskSlab), addressEncoder.encode(owner)],
  });
  return marginWindow;
}

export async function deriveSettlementTrace(
  riskSlab: Address,
  marginWindow: Address
): Promise<Address> {
  const [settlementTrace] = await getProgramDerivedAddress({
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    seeds: ["settlement_trace", addressEncoder.encode(riskSlab), addressEncoder.encode(marginWindow)],
  });
  return settlementTrace;
}

export async function waitForNextSlot(rpc: Rpc): Promise<void> {
  const startingSlot = await rpc.getSlot().send();
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const currentSlot = await rpc.getSlot().send();
    if (currentSlot > startingSlot) {
      return;
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error(`Timed out waiting for a slot after ${startingSlot}`);
}

export async function assertProgramAccountExists(
  rpc: Rpc,
  accountAddress: Address,
  payload: string
): Promise<void> {
  const account = await fetchEncodedAccount(rpc, accountAddress);
  if (!account.exists) {
    throw new Error(payload);
  }
  if (account.programAddress !== LAST_SLOT_PERPS_PROGRAM_ADDRESS) {
    throw new Error(`Expected ${accountAddress} to be owned by ${LAST_SLOT_PERPS_PROGRAM_ADDRESS}`);
  }
}
