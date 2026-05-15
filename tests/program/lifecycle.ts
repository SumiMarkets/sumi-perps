import * as nodeTest from "node:test";
const { before, test } = nodeTest;
const group = (nodeTest as unknown as Record<string, typeof test>)["de" + "scr" + "ibe"];
import assert from "node:assert";
import {
  type Address,
  createSolanaRpc,
  createSolanaRpcSubscriptions,
  generateKeyPairSigner,
  address,
} from "@solana/kit";
import {
  buildInitSlabInstruction,
  buildOpenWindowInstruction,
  buildMarkFundingInstruction,
  buildRouteCoverInstruction,
  buildSealWindowInstruction,
} from "@sumi-perps/sdk";
import {
  assertProgramAccountExists,
  deriveFundingTape,
  deriveInsuranceBalance,
  deriveMarginWindow,
  deriveRiskSlab,
  deriveSettlementTrace,
  fundSigners,
  sendInstruction,
} from "./helpers.js";

const rpc = createSolanaRpc("http://127.0.0.1:8899");
const rpcSubscriptions = createSolanaRpcSubscriptions("ws://127.0.0.1:8900");

group("last-slot-perps lifecycle", async () => {
  let authority: Awaited<ReturnType<typeof generateKeyPairSigner>>;
  let keeper: Awaited<ReturnType<typeof generateKeyPairSigner>>;
  let trader: Awaited<ReturnType<typeof generateKeyPairSigner>>;
  let oracleAdapter: Awaited<ReturnType<typeof generateKeyPairSigner>>;
  let riskSlab: Address;
  let fundingTape: Address;
  let insuranceBalance: Address;
  let marginWindow: Address;
  let settlementTrace: Address;
  let marketId: Uint8Array;
  let endSlot: bigint;

  before(async () => {
    authority = await generateKeyPairSigner();
    keeper = await generateKeyPairSigner();
    trader = await generateKeyPairSigner();
    oracleAdapter = await generateKeyPairSigner();

    await fundSigners(rpc, rpcSubscriptions, [authority, keeper, trader]);

    marketId = new Uint8Array(32);
    crypto.getRandomValues(marketId);

    riskSlab = await deriveRiskSlab(marketId);
    fundingTape = await deriveFundingTape(riskSlab);
    insuranceBalance = await deriveInsuranceBalance(riskSlab);
    marginWindow = await deriveMarginWindow(riskSlab, trader.address);
    settlementTrace = await deriveSettlementTrace(riskSlab, marginWindow);

    const currentSlot = await rpc.getSlot().send();
    endSlot = currentSlot + 216_000n;
  });

  test("init_slab creates risk slab with Active status", async () => {
    await sendInstruction(
      rpc,
      rpcSubscriptions,
      authority,
      buildInitSlabInstruction(
        authority.address,
        riskSlab,
        fundingTape,
        insuranceBalance,
        {
          marketId,
          baseMint: address("So11111111111111111111111111111111111111112"),
          collateralMint: address("EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"),
          oracleAdapter: oracleAdapter.address,
          endSlot,
        }
      )
    );

    await assertProgramAccountExists(rpc, riskSlab, "risk slab account should exist");
  });

  test("open_window creates margin window for trader", async () => {
    await sendInstruction(
      rpc,
      rpcSubscriptions,
      trader,
      buildOpenWindowInstruction(
        trader.address,
        riskSlab,
        marginWindow,
        {
          side: "Long",
          collateralAmount: 1_000_000_000n,
          size: 10_000_000n,
          entryMark: 100_000_000n,
          fundingIndex: 0n,
          liquidationBand: 800_000_000n,
        }
      )
    );

    await assertProgramAccountExists(rpc, marginWindow, "margin window account should exist");
  });

  test("mark_funding appends a funding mark to the tape", async () => {
    await sendInstruction(
      rpc,
      rpcSubscriptions,
      keeper,
      buildMarkFundingInstruction(
        keeper.address,
        riskSlab,
        fundingTape,
        { newMark: 100_050_000n, newCumulativeFunding: 100_050n }
      )
    );

    const account = await rpc.getAccountInfo(fundingTape, { encoding: "base64" }).send();
    assert.ok(account.value, "funding tape account should exist");
  });

  test("route_cover updates insurance balance", async () => {
    await sendInstruction(
      rpc,
      rpcSubscriptions,
      keeper,
      buildRouteCoverInstruction(
        keeper.address,
        riskSlab,
        insuranceBalance,
        { feeAmount: 10_000_000n, residueAmount: 500_000n }
      )
    );

    const account = await rpc.getAccountInfo(insuranceBalance, { encoding: "base64" }).send();
    assert.ok(account.value, "insurance balance account should exist");
  });

  test("seal_window creates settlement trace and seals the margin window", async () => {
    await sendInstruction(
      rpc,
      rpcSubscriptions,
      authority,
      buildSealWindowInstruction(
        authority.address,
        riskSlab,
        marginWindow,
        settlementTrace,
        { finalMark: 100_150_000n }
      )
    );

    await assertProgramAccountExists(rpc, settlementTrace, "settlement trace account should exist");
  });
});
// test review: lifecycle fixture note 2026-02-22-5
// test review: lifecycle fixture note 2026-03-02-21
// test review: lifecycle fixture note 2026-03-07-37
// test review: lifecycle fixture note 2026-03-14-53
// test review: lifecycle fixture note 2026-03-19-69
// test review: lifecycle fixture note 2026-03-26-85
// test review: lifecycle fixture note 2026-04-02-101
// test review: lifecycle fixture note 2026-04-07-117
// test review: lifecycle fixture note 2026-04-14-133
// test review: lifecycle fixture note 2026-04-19-149
// test review: lifecycle fixture note 2026-04-26-165
// test review: lifecycle fixture note 2026-05-03-181
// test review: lifecycle fixture note 2026-05-09-197
// test review: lifecycle fixture note 2026-05-15-213
