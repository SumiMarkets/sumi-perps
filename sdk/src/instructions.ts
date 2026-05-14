import type { Address, IInstruction, IAccountMeta } from "@solana/kit";
import { address } from "@solana/kit";
import type { WindowSide } from "./accounts.js";

export const LAST_SLOT_PERPS_PROGRAM_ADDRESS: Address = address(
  "GQ6AnPc2m1FYc74QnxXFjGazCsmMjeTDLMhj5UWZc9SY"
);

export const SYSTEM_PROGRAM_ADDRESS: Address = address(
  "11111111111111111111111111111111"
);

export interface InitSlabParams {
  marketId: Uint8Array;
  baseMint: Address;
  collateralMint: Address;
  oracleAdapter: Address;
  endSlot: bigint;
}

export interface OpenWindowParams {
  side: WindowSide;
  collateralAmount: bigint;
  size: bigint;
  entryMark: bigint;
  fundingIndex: bigint;
  liquidationBand: bigint;
}

export interface MarkFundingParams {
  newMark: bigint;
  newCumulativeFunding: bigint;
}

export interface RouteCoverParams {
  feeAmount: bigint;
  residueAmount: bigint;
}

export interface SealWindowParams {
  finalMark: bigint;
}

function encodeU64(value: bigint): Uint8Array {
  const buffer = new ArrayBuffer(8);
  new DataView(buffer).setBigUint64(0, value, true);
  return new Uint8Array(buffer);
}

function encodeFixedBytes(value: Uint8Array, length: number, fieldName: string): Uint8Array {
  if (value.length !== length) {
    throw new RangeError(`${fieldName} must be ${length} bytes`);
  }
  return value;
}

function encodeAddress(value: Address): Uint8Array {
  const alphabet = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";
  let decoded = 0n;

  for (const character of value as string) {
    const digit = alphabet.indexOf(character);
    if (digit === -1) {
      throw new RangeError(`Invalid base58 address character: ${character}`);
    }
    decoded = decoded * 58n + BigInt(digit);
  }

  const bytes = Array<number>();
  while (decoded > 0n) {
    bytes.push(Number(decoded % 256n));
    decoded /= 256n;
  }
  bytes.reverse();

  let leadingZeroes = 0;
  for (const character of value as string) {
    if (character !== "1") {
      break;
    }
    leadingZeroes += 1;
  }

  const result = new Uint8Array(leadingZeroes + bytes.length);
  result.set(bytes, leadingZeroes);
  return encodeFixedBytes(result, 32, "address");
}

function encodeI64(value: bigint): Uint8Array {
  const buffer = new ArrayBuffer(8);
  new DataView(buffer).setBigInt64(0, value, true);
  return new Uint8Array(buffer);
}

function encodeI128(value: bigint): Uint8Array {
  const buffer = new ArrayBuffer(16);
  const view = new DataView(buffer);
  const low = value & 0xFFFFFFFFFFFFFFFFn;
  const high = value >> 64n;
  view.setBigUint64(0, low, true);
  view.setBigInt64(8, high, true);
  return new Uint8Array(buffer);
}

function encodeU32(value: number): Uint8Array {
  const buffer = new ArrayBuffer(4);
  new DataView(buffer).setUint32(0, value, true);
  return new Uint8Array(buffer);
}

function encodeEnum(variant: number): Uint8Array {
  return new Uint8Array([variant]);
}

function buildInstructionData(discriminator: Uint8Array, ...args: Array<Uint8Array>): Uint8Array {
  const totalLength = discriminator.length + args.reduce((sum, arg) => sum + arg.length, 0);
  const result = new Uint8Array(totalLength);
  let offset = 0;
  result.set(discriminator, offset);
  offset += discriminator.length;
  for (const arg of args) {
    result.set(arg, offset);
    offset += arg.length;
  }
  return result;
}

export function buildCloseProofAccountsInstruction(
  authority: Address,
  riskSlab: Address,
  fundingTape: Address,
  insuranceBalance: Address,
  marginWindow: Address,
  settlementTrace: Address
): IInstruction {
  const discriminator = new Uint8Array([72, 216, 140, 174, 173, 122, 120, 122]);

  const accounts: Array<IAccountMeta> = [
    { address: riskSlab, role: 1 },
    { address: fundingTape, role: 1 },
    { address: insuranceBalance, role: 1 },
    { address: marginWindow, role: 1 },
    { address: settlementTrace, role: 1 },
    { address: authority, role: 3 },
  ];

  return {
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    accounts,
    data: discriminator,
  };
}

export function buildInitSlabInstruction(
  authority: Address,
  riskSlab: Address,
  fundingTape: Address,
  insuranceBalance: Address,
  params: InitSlabParams
): IInstruction {
  const discriminator = new Uint8Array([106, 58, 164, 185, 108, 191, 160, 17]);

  const data = buildInstructionData(
    discriminator,
    encodeFixedBytes(params.marketId, 32, "marketId"),
    encodeAddress(params.baseMint),
    encodeAddress(params.collateralMint),
    encodeAddress(params.oracleAdapter),
    encodeU64(params.endSlot)
  );

  const accounts: Array<IAccountMeta> = [
    { address: riskSlab, role: 1 },
    { address: fundingTape, role: 1 },
    { address: insuranceBalance, role: 1 },
    { address: authority, role: 3 },
    { address: SYSTEM_PROGRAM_ADDRESS, role: 0 },
  ];

  return {
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    accounts,
    data,
  };
}

export function buildOpenWindowInstruction(
  owner: Address,
  riskSlab: Address,
  marginWindow: Address,
  params: OpenWindowParams
): IInstruction {
  const discriminator = new Uint8Array([51, 40, 53, 181, 170, 43, 128, 168]);

  const sideVariant = params.side === "Long" ? 0 : 1;

  const data = buildInstructionData(
    discriminator,
    encodeEnum(sideVariant),
    encodeU64(params.collateralAmount),
    encodeU64(params.size),
    encodeI64(params.entryMark),
    encodeI64(params.fundingIndex),
    encodeU64(params.liquidationBand)
  );

  const accounts: Array<IAccountMeta> = [
    { address: riskSlab, role: 0 },
    { address: marginWindow, role: 1 },
    { address: owner, role: 3 },
    { address: SYSTEM_PROGRAM_ADDRESS, role: 0 },
  ];

  return {
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    accounts,
    data,
  };
}

export function buildMarkFundingInstruction(
  keeper: Address,
  riskSlab: Address,
  fundingTape: Address,
  params: MarkFundingParams
): IInstruction {
  const discriminator = new Uint8Array([72, 186, 162, 87, 94, 206, 203, 11]);

  const data = buildInstructionData(
    discriminator,
    encodeI64(params.newMark),
    encodeI128(params.newCumulativeFunding)
  );

  const accounts: Array<IAccountMeta> = [
    { address: riskSlab, role: 0 },
    { address: fundingTape, role: 1 },
    { address: keeper, role: 2 },
  ];

  return {
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    accounts,
    data,
  };
}

export function buildRouteCoverInstruction(
  keeper: Address,
  riskSlab: Address,
  insuranceBalance: Address,
  params: RouteCoverParams
): IInstruction {
  const discriminator = new Uint8Array([92, 244, 21, 188, 124, 8, 135, 216]);

  const data = buildInstructionData(
    discriminator,
    encodeU64(params.feeAmount),
    encodeU64(params.residueAmount)
  );

  const accounts: Array<IAccountMeta> = [
    { address: riskSlab, role: 0 },
    { address: insuranceBalance, role: 1 },
    { address: keeper, role: 2 },
  ];

  return {
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    accounts,
    data,
  };
}

export function buildSealWindowInstruction(
  authority: Address,
  riskSlab: Address,
  marginWindow: Address,
  settlementTrace: Address,
  params: SealWindowParams
): IInstruction {
  const discriminator = new Uint8Array([98, 229, 160, 43, 167, 17, 175, 195]);

  const data = buildInstructionData(
    discriminator,
    encodeI64(params.finalMark)
  );

  const accounts: Array<IAccountMeta> = [
    { address: riskSlab, role: 1 },
    { address: marginWindow, role: 1 },
    { address: settlementTrace, role: 1 },
    { address: authority, role: 3 },
    { address: SYSTEM_PROGRAM_ADDRESS, role: 0 },
  ];

  return {
    programAddress: LAST_SLOT_PERPS_PROGRAM_ADDRESS,
    accounts,
    data,
  };
}
// sdk review: builder parity note 2026-02-20-3
// sdk review: builder parity note 2026-03-01-19
// sdk review: builder parity note 2026-03-06-35
// sdk review: builder parity note 2026-03-13-51
// sdk review: builder parity note 2026-03-18-67
// sdk review: builder parity note 2026-03-25-83
// sdk review: builder parity note 2026-04-01-99
// sdk review: builder parity note 2026-04-07-115
// sdk review: builder parity note 2026-04-14-131
// sdk review: builder parity note 2026-04-18-147
// sdk review: builder parity note 2026-04-25-163
// sdk review: builder parity note 2026-05-02-179
// sdk review: builder parity note 2026-05-09-195
// sdk review: builder parity note 2026-05-14-211
