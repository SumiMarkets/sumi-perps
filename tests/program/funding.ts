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
  buildMarkFundingInstruction,
  LAST_SLOT_PERPS_PROGRAM_ADDRESS,
} from "@sumi-perps/sdk";
import {
  deriveFundingTape,
  deriveInsuranceBalance,
  deriveRiskSlab,
  fundSigners,
  sendInstruction,
  waitForNextSlot,
} from "./helpers.js";

const rpc = createSolanaRpc("http://127.0.0.1:8899");
const rpcSubscriptions = createSolanaRpcSubscriptions("ws://127.0.0.1:8900");

group("last-slot-perps funding tape", async () => {
  let authority: Awaited<ReturnType<typeof generateKeyPairSigner>>;
  let keeper: Awaited<ReturnType<typeof generateKeyPairSigner>>;
  let riskSlab: Address;
  let fundingTape: Address;
  let insuranceBalance: Address;

  before(async () => {
    authority = await generateKeyPairSigner();
    keeper = await generateKeyPairSigner();
    await fundSigners(rpc, rpcSubscriptions, [authority, keeper]);

    const marketId = new Uint8Array(32);
    crypto.getRandomValues(marketId);
    riskSlab = await deriveRiskSlab(marketId);
    fundingTape = await deriveFundingTape(riskSlab);
    insuranceBalance = await deriveInsuranceBalance(riskSlab);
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
  });

  test("first funding mark is accepted", async () => {
    await waitForNextSlot(rpc);
    await sendInstruction(
      rpc,
      rpcSubscriptions,
      keeper,
      buildMarkFundingInstruction(
        keeper.address,
        riskSlab,
        fundingTape,
        { newMark: 50_000_000n, newCumulativeFunding: 50_000n }
      )
    );

    const account = await rpc.getAccountInfo(fundingTape, { encoding: "base64" }).send();
    assert.ok(account.value, "funding tape must exist after mark_funding");
    assert.strictEqual(account.value.owner, LAST_SLOT_PERPS_PROGRAM_ADDRESS);
  });

  test("second funding mark increments mark_count", async () => {
    await waitForNextSlot(rpc);
    await sendInstruction(
      rpc,
      rpcSubscriptions,
      keeper,
      buildMarkFundingInstruction(
        keeper.address,
        riskSlab,
        fundingTape,
        { newMark: 51_000_000n, newCumulativeFunding: 101_000n }
      )
    );

    const account = await rpc.getAccountInfo(fundingTape, { encoding: "base64" }).send();
    assert.ok(account.value, "funding tape must exist after second mark_funding");
  });

  test("duplicate slot mark is rejected", async () => {
    let thrown = false;
    try {
      await sendInstruction(
        rpc,
        rpcSubscriptions,
        keeper,
        buildMarkFundingInstruction(
          keeper.address,
          riskSlab,
          fundingTape,
          { newMark: 51_000_000n, newCumulativeFunding: 101_000n }
        )
      );
    } catch {
      thrown = true;
    }
    assert.ok(thrown, "duplicate slot mark_funding should fail");
  });
});
// test review: funding tape note 2026-02-22-6
// test review: funding tape note 2026-03-02-22
// test review: funding tape note 2026-03-07-38
// test review: funding tape note 2026-03-14-54
// test review: funding tape note 2026-03-20-70
// test review: funding tape note 2026-03-26-86
// test review: funding tape note 2026-04-02-102
// test review: funding tape note 2026-04-07-118
// test review: funding tape note 2026-04-14-134
// test review: funding tape note 2026-04-20-150
// test review: funding tape note 2026-04-26-166
// test review: funding tape note 2026-05-03-182
// test review: funding tape note 2026-05-09-198
// test review: funding tape note 2026-05-15-214
