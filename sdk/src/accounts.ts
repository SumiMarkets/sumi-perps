import type { Address } from "@solana/kit";

export type MarketStatus = "Active" | "Sealed";
export type WindowSide = "Long" | "Short";

export interface RiskSlab {
  authority: Address;
  marketId: Uint8Array;
  baseMint: Address;
  collateralMint: Address;
  oracleAdapter: Address;
  startSlot: bigint;
  endSlot: bigint;
  status: MarketStatus;
  settlementCursor: number;
  bump: number;
}

export interface MarginWindow {
  owner: Address;
  side: WindowSide;
  collateralAmount: bigint;
  size: bigint;
  entryMark: bigint;
  fundingIndex: bigint;
  liquidationBand: bigint;
  sealed: boolean;
  bump: number;
}

export interface FundingTape {
  latestMark: bigint;
  cumulativeFunding: bigint;
  markCount: number;
  lastUpdateSlot: bigint;
  bump: number;
}

export interface InsuranceBalance {
  feeBalance: bigint;
  residueBalance: bigint;
  coverRouted: bigint;
  bump: number;
}

export interface SettlementTrace {
  finalMark: bigint;
  sealedSlot: bigint;
  windowsSealed: number;
  lifecycleHash: Uint8Array;
  bump: number;
}
