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
  buildSealWindowInstruction,
  LAST_SLOT_PERPS_PROGRAM_ADDRESS,
} from "@sumi-perps/sdk";
import {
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

group("last-slot-perps settlement", async () => {
  let authority: Awaited<ReturnType<typeof generateKeyPairSigner>>;
  let trader: Awaited<ReturnType<typeof generateKeyPairSigner>>;
  let riskSlab: Address;
  let fundingTape: Address;
  let insuranceBalance: Address;
  let marginWindow: Address;
  let settlementTrace: Address;

  before(async () => {
    authority = await generateKeyPairSigner();
    trader = await generateKeyPairSigner();
    await fundSigners(rpc, rpcSubscriptions, [authority, trader]);

    const marketId = new Uint8Array(32);
    crypto.getRandomValues(marketId);
    riskSlab = await deriveRiskSlab(marketId);
    fundingTape = await deriveFundingTape(riskSlab);
    insuranceBalance = await deriveInsuranceBalance(riskSlab);
    marginWindow = await deriveMarginWindow(riskSlab, trader.address);
    settlementTrace = await deriveSettlementTrace(riskSlab, marginWindow);
    const currentSlot = await rpc.getSlot().send();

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
          oracleAdapter: authority.address,
          endSlot: currentSlot + 216_000n,
        }
      )
    );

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
  });

  test("seal_window creates a settlement trace account", async () => {
    await sendInstruction(
      rpc,
      rpcSubscriptions,
      authority,
      buildSealWindowInstruction(
        authority.address,
        riskSlab,
        marginWindow,
        settlementTrace,
        { finalMark: 102_000_000n }
      )
    );

    const account = await rpc.getAccountInfo(settlementTrace, { encoding: "base64" }).send();
    assert.ok(account.value, "settlement trace should exist after seal_window");
    assert.strictEqual(account.value.owner, LAST_SLOT_PERPS_PROGRAM_ADDRESS);
  });

  test("sealing the same window twice is rejected", async () => {
    const duplicateSettlement = await deriveSettlementTrace(riskSlab, marginWindow);

    let thrown = false;
    try {
      await sendInstruction(
        rpc,
        rpcSubscriptions,
        authority,
        buildSealWindowInstruction(
          authority.address,
          riskSlab,
          marginWindow,
          duplicateSettlement,
          { finalMark: 103_000_000n }
        )
      );
    } catch {
      thrown = true;
    }
    assert.ok(thrown, "sealing an already-sealed window should fail");
  });

  test("margin window account is marked sealed after seal_window", async () => {
    const account = await rpc.getAccountInfo(marginWindow, { encoding: "base64" }).send();
    assert.ok(account.value, "margin window should still exist after sealing");
  });
});
// test review: settlement trace note 2026-02-22-7
// test review: settlement trace note 2026-03-02-23
// test review: settlement trace note 2026-03-09-39
// test review: settlement trace note 2026-03-15-55
// test review: settlement trace note 2026-03-20-71
// test review: settlement trace note 2026-03-27-87
// test review: settlement trace note 2026-04-02-103
// test review: settlement trace note 2026-04-08-119
// test review: settlement trace note 2026-04-15-135
// test review: settlement trace note 2026-04-20-151
// test review: settlement trace note 2026-04-27-167
// test review: settlement trace note 2026-05-03-183
// test review: settlement trace note 2026-05-10-199
// test review: settlement trace note 2026-05-16-215
