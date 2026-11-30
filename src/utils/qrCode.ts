/**
 * Pure TypeScript ISO/IEC 18004 QR Code (Model 2, Byte mode, ECC-M) generator.
 * Zero external dependencies — safe for pure frontend / Netlify builds.
 */

const ECC_M_PARAMS: Record<
  number,
  { totalCodewords: number; ecPerBlock: number; blocks: [number, number][] }
> = {
  1: { totalCodewords: 26, ecPerBlock: 10, blocks: [[1, 16]] },
  2: { totalCodewords: 44, ecPerBlock: 16, blocks: [[1, 28]] },
  3: { totalCodewords: 70, ecPerBlock: 26, blocks: [[1, 44]] },
  4: { totalCodewords: 100, ecPerBlock: 18, blocks: [[2, 32]] },
  5: { totalCodewords: 134, ecPerBlock: 24, blocks: [[2, 43]] },
  6: { totalCodewords: 172, ecPerBlock: 16, blocks: [[4, 27]] },
  7: { totalCodewords: 196, ecPerBlock: 18, blocks: [[4, 31]] },
  8: { totalCodewords: 242, ecPerBlock: 22, blocks: [[2, 38], [2, 39]] },
  9: { totalCodewords: 292, ecPerBlock: 22, blocks: [[3, 36], [2, 37]] },
  10: { totalCodewords: 346, ecPerBlock: 26, blocks: [[4, 43], [1, 44]] },
};

const ALIGNMENT_POSITIONS: Record<number, number[]> = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
};

// GF(256) with primitive polynomial 0x11d
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): number[] {
  let poly = [1];
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEcc(data: number[], ecLen: number): number[] {
  const gen = rsGeneratorPoly(ecLen);
  const res = new Array<number>(ecLen).fill(0);
  for (const byte of data) {
    const factor = byte ^ res[0];
    res.shift();
    res.push(0);
    if (factor !== 0) {
      for (let i = 0; i < ecLen; i++) {
        res[i] ^= gfMul(gen[i + 1], factor);
      }
    }
  }
  return res;
}

function selectVersion(byteLen: number): number {
  for (let v = 1; v <= 10; v++) {
    const info = ECC_M_PARAMS[v];
    const dataBytes = info.blocks.reduce((sum, [count, size]) => sum + count * size, 0);
    // 4 bits mode + 8 bits (v<=9) or 16 bits (v=10) char count + 8*byteLen + 4 bits terminator
    const headerBits = v <= 9 ? 12 : 20;
    if (Math.ceil((headerBits + byteLen * 8) / 8) <= dataBytes) {
      return v;
    }
  }
  throw new Error('QR payload too long');
}

function encodeDataCodewords(bytes: Uint8Array, version: number): number[] {
  const info = ECC_M_PARAMS[version];
  const totalDataBytes = info.blocks.reduce((sum, [c, s]) => sum + c * s, 0);
  const bits: number[] = [];

  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  // Byte mode (0100)
  pushBits(0b0100, 4);
  pushBits(bytes.length, version <= 9 ? 8 : 16);
  for (const b of bytes) {
    pushBits(b, 8);
  }

  const maxBits = totalDataBytes * 8;
  const terminatorLen = Math.min(4, maxBits - bits.length);
  pushBits(0, terminatorLen);

  while (bits.length % 8 !== 0) bits.push(0);

  const codewords: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j];
    codewords.push(byte);
  }

  let padIdx = 0;
  while (codewords.length < totalDataBytes) {
    codewords.push(padIdx % 2 === 0 ? 0xec : 0x11);
    padIdx++;
  }
  return codewords;
}

function buildFinalBitStream(data: number[], version: number): number[] {
  const info = ECC_M_PARAMS[version];
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;

  for (const [count, size] of info.blocks) {
    for (let i = 0; i < count; i++) {
      const slice = data.slice(offset, offset + size);
      offset += size;
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeEcc(slice, info.ecPerBlock));
    }
  }

  const interleaved: number[] = [];
  const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxDataLen; i++) {
    for (const blk of dataBlocks) {
      if (i < blk.length) interleaved.push(blk[i]);
    }
  }
  for (let i = 0; i < info.ecPerBlock; i++) {
    for (const blk of ecBlocks) {
      interleaved.push(blk[i]);
    }
  }

  const bits: number[] = [];
  for (const byte of interleaved) {
    for (let b = 7; b >= 0; b--) bits.push((byte >> b) & 1);
  }
  return bits;
}

function createMatrix(version: number): {
  size: number;
  modules: number[][];
  isFunc: boolean[][];
} {
  const size = version * 4 + 17;
  const modules = Array.from({ length: size }, () => new Array<number>(size).fill(0));
  const isFunc = Array.from({ length: size }, () => new Array<boolean>(size).fill(false));

  const setFunc = (r: number, c: number, val: number) => {
    if (r < 0 || c < 0 || r >= size || c >= size) return;
    modules[r][c] = val;
    isFunc[r][c] = true;
  };

  const drawFinder = (top: number, left: number) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = top + r;
        const cc = left + c;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
        const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
        const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        setFunc(rr, cc, inOuter && (isBorder || isCenter) ? 1 : 0);
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Alignment patterns
  const align = ALIGNMENT_POSITIONS[version];
  for (const ar of align) {
    for (const ac of align) {
      if (isFunc[ar][ac]) continue;
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          const isEdge = Math.abs(r) === 2 || Math.abs(c) === 2;
          const isCenter = r === 0 && c === 0;
          setFunc(ar + r, ac + c, isEdge || isCenter ? 1 : 0);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    setFunc(6, i, i % 2 === 0 ? 1 : 0);
    setFunc(i, 6, i % 2 === 0 ? 1 : 0);
  }

  // Dark module
  setFunc(size - 8, 8, 1);

  // Reserve format info cells
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      isFunc[8][i] = true;
      isFunc[i][8] = true;
    }
  }
  for (let i = size - 8; i < size; i++) {
    isFunc[8][i] = true;
    if (i < size - 7 || i > size - 8) {
      isFunc[i][8] = true;
    }
  }
  for (let i = size - 7; i < size; i++) {
    isFunc[i][8] = true;
  }

  // Reserve version info cells (v >= 7)
  if (version >= 7) {
    for (let i = 0; i < 6; i++) {
      for (let j = 0; j < 3; j++) {
        isFunc[i][size - 11 + j] = true;
        isFunc[size - 11 + j][i] = true;
      }
    }
  }

  return { size, modules, isFunc };
}

function drawFormatInfo(modules: number[][], size: number, mask: number) {
  // ECC-M = 00 -> 5-bit data = (00 << 3) | mask
  const data = (0b00 << 3) | mask;
  let rem = data << 10;
  const poly = 0b10100110111;
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= poly << (i - 10);
  }
  const format = ((data << 10) | rem) ^ 0b101010000010010;

  for (let i = 0; i <= 5; i++) modules[8][i] = (format >> (14 - i)) & 1;
  modules[8][7] = (format >> 8) & 1;
  modules[8][8] = (format >> 7) & 1;
  modules[7][8] = (format >> 6) & 1;
  for (let i = 0; i <= 5; i++) modules[i][8] = (format >> i) & 1;

  for (let i = 0; i < 8; i++) modules[8][size - 1 - i] = (format >> i) & 1;
  for (let i = 0; i < 7; i++) modules[size - 1 - i][8] = (format >> (14 - i)) & 1;
}

function drawVersionInfo(modules: number[][], size: number, version: number) {
  if (version < 7) return;
  let rem = version << 12;
  const poly = 0b1111100100101;
  for (let i = 17; i >= 12; i--) {
    if ((rem >> i) & 1) rem ^= poly << (i - 12);
  }
  const bits = (version << 12) | rem;
  for (let i = 0; i < 18; i++) {
    const bit = (bits >> i) & 1;
    const row = Math.floor(i / 3);
    const col = size - 11 + (i % 3);
    modules[row][col] = bit;
    modules[col][row] = bit;
  }
}

function penaltyScore(modules: number[][], size: number): number {
  let score = 0;
  // Rule 1: 5+ consecutive same-color modules
  for (let r = 0; r < size; r++) {
    let runColor = modules[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      if (modules[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) score += 3 + (runLen - 5);
        runColor = modules[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) score += 3 + (runLen - 5);
  }
  for (let c = 0; c < size; c++) {
    let runColor = modules[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      if (modules[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) score += 3 + (runLen - 5);
        runColor = modules[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) score += 3 + (runLen - 5);
  }
  // Rule 2: 2x2 blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r][c];
      if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
        score += 3;
      }
    }
  }
  return score;
}

const MASK_FNS: Array<(r: number, c: number) => boolean> = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

export function generateQrMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  const version = selectVersion(bytes.length);
  const codewords = encodeDataCodewords(bytes, version);
  const bits = buildFinalBitStream(codewords, version);
  const { size, modules, isFunc } = createMatrix(version);

  // Place data bits in zig-zag columns
  let bitIdx = 0;
  let upward = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc < 2; dc++) {
        const c = col - dc;
        if (!isFunc[r][c]) {
          modules[r][c] = bitIdx < bits.length ? bits[bitIdx++] : 0;
        }
      }
    }
    upward = !upward;
  }

  let bestScore = Infinity;
  let bestGrid: number[][] = [];

  for (let m = 0; m < 8; m++) {
    const candidate = modules.map((row) => [...row]);
    const fn = MASK_FNS[m];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isFunc[r][c] && fn(r, c)) {
          candidate[r][c] ^= 1;
        }
      }
    }
    drawFormatInfo(candidate, size, m);
    drawVersionInfo(candidate, size, version);
    const s = penaltyScore(candidate, size);
    if (s < bestScore) {
      bestScore = s;
      bestGrid = candidate;
    }
  }

  return bestGrid.map((row) => row.map((v) => v === 1));
}
