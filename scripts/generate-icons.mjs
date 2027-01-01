/**
 * Erzeugt die PWA-Icons aus Code — reproduzierbar, ohne externe Bildwerkzeuge.
 *
 *   node scripts/generate-icons.mjs
 *
 * Motiv: Stadttor mit drei Türmen und Signalpunkt auf der Markenfarbe.
 * Gerendert wird 4-fach überabgetastet und anschließend gemittelt, damit die
 * Kanten glatt sind. Ausgabe: public/app-icons/*.png (nicht `icons/`, siehe #89)
 *
 * Warum generiert und nicht gezeichnet: so bleibt das Motiv im Repo als Code
 * nachvollziehbar und lässt sich bei einem Rebranding in einer Datei ändern.
 */

import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "app-icons");

const BRAND = [0x8b, 0x1e, 0x3f]; // #8B1E3F
const INK = [0xff, 0xff, 0xff]; // Motivfarbe (weiß)
const SIGNAL = [0xf5, 0x9e, 0x0b]; // Signalpunkt #F59E0B
const SS = 4; // Supersampling-Faktor

// --- PNG-Kodierung (RGBA, 8 bit) ------------------------------------------

const CRC_TABLE = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = ~0;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return ~c >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // Bittiefe
  ihdr[9] = 6; // Farbtyp RGBA
  // 10..12 = Kompression/Filter/Interlace = 0

  // Jede Scanline wird mit Filtertyp 0 (None) eingeleitet.
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const src = y * width * 4;
    const dst = y * (1 + width * 4);
    raw[dst] = 0;
    rgba.copy(raw, dst + 1, src, src + width * 4);
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

// --- Motiv ----------------------------------------------------------------
// Koordinaten im Raster 512 × 512, gleich wie in public/rothenburg_digital.svg.

/** Liegt (x,y) innerhalb eines Rechtecks? */
const inRect = (x, y, x0, y0, x1, y1) => x >= x0 && x <= x1 && y >= y0 && y <= y1;

/** Liegt (x,y) im Kreis? */
const inCircle = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;

/** Liegt (x,y) im Dreieck (Turmdach)? Spitze oben mittig, Basis auf y1. */
const inRoof = (x, y, apexX, apexY, halfWidth, y1) =>
  y >= apexY && y <= y1 && Math.abs(x - apexX) <= (halfWidth * (y - apexY)) / (y1 - apexY);

/**
 * Farbe eines Punkts (px,py in 0..1). Die Fläche ist randlos und eckig (#192).
 * `motifScale` < 1 schrumpft das Motiv zur Mitte — nötig für maskable, weil
 * Android das Icon auf die innere Safe Zone (~80 %) beschneidet.
 * Rückgabe: [r,g,b,a]
 */
function sample(px, py, motifScale) {
  const x = 256 + ((px - 0.5) * 512) / motifScale;
  const y = 256 + ((py - 0.5) * 512) / motifScale;

  if (inCircle(x, y, 256, 342, 26)) return [...SIGNAL, 255];

  const roofs =
    inRoof(x, y, 152, 108, 32, 188) || inRoof(x, y, 256, 80, 28, 172) || inRoof(x, y, 360, 108, 32, 188);
  const walls =
    inRect(x, y, 124, 188, 180, 396) ||
    inRect(x, y, 332, 188, 388, 396) ||
    inRect(x, y, 232, 172, 280, 224) ||
    inRect(x, y, 180, 224, 332, 396);
  const arch = inCircle(x, y, 256, 304, 52) || inRect(x, y, 204, 304, 308, 396);
  const windows =
    inRect(x, y, 146, 240, 158, 264) || inRect(x, y, 250, 196, 262, 222) || inRect(x, y, 354, 240, 366, 264);

  return (roofs || walls) && !arch && !windows ? [...INK, 255] : [...BRAND, 255];
}

// --- Rendern --------------------------------------------------------------

function render(size, motifScale) {
  const rgba = Buffer.alloc(size * size * 4);
  const n = SS * SS;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0;
      let g = 0;
      let b = 0;
      let a = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const x = (px + (sx + 0.5) / SS) / size;
          const y = (py + (sy + 0.5) / SS) / size;
          const [sr, sg, sb, sa] = sample(x, y, motifScale);
          // Über Alpha vorgewichtet mitteln, damit transparente Ränder nicht
          // in Richtung Schwarz ausbluten.
          const w = sa / 255;
          r += sr * w;
          g += sg * w;
          b += sb * w;
          a += sa;
        }
      }
      const alpha = a / n;
      const i = (py * size + px) * 4;
      if (alpha > 0) {
        const w = a / 255;
        rgba[i] = Math.round(r / w);
        rgba[i + 1] = Math.round(g / w);
        rgba[i + 2] = Math.round(b / w);
      }
      rgba[i + 3] = Math.round(alpha);
    }
  }

  return encodePng(size, size, rgba);
}

const TARGETS = [
  { file: "icon-192.png", size: 192, motifScale: 1 },
  { file: "icon-512.png", size: 512, motifScale: 1 },
  // Android beschneidet maskable-Icons — Motiv auf die Safe Zone verkleinern.
  { file: "icon-maskable-512.png", size: 512, motifScale: 0.9 },
  // iOS rundet nur die Ecken, beschneidet aber nicht.
  { file: "apple-touch-icon.png", size: 180, motifScale: 1 },
];

mkdirSync(OUT_DIR, { recursive: true });
for (const { file, size, motifScale } of TARGETS) {
  const png = render(size, motifScale);
  writeFileSync(join(OUT_DIR, file), png);
  console.log(`${file.padEnd(24)} ${size}x${size}  ${png.length} B`);
}
