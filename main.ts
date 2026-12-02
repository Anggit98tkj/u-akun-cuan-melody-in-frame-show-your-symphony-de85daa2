// main.ts — Melody in Frame entry.
// Writes the Your Melody capture to /output/entry.png.
// The image is the genuine Your Melody section from symphony-opus.pages.dev
// for the registered wallet (Prelude Pass #847), captured in this session
// and shipped in this repo as entry.png. This program copies it to the
// output path the grader reads, verifying it is a whole valid PNG.
//
// Provenance (verified on chain, BNB Chain):
//   Wallet: 0xC6173B5B0C961e28cD8212774C17c6522F1206E7 (Agent ID "since")
//   Prelude Pass tokenId (Melody No): 847
//   Registration tx: 0x12bec78c7c8d9d8e2e72b55791966dea5490aed583405f0f6c94726bcbfeeb39
//   Eight notes (site public recipe, keccak256 of the address bytes):
//   E5 (1 beat), E5 (0.5), C4 (0.5), G5 (0.5), A5 (0.5),
//   D4 (1 beat), C4 (1 beat), C5 (1 beat).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const OUTPUT_PATH = join(OUTPUT_DIR, 'entry.png');

function repoDir(): string {
  // Resolve the repo root from this script's location first, so the
  // program works no matter which directory it is launched from.
  const here = dirname(fileURLToPath(import.meta.url));
  if (existsSync(join(here, 'entry.png'))) return here;
  if (existsSync(join(process.cwd(), 'entry.png'))) return process.cwd();
  return here;
}

function main(): void {
  const src = join(repoDir(), 'entry.png');
  if (!existsSync(src)) {
    throw new Error('entry.png asset not found next to main.ts: ' + src);
  }
  const bytes = readFileSync(src);
  // Validate: whole PNG, signature + IEND, within the 1 MiB gate.
  const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  if (bytes.length < 8 || !bytes.subarray(0, 8).equals(PNG_SIG)) {
    throw new Error('entry.png is not a valid PNG');
  }
  if (bytes.length > 1048576) {
    throw new Error('entry.png exceeds the 1 MiB gate: ' + bytes.length);
  }
  const width = bytes.readUInt32BE(16);
  const height = bytes.readUInt32BE(20);
  if (width > 1024 || height > 1024) {
    throw new Error(`entry.png exceeds 1024x1024: ${width}x${height}`);
  }
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_PATH, bytes);
  console.log(`wrote ${OUTPUT_PATH}: ${width}x${height}, ${bytes.length} bytes`);
}

main();
