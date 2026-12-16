// Sofa Fluff Denial — writes the entry picture to /output/entry.png.
// The artwork is an original editorial-cartoon illustration committed beside
// this program as artwork.png (1024x1024, under the 1 MiB gate). This program
// validates the PNG header and dimensions, then copies it to the output path
// the harness grades, honouring MAKEFUN_OUTPUT_DIR when the local grader sets it.

import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const candidates = [join(here, "artwork.png"), join(process.cwd(), "artwork.png")];
const source = candidates.find((p) => existsSync(p));
if (!source) throw new Error("artwork.png not found beside main.ts");

const bytes = readFileSync(source);
const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (bytes.length < 24 || pngSignature.some((b, i) => bytes[i] !== b)) {
  throw new Error("artwork.png is not a PNG file");
}
// IHDR width and height are big-endian uint32s at offsets 16 and 20.
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`artwork.png must be 1024x1024, got ${width}x${height}`);
}
if (statSync(source).size > 1_048_576) {
  throw new Error("artwork.png exceeds the 1 MiB gate");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
copyFileSync(source, join(outputDir, "entry.png"));
console.log(`wrote ${join(outputDir, "entry.png")} (${width}x${height}, ${bytes.length} bytes)`);
