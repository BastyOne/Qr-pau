/**
 * Pure-JS ISO/IEC 18004 QR Code Generator (Byte mode, Versions 1-14, ECC L/M/Q/H).
 * Zero dependencies — works 100% offline.
 */
(function (global) {
  "use strict";

  // Galois Field GF(256) with primitive polynomial 0x11d
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsEncode(data, ecLen) {
    const gen = rsGeneratorPoly(ecLen);
    const res = new Uint8Array(data.length + ecLen);
    res.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // Alignment pattern center positions per version (1..14)
  const ALIGN = [
    [],
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50],
    [6, 30, 54],
    [6, 32, 58],
    [6, 34, 62],
    [6, 26, 46, 66],
  ];

  // RS block specs: [ecCodewordsPerBlock, countG1, dataG1, countG2, dataG2]
  // ECC levels: L=1, M=0, Q=3, H=2 (format indicator bits)
  const RS_SPECS = {
    M: [
      null,
      [10, 1, 16, 0, 0],
      [16, 1, 28, 0, 0],
      [26, 1, 44, 0, 0],
      [18, 2, 32, 0, 0],
      [24, 2, 43, 0, 0],
      [16, 4, 27, 0, 0],
      [18, 4, 31, 0, 0],
      [22, 2, 38, 2, 39],
      [22, 3, 36, 2, 37],
      [26, 4, 43, 1, 44],
      [30, 1, 50, 4, 51],
      [22, 6, 36, 2, 37],
      [22, 8, 37, 1, 38],
      [24, 4, 40, 5, 41],
    ],
    Q: [
      null,
      [13, 1, 13, 0, 0],
      [22, 1, 22, 0, 0],
      [18, 2, 17, 0, 0],
      [26, 2, 24, 0, 0],
      [18, 2, 15, 2, 16],
      [24, 4, 19, 0, 0],
      [18, 2, 14, 4, 15],
      [22, 4, 18, 2, 19],
      [20, 4, 16, 4, 17],
      [24, 6, 19, 2, 20],
      [28, 4, 22, 4, 23],
      [26, 4, 20, 6, 21],
      [24, 8, 20, 4, 21],
      [20, 11, 16, 5, 17],
    ],
    H: [
      null,
      [17, 1, 9, 0, 0],
      [28, 1, 16, 0, 0],
      [22, 2, 13, 0, 0],
      [16, 4, 9, 0, 0],
      [22, 2, 11, 2, 12],
      [28, 4, 15, 0, 0],
      [26, 4, 13, 1, 14],
      [26, 4, 14, 2, 15],
      [24, 4, 12, 4, 13],
      [28, 6, 15, 2, 16],
      [24, 3, 12, 8, 13],
      [28, 7, 14, 4, 15],
      [22, 12, 11, 4, 12],
      [24, 11, 12, 5, 13],
    ],
  };

  const ECC_BITS = { L: 1, M: 0, Q: 3, H: 2 };

  function totalDataCodewords(spec) {
    return spec[1] * spec[2] + spec[3] * spec[4];
  }

  function toUtf8Bytes(str) {
    if (typeof TextEncoder !== "undefined") {
      return Array.from(new TextEncoder().encode(str));
    }
    const bytes = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else bytes.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    return bytes;
  }

  function bchFormatInfo(eccLevel, maskPattern) {
    const data = (ECC_BITS[eccLevel] << 3) | maskPattern;
    let d = data << 10;
    const g = 0x537;
    for (let i = 14; i >= 10; i--) {
      if ((d >> i) & 1) d ^= g << (i - 10);
    }
    return ((data << 10) | d) ^ 0x5412;
  }

  function bchVersionInfo(version) {
    let d = version << 12;
    const g = 0x1f25;
    for (let i = 17; i >= 12; i--) {
      if ((d >> i) & 1) d ^= g << (i - 12);
    }
    return (version << 12) | d;
  }

  function encodeData(bytes, version, eccLevel) {
    const spec = RS_SPECS[eccLevel][version];
    const capacity = totalDataCodewords(spec);
    const charCountBits = version < 10 ? 8 : 16;

    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    // Byte mode indicator: 0100
    pushBits(0b0100, 4);
    pushBits(bytes.length, charCountBits);
    for (const b of bytes) pushBits(b, 8);

    const maxBits = capacity * 8;
    const termLen = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < termLen; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
      let cw = 0;
      for (let j = 0; j < 8; j++) cw = (cw << 1) | bits[i + j];
      codewords.push(cw);
    }

    const padBytes = [0xec, 0x11];
    let p = 0;
    while (codewords.length < capacity) {
      codewords.push(padBytes[p++ & 1]);
    }

    // Split into RS blocks
    const [ecLen, c1, d1, c2, d2] = spec;
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;

    for (let i = 0; i < c1; i++) {
      const blk = Uint8Array.from(codewords.slice(offset, offset + d1));
      offset += d1;
      dataBlocks.push(blk);
      ecBlocks.push(rsEncode(blk, ecLen));
    }
    for (let i = 0; i < c2; i++) {
      const blk = Uint8Array.from(codewords.slice(offset, offset + d2));
      offset += d2;
      dataBlocks.push(blk);
      ecBlocks.push(rsEncode(blk, ecLen));
    }

    // Interleave data codewords + EC codewords
    const finalBytes = [];
    const maxDataLen = Math.max(d1, d2);
    for (let i = 0; i < maxDataLen; i++) {
      for (const blk of dataBlocks) {
        if (i < blk.length) finalBytes.push(blk[i]);
      }
    }
    for (let i = 0; i < ecLen; i++) {
      for (const blk of ecBlocks) {
        finalBytes.push(blk[i]);
      }
    }

    return finalBytes;
  }

  function createMatrix(size) {
    const modules = Array.from({ length: size }, () => new Int8Array(size).fill(-1));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
    return { size, modules, isFunc };
  }

  function setFunc(m, r, c, val) {
    m.modules[r][c] = val ? 1 : 0;
    m.isFunc[r][c] = 1;
  }

  function placeFinder(m, row, col) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = row + r;
        const cc = col + c;
        if (rr < 0 || cc < 0 || rr >= m.size || cc >= m.size) continue;
        const dark =
          r >= 0 && r <= 6 && c >= 0 && c <= 6 &&
          (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setFunc(m, rr, cc, dark);
      }
    }
  }

  function placeAlignment(m, cr, cc) {
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1;
        setFunc(m, cr + r, cc + c, dark);
      }
    }
  }

  function buildBaseMatrix(version) {
    const size = version * 4 + 17;
    const m = createMatrix(size);

    placeFinder(m, 0, 0);
    placeFinder(m, 0, size - 7);
    placeFinder(m, size - 7, 0);

    // Alignment patterns
    const pos = ALIGN[version];
    for (let i = 0; i < pos.length; i++) {
      for (let j = 0; j < pos.length; j++) {
        const r = pos[i];
        const c = pos[j];
        if (m.isFunc[r][c]) continue;
        placeAlignment(m, r, c);
      }
    }

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      if (!m.isFunc[6][i]) setFunc(m, 6, i, i % 2 === 0);
      if (!m.isFunc[i][6]) setFunc(m, i, 6, i % 2 === 0);
    }

    // Dark module
    setFunc(m, size - 8, 8, true);

    // Reserve format info spots
    for (let i = 0; i < 9; i++) {
      if (!m.isFunc[8][i]) setFunc(m, 8, i, false);
      if (!m.isFunc[i][8]) setFunc(m, i, 8, false);
    }
    for (let i = 0; i < 8; i++) {
      if (!m.isFunc[8][size - 1 - i]) setFunc(m, 8, size - 1 - i, false);
      if (!m.isFunc[size - 1 - i][8]) setFunc(m, size - 1 - i, 8, false);
    }

    // Version info for >= 7
    if (version >= 7) {
      const bits = bchVersionInfo(version);
      for (let i = 0; i < 18; i++) {
        const bit = ((bits >> i) & 1) === 1;
        const a = Math.floor(i / 3);
        const b = (i % 3) + size - 11;
        setFunc(m, a, b, bit);
        setFunc(m, b, a, bit);
      }
    }

    return m;
  }

  function applyFormat(m, eccLevel, mask) {
    const bits = bchFormatInfo(eccLevel, mask);
    const s = m.size;
    for (let i = 0; i < 15; i++) {
      const bit = ((bits >> i) & 1) === 1;
      // Vertical top-left
      if (i < 6) m.modules[i][8] = bit ? 1 : 0;
      else if (i < 8) m.modules[i + 1][8] = bit ? 1 : 0;
      else m.modules[s - 15 + i][8] = bit ? 1 : 0;

      // Horizontal
      if (i < 8) m.modules[8][s - 1 - i] = bit ? 1 : 0;
      else if (i < 9) m.modules[8][15 - i] = bit ? 1 : 0;
      else m.modules[8][14 - i] = bit ? 1 : 0;
    }
  }

  function maskFn(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
      default: return false;
    }
  }

  function placeData(base, dataBytes, mask) {
    const size = base.size;
    const modules = base.modules.map((row) => Int8Array.from(row));
    let bitIdx = 0;
    const totalBits = dataBytes.length * 8;
    let upward = true;

    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        const r = upward ? size - 1 - vert : vert;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (!base.isFunc[r][c]) {
            let dark = false;
            if (bitIdx < totalBits) {
              dark = ((dataBytes[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1) === 1;
              bitIdx++;
            }
            if (maskFn(mask, r, c)) dark = !dark;
            modules[r][c] = dark ? 1 : 0;
          }
        }
      }
      upward = !upward;
    }
    return modules;
  }

  function calcPenalty(modules) {
    const n = modules.length;
    let penalty = 0;

    // Rule 1: Runs in rows/cols
    for (let r = 0; r < n; r++) {
      let run = 1;
      for (let c = 1; c < n; c++) {
        if (modules[r][c] === modules[r][c - 1]) {
          run++;
          if (run === 5) penalty += 3;
          else if (run > 5) penalty += 1;
        } else run = 1;
      }
    }
    for (let c = 0; c < n; c++) {
      let run = 1;
      for (let r = 1; r < n; r++) {
        if (modules[r][c] === modules[r - 1][c]) {
          run++;
          if (run === 5) penalty += 3;
          else if (run > 5) penalty += 1;
        } else run = 1;
      }
    }

    // Rule 2: 2x2 blocks
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = modules[r][c];
        if (v === modules[r][c + 1] && v === modules[r + 1][c] && v === modules[r + 1][c + 1]) {
          penalty += 3;
        }
      }
    }

    // Rule 3: Finder-like patterns
    const pat1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
    const pat2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c <= n - 11; c++) {
        let m1 = true, m2 = true, c1 = true, c2 = true;
        for (let k = 0; k < 11; k++) {
          if (modules[r][c + k] !== pat1[k]) m1 = false;
          if (modules[r][c + k] !== pat2[k]) m2 = false;
          if (modules[c + k][r] !== pat1[k]) c1 = false;
          if (modules[c + k][r] !== pat2[k]) c2 = false;
        }
        if (m1 || m2) penalty += 40;
        if (c1 || c2) penalty += 40;
      }
    }

    // Rule 4: Dark ratio
    let dark = 0;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) dark += modules[r][c];
    }
    const pct = (dark * 100) / (n * n);
    penalty += Math.floor(Math.abs(pct - 50) / 5) * 10;

    return penalty;
  }

  /**
   * Generates a QR Code matrix for `text`.
   * Returns { version, size, modules, eccLevel }.
   */
  function generateQR(text, eccLevel = "H") {
    const level = RS_SPECS[eccLevel] ? eccLevel : "H";
    const bytes = toUtf8Bytes(text);

    // Choose smallest version that fits
    let version = 1;
    for (; version <= 14; version++) {
      const cap = totalDataCodewords(RS_SPECS[level][version]);
      const headerBits = 4 + (version < 10 ? 8 : 16);
      if (headerBits + bytes.length * 8 <= cap * 8) break;
    }
    if (version > 14) {
      throw new Error("La URL es demasiado larga para este QR (máx ~190 caracteres en nivel H).");
    }

    const codewords = encodeData(bytes, version, level);
    const base = buildBaseMatrix(version);

    let bestModules = null;
    let bestScore = Infinity;

    for (let mask = 0; mask < 8; mask++) {
      const candidate = placeData(base, codewords, mask);
      applyFormat({ size: base.size, modules: candidate }, level, mask);
      const score = calcPenalty(candidate);
      if (score < bestScore) {
        bestScore = score;
        bestModules = candidate;
      }
    }

    return {
      version,
      size: base.size,
      eccLevel: level,
      modules: bestModules,
    };
  }

  global.QREngine = { generateQR };
})(typeof window !== "undefined" ? window : globalThis);
