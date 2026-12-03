// Renders branding/logo-512.png (same shape as the header logo) without extra dependencies.
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const SIZE = 512, SS = 4, VIEW = 40, OFFSET = 4; // viewBox -4 -4 40 40
const BG = [0x07, 0x0a, 0x12], GOLD = [0xe2, 0xc1, 0x5d];
const HEX = [[16, 2], [28, 9], [28, 23], [16, 30], [4, 23], [4, 9]];
// Outward edge lines (unit normal n, offset d) of the convex hexagon; max signed distance = miter-joined distance.
const EDGES = HEX.map(([x1, y1], i) => {
  const [x2, y2] = HEX[(i + 1) % HEX.length];
  const len = Math.hypot(x2 - x1, y2 - y1);
  const n = [(y2 - y1) / len, -(x2 - x1) / len];
  return { n, d: n[0] * x1 + n[1] * y1 };
});
const hexDist = (x, y) => Math.max(...EDGES.map(({ n, d }) => n[0] * x + n[1] * y - d));
const isGold = (x, y) => Math.abs(hexDist(x, y)) <= 1 || Math.hypot(x - 16, y - 16) <= 5;

const raw = Buffer.alloc(SIZE * (SIZE * 3 + 1));
for (let py = 0; py < SIZE; py++) {
  raw[py * (SIZE * 3 + 1)] = 0; // filter: none
  for (let px = 0; px < SIZE; px++) {
    let hits = 0;
    for (let sy = 0; sy < SS; sy++)
      for (let sx = 0; sx < SS; sx++)
        if (isGold(((px + (sx + 0.5) / SS) / SIZE) * VIEW - OFFSET, ((py + (sy + 0.5) / SS) / SIZE) * VIEW - OFFSET)) hits++;
    const a = hits / (SS * SS);
    const o = py * (SIZE * 3 + 1) + 1 + px * 3;
    for (let c = 0; c < 3; c++) raw[o + c] = Math.round(BG[c] + (GOLD[c] - BG[c]) * a);
  }
}

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(SIZE, 0); ihdr.writeUInt32BE(SIZE, 4);
ihdr[8] = 8; ihdr[9] = 2; // 8-bit RGB
writeFileSync(
  new URL('../branding/logo-512.png', import.meta.url),
  Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))])
);
console.log('branding/logo-512.png written');
