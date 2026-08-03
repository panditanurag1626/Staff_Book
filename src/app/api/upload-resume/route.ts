import { NextRequest, NextResponse } from "next/server";
import { inflateRaw as inflateRawCb } from "node:zlib";
import { promisify } from "node:util";

const inflateRaw = promisify(inflateRawCb);
const MAX_FILE_SIZE = 16 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get("content-type") || "";
    if (!contentType.includes("multipart/form-data")) {
      return NextResponse.json({ ok: false, message: "Expected multipart/form-data" }, { status: 400 });
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const clientExtractedText = formData.get("extractedText") as string | null;
    if (!file) {
      return NextResponse.json({ ok: false, message: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ ok: false, message: "File too large (max 16 MB)" }, { status: 400 });
    }

    const fileName = file.name.toLowerCase();
    const mimeType = file.type || "";

    let rawText = "";

    if (clientExtractedText && clientExtractedText.trim().length > 10) {
      rawText = clientExtractedText;
      console.log(`[Upload] Using client-extracted text: ${rawText.length} chars`);
    } else {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      let fileType = "";

      if (fileName.endsWith(".txt") || mimeType === "text/plain") {
        fileType = "txt";
        rawText = buffer.toString("utf-8");
      } else if (fileName.endsWith(".docx") || mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
        fileType = "docx";
        rawText = await extractDocxText(buffer);
      } else if (fileName.endsWith(".pdf") || mimeType === "application/pdf") {
        fileType = "pdf";
        rawText = await extractPdfText(buffer);
      } else if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) {
        fileType = "pdf";
        rawText = await extractPdfText(buffer);
      } else if (buffer[0] === 0x50 && buffer[1] === 0x4B && buffer[2] === 0x03 && buffer[3] === 0x04) {
        fileType = "docx";
        rawText = await extractDocxText(buffer);
      } else if (mimeType.startsWith("image/")) {
        return NextResponse.json({
          ok: false,
          message: "Image OCR not supported yet. Please upload a PDF, DOCX, or TXT file.",
        }, { status: 400 });
      } else {
        return NextResponse.json({ ok: false, message: "Unsupported file type" }, { status: 400 });
      }
    }

    const rawExtracted = rawText
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, " ")
      .replace(/\t/g, " ")
      .replace(/[^\S\n]+/g, " ")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    rawText = sanitizeExtractedText(rawExtracted);

    console.log(`[Upload] File: ${file.name}, Extracted: ${rawText.length} chars`);
    console.log(`[Upload] First 200 chars: ${rawText.substring(0, 200)}`);

    if (!rawText || rawText.trim().length < 10) {
      console.error("PDF extraction failed. File:", file.name, "Size:", file.size, "Extracted:", rawText.length, "chars");
      return NextResponse.json({
        ok: false,
        message: "Could not extract enough text from file. The file may be scanned/image-based. Try a different file.",
      }, { status: 400 });
    }

    const parsedResume = parseResumeText(rawText);
    const atsScores = computeAtsScores(parsedResume);
    const uploadId = generateId();

    return NextResponse.json({
      status: 200,
      statusText: "OK",
      message: "Resume uploaded and parsed successfully",
      upload_id: uploadId,
      resume_file: file.name,
      schema: "jsonresume",
      data: parsedResume,
      ats_scores: atsScores,
    });
  } catch (err: any) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { status: 500, statusText: "Internal Server Error", message: err?.message || "Failed to process resume", error_code: "PARSE_FAILED", data: null },
      { status: 500 },
    );
  }
}

function generateId(): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).substring(2, 10);
  return `${ts}${rand}`;
}

async function extractPdfText(buffer: Buffer): Promise<string> {
  const str = buffer.toString("latin1");
  const winAnsiMap = buildWinAnsiMap();

  // PASS 1: Decompress ALL streams, collect CMaps + content streams
  const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  const decompressedStreams: Buffer[] = [];
  let streamMatch;

  while ((streamMatch = streamRegex.exec(str)) !== null) {
    const rawContent = streamMatch[1];
    const streamBuf = Buffer.from(rawContent, "latin1");
    let decompressed: Buffer;
    try {
      decompressed = await inflateRaw(streamBuf);
    } catch {
      decompressed = streamBuf;
    }
    decompressedStreams.push(decompressed);
  }

  // Also try decompressing from the raw string directly (some PDFs have different stream markers)
  const altRegex = /stream\s*\n([\s\S]*?)\nendstream/g;
  let altMatch;
  while ((altMatch = altRegex.exec(str)) !== null) {
    const rawContent = altMatch[1];
    const streamBuf = Buffer.from(rawContent, "latin1");
    try {
      const decompressed = await inflateRaw(streamBuf);
      // Only add if not already captured (check size)
      const isNew = decompressedStreams.every((d) => d.length !== decompressed.length || !d.equals(decompressed));
      if (isNew) decompressedStreams.push(decompressed);
    } catch { /* skip */ }
  }

  // Parse CMaps from ALL decompressed streams
  const cmaps = new Map<number, string>();
  for (const ds of decompressedStreams) {
    const dsStr = ds.toString("latin1");
    parseCMapsFromStr(dsStr, cmaps);
  }
  // Also parse from raw string as fallback
  parseCMapsFromStr(str, cmaps);

  console.log(`[PDF] Decompressed ${decompressedStreams.length} streams, found ${cmaps.size} CMap entries`);

  // PASS 2: Try multiple extraction strategies and pick the best result
  const normalParts: string[] = [];
  const identityParts: string[] = [];

  for (const ds of decompressedStreams) {
    const blockStr = ds.toString("latin1");
    if (/T[jJ]\b|\bTf\b|\bTm\b/.test(blockStr)) {
      const decoded = extractTextFromContentStream(blockStr, cmaps, winAnsiMap);
      if (decoded && decoded.trim().length > 2) normalParts.push(decoded);
      const identityDecoded = tryIdentityHexDecode(blockStr, cmaps);
      if (identityDecoded) identityParts.push(identityDecoded);
    }
  }

  // Also try extracting from raw (uncompressed) streams
  if (normalParts.length === 0) {
    const fallback = extractTextFromContentStream(str, cmaps, winAnsiMap);
    if (fallback) normalParts.push(fallback);
  }

  // Score both approaches - prefer the one with more readable content
  const normalText = normalParts.join("\n");
  const identityText = identityParts.join("\n");
  const normalScore = countReadableChars(normalText);
  const identityScore = countReadableChars(identityText);

  const allTextParts: string[] = [];
  if (identityScore > normalScore && identityText.trim().length > 0) {
    allTextParts.push(identityText);
  } else if (normalText.trim().length > 0) {
    allTextParts.push(normalText);
  }

  // Last resort: readable ASCII extraction with cleanup
  if (allTextParts.length === 0 || allTextParts.join("").replace(/\s/g, "").length < 20) {
    const readable = extractReadableAscii(buffer);
    if (readable) allTextParts.push(readable);
  }

  return sanitizeExtractedText(allTextParts.join("\n"));
}

// Try to decode hex strings as Identity-H / CIDFont encoded text
// Tries 2-byte chunks (common for CIDFont) and 4-byte chunks, picks best result
function tryIdentityHexDecode(stream: string, cmaps: Map<number, string>): string {
  // Collect all hex segments from TJ arrays and standalone Tj
  const hexSegments: string[] = [];

  const hexArrayRegex = /\[([^\]]*)\]\s*TJ/g;
  let m;
  while ((m = hexArrayRegex.exec(stream)) !== null) {
    const hexSegRegex = /<([0-9A-Fa-f]+)>/g;
    let pm;
    while ((pm = hexSegRegex.exec(m[1])) !== null) {
      const hex = pm[1].replace(/\s/g, "");
      if (hex.length >= 2) hexSegments.push(hex);
    }
  }
  const hexTjRegex = /<([0-9A-Fa-f]+)>\s*Tj/g;
  while ((m = hexTjRegex.exec(stream)) !== null) {
    const hex = m[1].replace(/\s/g, "");
    if (hex.length >= 2) hexSegments.push(hex);
  }

  if (hexSegments.length === 0) return "";

  // Try 2-byte decoding (most common for CIDFont / Identity-H)
  const decoded2 = decodeHexSegments(hexSegments, 4, cmaps);
  // Try 1-byte decoding (some fonts use single-byte char codes)
  const decoded1 = decodeHexSegments(hexSegments, 2, cmaps);

  // Pick the result with more readable characters
  const score2 = countReadableChars(decoded2);
  const score1 = countReadableChars(decoded1);
  return score2 >= score1 ? decoded2 : decoded1;
}

function decodeHexSegments(segments: string[], chunkSize: number, cmaps: Map<number, string>): string {
  const parts: string[] = [];
  for (const hex of segments) {
    let decoded = "";
    for (let i = 0; i < hex.length; i += chunkSize) {
      const chunk = hex.substring(i, i + chunkSize);
      if (chunk.length < chunkSize) break;
      const code = parseInt(chunk, 16);
      if (cmaps.has(code)) { decoded += cmaps.get(code)!; }
      else if (code >= 0x20 && code < 0x7F) { decoded += String.fromCharCode(code); }
      else if (code >= 0x0080 && code <= 0xFFFF) {
        try { decoded += String.fromCharCode(code); } catch { /* skip */ }
      }
    }
    if (decoded.trim()) parts.push(decoded);
  }
  return parts.join(" ").trim();
}

function countReadableChars(text: string): number {
  let count = 0;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if ((c >= 0x41 && c <= 0x5A) || (c >= 0x61 && c <= 0x7A)) count += 2; // letters
    else if (c >= 0x20 && c < 0x7F) count += 1; // printable ASCII
  }
  return count;
}

function extractTextFromContentStream(stream: string, cmaps: Map<number, string>, winAnsi: Map<number, string>): string {
  const parts: string[] = [];

  // Handle escaped parentheses in Tj strings
  const tjRegex = /\((?:[^\\)]|\\.)*\)\s*Tj/g;
  let m;
  while ((m = tjRegex.exec(stream)) !== null) {
    const raw = m[0].replace(/\)\s*Tj$/, "");
    const decoded = decodePdfString(raw, cmaps, winAnsi);
    if (decoded) parts.push(decoded);
  }

  const tjArrayRegex = /\[([^\]]*)\]\s*TJ/g;
  while ((m = tjArrayRegex.exec(stream)) !== null) {
    const inner = m[1];
    const segments: string[] = [];

    // Hex segments in TJ arrays
    const hexSegRegex = /<([0-9A-Fa-f]+)>/g;
    let pm;
    while ((pm = hexSegRegex.exec(inner)) !== null) {
      const decoded = decodeHexString(pm[1], cmaps, winAnsi);
      if (decoded) segments.push(decoded);
    }

    // Parenthesized segments in TJ arrays (handle escapes)
    const parenSegRegex = /\((?:[^\\)]|\\.)*\)/g;
    while ((pm = parenSegRegex.exec(inner)) !== null) {
      const decoded = decodePdfString(pm[0], cmaps, winAnsi);
      if (decoded) segments.push(decoded);
    }

    if (segments.length) parts.push(segments.join(""));
  }

  const hexTjRegex = /<([0-9A-Fa-f]+)>\s*Tj/g;
  while ((m = hexTjRegex.exec(stream)) !== null) {
    const decoded = decodeHexString(m[1], cmaps, winAnsi);
    if (decoded) parts.push(decoded);
  }

  const textLines = parts.join(" ").split(/\s+/).filter((w) => w.length > 0);
  return textLines.join(" ");
}

function decodePdfString(raw: string, cmaps: Map<number, string>, winAnsi: Map<number, string>): string {
  const chars: string[] = [];
  let i = 0;
  while (i < raw.length) {
    const ch = raw.charCodeAt(i);
    if (ch === 0x5C && i + 1 < raw.length) {
      const next = raw.charCodeAt(i + 1);
      if (next === 0x6E) { chars.push("\n"); i += 2; continue; }
      if (next === 0x72) { chars.push("\r"); i += 2; continue; }
      if (next === 0x74) { chars.push("\t"); i += 2; continue; }
      if (next === 0x62) { chars.push("\b"); i += 2; continue; }
      if (next === 0x66) { chars.push("\f"); i += 2; continue; }
      if (next === 0x28 || next === 0x29 || next === 0x5C) { chars.push(String.fromCharCode(next)); i += 2; continue; }
      if (next >= 0x30 && next <= 0x37) {
        let octal = String.fromCharCode(next);
        let j = i + 2;
        while (j < raw.length && j < i + 5 && raw.charCodeAt(j) >= 0x30 && raw.charCodeAt(j) <= 0x37) {
          octal += raw.charCodeAt(j);
          j++;
        }
        const code = parseInt(octal, 8);
        chars.push(String.fromCharCode(code));
        i = j;
        continue;
      }
      chars.push(raw[i + 1]);
      i += 2;
      continue;
    }
    if (ch >= 32 && ch < 127) {
      chars.push(String.fromCharCode(ch));
    }
    i++;
  }

  const result = chars.join("");
  if (result.length === 0) return "";

  // Check if result looks like readable text
  const alphanumericCount = result.replace(/[^a-zA-Z0-9]/g, "").length;
  const printableCount = result.replace(/[^\x20-\x7E]/g, "").length;
  if (printableCount / result.length > 0.6 && alphanumericCount > 2) return result;

  // Try CMap/WinAnsi decoding
  const codes: number[] = [];
  for (let j = 0; j < raw.length; j++) {
    codes.push(raw.charCodeAt(j));
  }

  let decoded = "";
  for (const code of codes) {
    if (cmaps.has(code)) { decoded += cmaps.get(code)!; }
    else if (winAnsi.has(code)) { decoded += winAnsi.get(code)!; }
    else if (code >= 32 && code < 127) { decoded += String.fromCharCode(code); }
  }
  return decoded;
}

function decodeHexString(hex: string, cmaps: Map<number, string>, winAnsi: Map<number, string>): string {
  const clean = hex.replace(/\s/g, "");
  if (clean.length === 0) return "";

  const chars: string[] = [];
  for (let i = 0; i < clean.length; i += 2) {
    const code = parseInt(clean.substring(i, i + 2), 16);
    if (cmaps.has(code)) chars.push(cmaps.get(code)!);
    else if (winAnsi.has(code)) chars.push(winAnsi.get(code)!);
    else if (code >= 32 && code < 127) chars.push(String.fromCharCode(code));
  }
  return chars.join("");
}

function parseCMaps(pdfStr: string): Map<number, string> {
  const map = new Map<number, string>();
  parseCMapsFromStr(pdfStr, map);
  return map;
}

function parseCMapsFromStr(pdfStr: string, map: Map<number, string>): void {
  // beginbfchar mappings
  const bfcharRegex = /beginbfchar\r?\n([\s\S]*?)\r?\nendbfchar/g;
  let m;
  while ((m = bfcharRegex.exec(pdfStr)) !== null) {
    const lines = m[1].split(/\r?\n/);
    for (const line of lines) {
      const parts = line.trim().match(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/);
      if (parts) {
        const key = parseInt(parts[1], 16);
        const val = String.fromCodePoint(parseInt(parts[2], 16));
        map.set(key, val);
      }
    }
  }

  // beginbfrange mappings
  const bfrangeRegex = /beginbfrange\r?\n([\s\S]*?)\r?\nendbfrange/g;
  while ((m = bfrangeRegex.exec(pdfStr)) !== null) {
    const lines = m[1].split(/\r?\n/);
    for (const line of lines) {
      const parts = line.trim().match(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/);
      if (parts) {
        const start = parseInt(parts[1], 16);
        const end = parseInt(parts[2], 16);
        let val = parseInt(parts[3], 16);
        for (let code = start; code <= end; code++) {
          map.set(code, String.fromCodePoint(val++));
        }
      }
    }
  }

  // Some PDFs use beginbfchar without newlines (all on one line)
  const bfcharInline = /beginbfchar\s+(.*?)\s+endbfchar/g;
  while ((m = bfcharInline.exec(pdfStr)) !== null) {
    const entries = m[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g);
    for (const entry of entries) {
      const key = parseInt(entry[1], 16);
      const val = String.fromCodePoint(parseInt(entry[2], 16));
      map.set(key, val);
    }
  }

  const bfrangeInline = /beginbfrange\s+(.*?)\s+endbfrange/g;
  while ((m = bfrangeInline.exec(pdfStr)) !== null) {
    const entries = m[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g);
    for (const entry of entries) {
      const start = parseInt(entry[1], 16);
      const end = parseInt(entry[2], 16);
      let val = parseInt(entry[3], 16);
      for (let code = start; code <= end; code++) {
        map.set(code, String.fromCodePoint(val++));
      }
    }
  }

  // begincidchar mappings (CID-keyed fonts: CID → Unicode string)
  const cidcharRegex = /begincidchar\r?\n([\s\S]*?)\r?\nendcidchar/g;
  while ((m = cidcharRegex.exec(pdfStr)) !== null) {
    const lines = m[1].split(/\r?\n/);
    for (const line of lines) {
      const parts = line.trim().match(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/);
      if (parts) {
        const key = parseInt(parts[1], 16);
        const val = String.fromCodePoint(parseInt(parts[2], 16));
        map.set(key, val);
      }
    }
  }

  // begincidrange mappings (CID-keyed fonts: range of CIDs → Unicode)
  const cidrangeRegex = /begincidrange\r?\n([\s\S]*?)\r?\nendcidrange/g;
  while ((m = cidrangeRegex.exec(pdfStr)) !== null) {
    const lines = m[1].split(/\r?\n/);
    for (const line of lines) {
      const parts = line.trim().match(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/);
      if (parts) {
        const start = parseInt(parts[1], 16);
        const end = parseInt(parts[2], 16);
        let val = parseInt(parts[3], 16);
        for (let code = start; code <= end; code++) {
          map.set(code, String.fromCodePoint(val++));
        }
      }
    }
  }

  // begincidchar inline (no newlines)
  const cidcharInline = /begincidchar\s+(.*?)\s+endcidchar/g;
  while ((m = cidcharInline.exec(pdfStr)) !== null) {
    const entries = m[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g);
    for (const entry of entries) {
      const key = parseInt(entry[1], 16);
      const val = String.fromCodePoint(parseInt(entry[2], 16));
      map.set(key, val);
    }
  }

  // begincidrange inline (no newlines)
  const cidrangeInline = /begincidrange\s+(.*?)\s+endcidrange/g;
  while ((m = cidrangeInline.exec(pdfStr)) !== null) {
    const entries = m[1].matchAll(/<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>\s*<([0-9A-Fa-f]+)>/g);
    for (const entry of entries) {
      const start = parseInt(entry[1], 16);
      const end = parseInt(entry[2], 16);
      let val = parseInt(entry[3], 16);
      for (let code = start; code <= end; code++) {
        map.set(code, String.fromCodePoint(val++));
      }
    }
  }
}

function buildWinAnsiMap(): Map<number, string> {
  const map = new Map<number, string>();
  for (let i = 0x20; i <= 0x7E; i++) map.set(i, String.fromCharCode(i));
  const extra: [number, string][] = [
    [0x80, "\u20AC"], [0x82, "\u201A"], [0x83, "\u0192"], [0x84, "\u201E"],
    [0x85, "\u2026"], [0x86, "\u2020"], [0x87, "\u2021"], [0x88, "\u02C6"],
    [0x89, "\u2030"], [0x8A, "\u0160"], [0x8B, "\u2039"], [0x8C, "\u0152"],
    [0x8E, "\u017D"], [0x91, "\u2018"], [0x92, "\u2019"], [0x93, "\u201C"],
    [0x94, "\u201D"], [0x95, "\u2022"], [0x96, "\u2013"], [0x97, "\u2014"],
    [0x98, "\u02DC"], [0x99, "\u2122"], [0x9A, "\u0161"], [0x9B, "\u203A"],
    [0x9C, "\u0153"], [0x9E, "\u017E"], [0x9F, "\u0178"],
    [0xA0, "\u00A0"], [0xA1, "\u00A1"], [0xA2, "\u00A2"], [0xA3, "\u00A3"],
    [0xA4, "\u00A4"], [0xA5, "\u00A5"], [0xA6, "\u00A6"], [0xA7, "\u00A7"],
    [0xA8, "\u00A8"], [0xA9, "\u00A9"], [0xAA, "\u00AA"], [0xAB, "\u00AB"],
    [0xAC, "\u00AC"], [0xAE, "\u00AE"], [0xAF, "\u00AF"], [0xB0, "\u00B0"],
    [0xB1, "\u00B1"], [0xB2, "\u00B2"], [0xB3, "\u00B3"], [0xB4, "\u00B4"],
    [0xB5, "\u00B5"], [0xB6, "\u00B6"], [0xB7, "\u00B7"], [0xB8, "\u00B8"],
    [0xB9, "\u00B9"], [0xBA, "\u00BA"], [0xBB, "\u00BB"], [0xBC, "\u00BC"],
    [0xBD, "\u00BD"], [0xBE, "\u00BE"], [0xBF, "\u00BF"], [0xC0, "\u00C0"],
    [0xC1, "\u00C1"], [0xC2, "\u00C2"], [0xC3, "\u00C3"], [0xC4, "\u00C4"],
    [0xC5, "\u00C5"], [0xC6, "\u00C6"], [0xC7, "\u00C7"], [0xC8, "\u00C8"],
    [0xC9, "\u00C9"], [0xCA, "\u00CA"], [0xCB, "\u00CB"], [0xCC, "\u00CC"],
    [0xCD, "\u00CD"], [0xCE, "\u00CE"], [0xCF, "\u00CF"], [0xD0, "\u00D0"],
    [0xD1, "\u00D1"], [0xD2, "\u00D2"], [0xD3, "\u00D3"], [0xD4, "\u00D4"],
    [0xD5, "\u00D5"], [0xD6, "\u00D6"], [0xD7, "\u00D7"], [0xD8, "\u00D8"],
    [0xD9, "\u00D9"], [0xDA, "\u00DA"], [0xDB, "\u00DB"], [0xDC, "\u00DC"],
    [0xDD, "\u00DD"], [0xDE, "\u00DE"], [0xDF, "\u00DF"], [0xE0, "\u00E0"],
    [0xE1, "\u00E1"], [0xE2, "\u00E2"], [0xE3, "\u00E3"], [0xE4, "\u00E4"],
    [0xE5, "\u00E5"], [0xE6, "\u00E6"], [0xE7, "\u00E7"], [0xE8, "\u00E8"],
    [0xE9, "\u00E9"], [0xEA, "\u00EA"], [0xEB, "\u00EB"], [0xEC, "\u00EC"],
    [0xED, "\u00ED"], [0xEE, "\u00EE"], [0xEF, "\u00EF"], [0xF0, "\u00F0"],
    [0xF1, "\u00F1"], [0xF2, "\u00F2"], [0xF3, "\u00F3"], [0xF4, "\u00F4"],
    [0xF5, "\u00F5"], [0xF6, "\u00F6"], [0xF7, "\u00F7"], [0xF8, "\u00F8"],
    [0xF9, "\u00F9"], [0xFA, "\u00FA"], [0xFB, "\u00FB"], [0xFC, "\u00FC"],
    [0xFD, "\u00FD"], [0xFE, "\u00FE"], [0xFF, "\u00FF"],
  ];
  for (const [code, char] of extra) map.set(code, char);
  return map;
}

function extractReadableAscii(buffer: Buffer): string {
  const str = buffer.toString("latin1");

  // Extract structured data
  const emailRegex = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;
  const emails: string[] = [];
  let m;
  while ((m = emailRegex.exec(str)) !== null) {
    const email = m[0].toLowerCase();
    if (!emails.includes(email)) emails.push(email);
  }

  const phoneRegex = /(?:\+?\d{1,3}[\s\-]?)?\(?\d{2,4}\)?[\s\-]?\d{3,4}[\s\-]?\d{3,4}/g;
  const phones: string[] = [];
  while ((m = phoneRegex.exec(str)) !== null) {
    const phone = m[0].trim().replace(/\s+/g, " ");
    // Filter out phone numbers that are clearly not real (too short, all same digit patterns)
    const digits = phone.replace(/\D/g, "");
    if (digits.length >= 7 && digits.length <= 15) phones.push(phone);
  }

  const urlRegex = /https?:\/\/[^\s<>"{}|\\^`\[\]]+/g;
  const urls: string[] = [];
  while ((m = urlRegex.exec(str)) !== null) {
    const url = m[0].replace(/[),.;:!?]+$/, "");
    if (!urls.includes(url)) urls.push(url);
  }

  const linkedinUrls = urls.filter((u) => u.includes("linkedin.com"));
  const githubUrls = urls.filter((u) => u.includes("github.com"));
  const otherUrls = urls.filter((u) => !u.includes("linkedin.com") && !u.includes("github.com"));

  // Build a structured resume-like text (structured data only — no random word extraction)
  const lines: string[] = [];

  // Try to extract a name from email or URLs
  let candidateName = "";
  if (emails.length > 0) {
    const localPart = emails[0].split("@")[0];
    // Convert common email formats to names: john.doe -> John Doe, john_doe -> John Doe, johndoe -> John Doe
    const nameGuess = localPart
      .replace(/[._\-]/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase())
      .trim();
    if (nameGuess.length >= 3 && nameGuess.length <= 40 && /[a-zA-Z]/.test(nameGuess)) {
      candidateName = nameGuess;
    }
  }

  if (candidateName) lines.push(candidateName);
  if (emails.length > 0) lines.push(emails[0]);
  if (phones.length > 0) lines.push(phones[0]);
  if (linkedinUrls.length > 0) lines.push(linkedinUrls[0]);
  if (githubUrls.length > 0) lines.push(githubUrls[0]);
  if (otherUrls.length > 0) lines.push(otherUrls[0]);

  // NOTE: We deliberately do NOT extract random ASCII words from the raw PDF binary.
  // For CIDFont-encoded PDFs, the binary contains glyph IDs that look like random
  // alphanumeric sequences (e.g., "c3Kj", "PDF-1.7", "Transparency") but are NOT
  // actual resume content. Dumping them into the output corrupts fields like Summary.
  // Structured data (emails, phones, URLs, name) above is all we can reliably extract.

  return lines.join("\n");
}

function sanitizeExtractedText(text: string): string {
  const lines = text.split("\n");
  const cleaned: string[] = [];

  for (let line of lines) {
    line = line.trim();
    if (line.length === 0) continue;

    // Remove non-printable characters (keep printable ASCII + common Unicode)
    line = line.replace(/[^\x20-\x7E\u00A0-\u024F\u2010-\u2027\u2030-\u205E]/g, "");
    line = line.replace(/\s{2,}/g, " ").trim();
    if (line.length === 0) continue;

    // Skip PDF version headers and object markers
    if (/^PDF[-\s]?1\.\d/.test(line)) continue;
    if (/^%PDF/.test(line)) continue;
    if (/^(?:obj|endobj|stream|endstream|xref|trailer|startxref)\b/.test(line)) continue;
    if (/^(?:Type|Pages|Kids|Count|Parent|MediaBox|Resources|Font|Encoding|Filter|Length|Subtype)\s*\d/i.test(line)) continue;

    // Handle underscore underlines / separators
    // e.g. "Education_______________________" → section header, keep as "Education"
    // e.g. "Education_______________________ Diploma in..." → split into two lines
    const underscoreIdx = line.indexOf('_');
    if (underscoreIdx >= 0) {
      const before = line.slice(0, underscoreIdx).trim();
      const after = line.slice(underscoreIdx).replace(/_+/g, ' ').replace(/\s{2,}/g, ' ').trim();
      if (!before && !after) continue;
      if (before && after) { cleaned.push(before); line = after; }
      else if (before) line = before;
      else line = after;
    }

    // Skip lines with too many non-alpha characters (binary garbage)
    const alphaCount = (line.match(/[a-zA-Z]/g) || []).length;
    const totalNonSpace = line.replace(/\s/g, "").length;
    if (totalNonSpace > 5 && alphaCount / totalNonSpace < 0.3) continue;

    // Skip PDF comment markers ("// ...") that leak into extracted text
    if (/^\/{2,}\s*\S/.test(line) || /^—\s*\/{2,}/.test(line) || /^\/{2,}$/.test(line)) continue;

    // Strip inline // comments at end of lines (e.g. "— Description // comment")
    line = line.replace(/\s*\/{2,}.*$/, "").trim();
    if (line.length === 0) continue;

    // Skip lines dominated by short mixed-case alphanumeric tokens (e.g. "c3Kj A27 kos")
    const words = line.split(/\s+/);
    const garbageWords = words.filter((w) => w.length >= 2 && w.length <= 5 && /\d/.test(w) && /[a-zA-Z]/.test(w));
    if (words.length > 0 && garbageWords.length / words.length > 0.4) continue;

    cleaned.push(line);
  }

  let result = cleaned.join("\n");

  // Fix broken years caused by pdf.js spacing artifacts: "202 7" → "2027"
  result = result.replace(/\b(19|20)(\d)\s+(\d)\b/g, (_, c, d1, d2) => `${c}${d1}${d2}`);

  // Remove "undefined" words that leak from broken template rendering (e.g. "College undefined")
  result = result.replace(/\bundefined\b/gi, "").replace(/\s{2,}/g, " ").trim();

  // Fix PDF text-run artifacts that split words into fragments when the
  // generator emits a word across multiple text-show operators:
  // "Scrip t" → "Script", "Reac t" → "React", "bac k" → "back".
  // The single-letter words "a" and "i" are left untouched.
  result = result.replace(/\b([A-Za-z]{2,}) ([a-z])\b/g, (m, word, letter) =>
    /^(a|i)$/.test(letter) ? m : `${word}${letter}`
  );

  return result;
}

async function extractDocxText(buffer: Buffer): Promise<string> {
  const entries = await parseZipEntries(buffer);
  const docXml = entries.get("word/document.xml");
  if (!docXml) {
    const allText = Array.from(entries.values()).join("\n");
    return stripXml(allText);
  }
  return stripXml(docXml);
}

interface ZipEntry {
  compressionMethod: number;
  compressedSize: number;
  uncompressedSize: number;
  fileName: string;
  offset: number;
}

async function parseZipEntries(buffer: Buffer): Promise<Map<string, string>> {
  const result = new Map<string, string>();
  let offset = 0;

  while (offset + 30 <= buffer.length) {
    const sig = buffer.readUInt32LE(offset);
    if (sig !== 0x04034b50) break;

    const compressionMethod = buffer.readUInt16LE(offset + 8);
    const compressedSize = buffer.readUInt32LE(offset + 18);
    const uncompressedSize = buffer.readUInt32LE(offset + 22);
    const fileNameLen = buffer.readUInt16LE(offset + 26);
    const extraFieldLen = buffer.readUInt16LE(offset + 28);
    const fileName = buffer.toString("utf-8", offset + 30, offset + 30 + fileNameLen);
    const dataStart = offset + 30 + fileNameLen + extraFieldLen;
    const dataEnd = dataStart + compressedSize;

    if (dataEnd <= buffer.length) {
      const compressedData = buffer.subarray(dataStart, dataEnd);
      let content: string;

      if (compressionMethod === 0) {
        content = compressedData.toString("utf-8");
      } else if (compressionMethod === 8) {
        try {
          const decompressed = await inflateRaw(compressedData);
          content = decompressed.toString("utf-8");
        } catch {
          content = "";
        }
      } else {
        content = "";
      }

      result.set(fileName, content);
    }

    offset = dataEnd;
  }

  return result;
}

function stripXml(xml: string): string {
  const textParts: string[] = [];
  const wTextRegex = /<w:t[^>]*>([^<]*)<\/w:t>/g;
  let m;
  while ((m = wTextRegex.exec(xml)) !== null) {
    textParts.push(m[1]);
  }
  if (textParts.length > 0) {
    return textParts.join(" ");
  }
  const tagRegex = /<[^>]+>/g;
  return xml.replace(tagRegex, " ").replace(/\s+/g, " ").trim();
}

function parseResumeText(text: string): Record<string, unknown> {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const email = extractEmail(text);
  const phone = extractPhone(text);
  const linkedin = extractLinkedin(text);
  const github = extractGithub(text);
  const url = extractUrl(text, github);
  const name = extractName(lines, email);
  const location = extractLocation(lines, name, email);

  const sections = splitIntoSections(lines, name, email);
  const summary = extractSummary(sections, lines, name, email);
  const workExperience = extractWorkExperience(sections);
  const education = extractEducation(sections);
  const skills = extractSkills(sections, lines);
  const certifications = extractCertifications(sections);
  const projects = extractProjects(sections);

  return {
    basics: {
      name: name || "",
      email: email || "",
      phone: phone || "",
      url: url || "",
      summary: summary || "",
      location: location ? { address: "", city: location, region: "", countryCode: "", postalCode: "" } : { address: "", city: "", region: "", countryCode: "", postalCode: "" },
      profiles: [
        ...(linkedin ? [{ network: "LinkedIn", url: linkedin, username: "" }] : []),
        ...(github ? [{ network: "GitHub", url: github, username: "" }] : []),
      ],
    },
    work: workExperience,
    education: education,
    skills: skills.length > 0 ? [{ name: "Skills", level: "", keywords: skills }] : [],
    certificates: certifications,
    projects: projects,
    volunteer: [],
    languages: [],
    awards: [],
    publications: [],
    interests: [],
    references: [],
  };
}

function extractEmail(text: string): string {
  const m = text.match(/[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/);
  return m ? m[0] : "";
}

function extractPhone(text: string): string {
  const matches = text.match(/(?:\+?\d{1,3}[\s\-]?)?\(?\d{2,4}\)?[\s\-]?\d{3,4}[\s\-]?\d{3,4}/g) || [];
  for (const m of matches) {
    const digits = m.replace(/\D/g, "");
    if (digits.length >= 10) return m.trim();
  }
  return "";
}

function extractLinkedin(text: string): string {
  let m = text.match(/linkedin\.com\/in\/[a-zA-Z0-9\-_%.]+/i);
  if (m) return "https://www." + m[0].trim();
  m = text.match(/www\.linkedin\.com\/in\/[a-zA-Z0-9\-_%.]+/i);
  if (m) return "https://" + m[0].trim();
  return "";
}

function extractGithub(text: string): string {
  let m = text.match(/github\.com\/[a-zA-Z0-9\-_.]+/i);
  if (m) return "https://www." + m[0].trim();
  m = text.match(/(?:github|git)[:\s]*([a-zA-Z0-9\-_.]+)/i);
  if (m && m[1].length >= 3) return "https://github.com/" + m[1];
  return "";
}

function extractUrl(text: string, skipGithub?: string): string {
  const urls = text.match(/https?:\/\/[^\s<>"{}|\\^`\[\]]+/g) || [];
  for (const raw of urls) {
    const url = raw.replace(/[),.;:!?]+$/, "");
    if (!url.includes("linkedin.com") && !(skipGithub && url.includes("github.com"))) return url;
  }
  return "";
}

function extractName(lines: string[], email: string): string {
  for (const line of lines.slice(0, 10)) {
    if (email && line.includes(email)) continue;
    if (/^(?:phone|email|tel|mobile|address|location|linkedin|github|http|www)/i.test(line)) continue;
    if (/^\+?\d/.test(line)) continue;
    if (line.length < 2 || line.length > 60) continue;
    if (/[@|]/.test(line)) continue;
    if (/^[A-Za-z]/.test(line) && !/\d{4,}/.test(line)) {
      const words = line.split(/\s+/).filter(Boolean);
      if (words.length >= 1 && words.length <= 5) {
        const looksLikeName = words.every((w) => /^[A-Za-z]/.test(w) && w.length > 1);
        if (looksLikeName) return line;
      }
    }
  }
  return "";
}

function extractLocation(lines: string[], name: string, email: string): string {
  const locTech = /(HTML|CSS|Bootstrap|JavaScript|React|Django|Python|Node|Angular|Vue|Java|SQL|MongoDB|Firebase|Git|TypeScript|Tailwind|MySQL|PostgreSQL|Express|Redux|jQuery|Sass|GraphQL|AWS|Azure|Docker|Kubernetes|Flask|FastAPI|Spring)/i;
  const locRole = /\b(Developer|Engineer|Student|Designer|Analyst|Intern|Fresher|Graduate|Trainee|Consultant|Architect|Scientist|Manager|B\.?Tech|M\.?Tech|B\.?Sc|M\.?Sc|B\.?E|M\.?E|MCA|MBA|BBA|B\.?A|M\.?A|PhD|Ph\.?D)\b/i;
  const looksLikePlace = (s: string) =>
    /^[A-Za-z][A-Za-z\s.'’-]{1,}$/.test(s) &&
    s.split(/\s+/).length <= 5 &&
    !locTech.test(s) &&
    !locRole.test(s);

  for (const line of lines.slice(0, 15)) {
    if (line === name || line.includes(email)) continue;
    if (/^\+?\d/.test(line)) continue;
    if (line.length > 120) continue;

    // Location may sit on its own line or share a contact line
    // ("... | Kanpur, Uttar Pradesh", "email • Kanpur, India")
    const parts = line.split(/[|•·;]\s*/).map((s) => s.trim()).filter(Boolean);
    for (const part of parts) {
      if (part.length > 60) continue;
      if (/^\+?\d/.test(part)) continue;
      if (/linkedin|github|http|www|\.com|\.in|@/i.test(part)) continue;
      // Drop trailing PIN codes: "Kanpur, India 208001" / "Kanpur, India - 208001"
      const stripped = part.replace(/\s*[-–—]?\s*\d{5,6}$/, "").trim();
      const segments = stripped.split(",").map((s) => s.trim()).filter(Boolean);
      if (segments.length >= 2 && segments.length <= 3) {
        const isLocation = segments.every(looksLikePlace);
        if (isLocation) return segments.join(", ");
      }
    }
  }
  return "";
}

const SECTION_HEADERS = [
  "experience", "work experience", "work history", "employment", "professional experience",
  "education", "academic", "qualification", "educational background",
  "skills", "technical skills", "key skills", "competencies", "technologies", "tech stack",
  "frontend development", "front-end development", "backend development", "back-end development",
  "database", "databases",
  "summary", "profile", "objective", "about", "professional summary", "career summary", "career objective",
  "certification", "certifications", "licenses", "certifications & courses", "certifications and courses",
  "project", "projects", "personal projects",
  "award", "awards",
  "volunteer", "volunteering",
  "language", "languages",
  "interest", "interests",
  "reference", "references",
  "publication", "publications",
];

function splitIntoSections(lines: string[], name: string, email: string): Map<string, string[]> {
  const sections = new Map<string, string[]>();
  let currentSection = "_header";
  sections.set(currentSection, []);

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line === name || line.includes(email)) continue;

    const lower = line.toLowerCase().replace(/[:.\-–—]/g, "").trim();

    // Strategy 1: Exact match (line IS the header)
    const matchedHeader = SECTION_HEADERS.find((h) => {
      if (lower === h || lower === h + "s") return true;
      if (lower.length < 30 && lower.length > 1) {
        const similarity = levenshteinRatio(lower, h);
        if (similarity > 0.8) return true;
      }
      return false;
    });

    if (matchedHeader && line.length < 40) {
      currentSection = matchedHeader;
      if (!sections.has(currentSection)) sections.set(currentSection, []);
      continue;
    }

    // Strategy 2: Line starts with a section header (e.g. "Skills: HTML5, CSS3...")
    const startMatch = SECTION_HEADERS.find((h) => {
      const pattern = new RegExp(`^${h.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}s?\\s*[:\\-–—]?\\s*$`, "i");
      return pattern.test(lower);
    });
    if (startMatch && line.length < 60) {
      currentSection = startMatch;
      if (!sections.has(currentSection)) sections.set(currentSection, []);
      // If there's content after the header on the same line, add it
      const afterHeader = line.replace(new RegExp(`^.*?${startMatch.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}s?\\s*[:\\-–—]?\\s*`, "i"), "").trim();
      if (afterHeader.length > 2) {
        sections.get(currentSection)!.push(afterHeader);
      }
      continue;
    }

    // Strategy 3: All-caps short lines are likely headers
    if (line === line.toUpperCase() && line.length >= 3 && line.length <= 30 && /[A-Z]/.test(line)) {
      const lowerLine = lower.replace(/[:.\-–—]/g, "").trim();
      const found = SECTION_HEADERS.find((h) => {
        return levenshteinRatio(lowerLine, h) > 0.7;
      });
      if (found) {
        currentSection = found;
        if (!sections.has(currentSection)) sections.set(currentSection, []);
        continue;
      }
    }

    sections.get(currentSection)!.push(line);
  }

  // If most content ended up in one section, try content-based reclassification
  const biggestKey = [...sections.entries()].reduce((a, b) => b[1].length > a[1].length ? b : a, ["", [] as string[]]);
  if (biggestKey[1].length > lines.length * 0.6 && (biggestKey[0] === "_header" || biggestKey[0] === "profile")) {
    const reclassified = reclassifyByContent(biggestKey[1]);
    for (const [section, content] of reclassified) {
      if (section !== "_header" && content.length > 0) {
        if (sections.has(section)) {
          sections.get(section)!.push(...content);
        } else {
          sections.set(section, content);
        }
      }
    }
    // Move remaining _header content to summary if it looks like summary text
    const headerLines = reclassified.get("_header") || [];
    if (headerLines.length > 0) {
      if (!sections.has("summary")) sections.set("summary", []);
      for (const line of headerLines) {
        if (looksLikeNaturalText(line) && line.length > 30) {
          sections.get("summary")!.push(line);
        }
      }
    }
  }

  return sections;
}

function reclassifyByContent(lines: string[]): Map<string, string[]> {
  const result = new Map<string, string[]>();
  result.set("_header", []);

  const degreeKeywords = /(?:B\.?S\.?|B\.?A\.?|M\.?S\.?|M\.?A\.?|MBA|Ph\.?D\.?|Bachelor|Master|Associate|Diploma|B\.?Tech|M\.?Tech|B\.?E\.?|M\.?E\.?|B\.?Com|M\.?Com|B\.?Sc|M\.?Sc|BCA|MCA|LLB|LLM|SYBCA|HSC|SSC|Higher Secondary|Secondary School|Computer Application)/i;
  const certKeywords = /(?:certificate|certification|diploma course|training|workshop|bootcamp|IBM|Coursera|Udemy|edX|Google|Microsoft|Amazon|Cisco)/i;
  const skillLabel = /^[\w\s&.]+:\s*\S+/;
  const projectIndicators = /(?:developed|built|created|designed|implemented|managed|website|application|system|project|engineer)/i;
  const dateLine = /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\.?\s+\d{4}|\d{4}\s*[-–—to]+\s*(?:\d{4}|[Pp]resent)/;
  const bulletLine = /^\s*[-•*▸▹▪]\s*/;
  const eduDetail = /(?:University|College|Institute|Board|School|CGPA|GPA|grade|percentage|CGPA:|\d+\.\d+%|\d+\.00%)/i;
  const commaList = /^\s*[A-Za-z#+.]{2,40}\s*(?:[,;|]\s*[A-Za-z#+.]{2,40}\s*){1,}$/;

  for (const line of lines) {
    const isSkillLabel = skillLabel.test(line) && line.length < 100;
    const hasDegree = degreeKeywords.test(line);
    const hasCert = certKeywords.test(line) && !hasDegree;
    const isBullet = bulletLine.test(line);
    const isEduDetail = eduDetail.test(line) || (/\d+\.\d+%/.test(line) && !degreeKeywords.test(line));
    const isProjectTitle = projectIndicators.test(line) && line.length < 120;
    const isCommaList = commaList.test(line) && line.length < 150;

    if (isSkillLabel && !hasDegree && !isEduDetail) {
      if (!result.has("skills")) result.set("skills", []);
      result.get("skills")!.push(line);
    } else if (hasDegree || isEduDetail) {
      if (!result.has("education")) result.set("education", []);
      result.get("education")!.push(line);
    } else if (hasCert) {
      if (!result.has("certifications")) result.set("certifications", []);
      result.get("certifications")!.push(line);
    } else if (isCommaList && !hasDegree && !isEduDetail) {
      if (!result.has("skills")) result.set("skills", []);
      result.get("skills")!.push(line);
    } else if (isProjectTitle && (dateLine.test(line) || isBullet)) {
      if (!result.has("projects")) result.set("projects", []);
      result.get("projects")!.push(line);
    } else if (isBullet) {
      const lastSection = [...result.entries()].filter(([k]) => k !== "_header").pop();
      if (lastSection) {
        lastSection[1].push(line);
      } else {
        result.get("_header")!.push(line);
      }
    } else {
      result.get("_header")!.push(line);
    }
  }

  return result;
}

function levenshteinRatio(a: string, b: string): number {
  if (a === b) return 1;
  if (a.length === 0 || b.length === 0) return 0;
  const matrix: number[][] = [];
  for (let i = 0; i <= a.length; i++) {
    matrix[i] = [i];
  }
  for (let j = 0; j <= b.length; j++) {
    matrix[0][j] = j;
  }
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      matrix[i][j] = Math.min(
        matrix[i - 1][j] + 1,
        matrix[i][j - 1] + 1,
        matrix[i - 1][j - 1] + cost,
      );
    }
  }
  const maxLen = Math.max(a.length, b.length);
  return 1 - matrix[a.length][b.length] / maxLen;
}

function looksLikeNaturalText(line: string): boolean {
  if (line.length < 20) return false;
  const words = line.split(/\s+/);
  if (words.length < 4) return false;
  // Natural text has > 50% alphabetic characters and contains spaces between real words
  const alphaCount = (line.match(/[a-zA-Z]/g) || []).length;
  if (alphaCount / line.length < 0.6) return false;
  // Should contain at least one word > 4 chars (not just short tokens)
  const hasLongWord = words.some((w) => w.length >= 5 && /^[a-zA-Z]+$/.test(w));
  if (!hasLongWord) return false;
  return true;
}

function extractSummary(sections: Map<string, string[]>, lines: string[], name: string, email: string): string {
  const summarySections = ["summary", "profile", "objective", "about", "professional summary", "career summary", "career objective"];
  for (const key of summarySections) {
    if (sections.has(key)) {
      const content = sections.get(key)!.join(" ").trim();
      if (content.length > 20 && looksLikeNaturalText(content)) return content;
      // Even if it doesn't pass the natural text check, use it if it's from a recognized section
      if (content.length > 20) return content;
    }
  }

  const headerLines = sections.get("_header") || [];
  const summaryParts: string[] = [];
  for (const line of headerLines) {
    if (line === name || line.includes(email)) continue;
    if (/^\+?\d/.test(line)) continue;
    if (line.length > 40 && looksLikeNaturalText(line)) summaryParts.push(line);
  }
  return summaryParts.join(" ");
}

function extractWorkExperience(sections: Map<string, string[]>): Array<Record<string, unknown>> {
  const expSections = ["experience", "work experience", "work history", "employment", "professional experience"];
  let expLines: string[] = [];
  for (const key of expSections) {
    if (sections.has(key)) {
      expLines = sections.get(key)!;
      break;
    }
  }
  if (expLines.length === 0) return [];

  const dateRangeRegex = /(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\.?\s+\d{4}|\d{4})\s*[-–—to]+\s*(?:(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\.?\s+\d{4}|\d{4}|[Pp]resent|[Cc]urrent|Now)/g;
  const simpleDateRegex = /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\.?\s+\d{4}|\d{4}/g;

  const jobs: Array<Record<string, unknown>> = [];
  let currentJob: Record<string, unknown> | null = null;
  let currentHighlights: string[] = [];

  for (const line of expLines) {
    const dateMatch = line.match(dateRangeRegex);
    const singleDateMatch = !dateMatch ? line.match(simpleDateRegex) : null;

    if (dateMatch || (singleDateMatch && line.length < 120)) {
      if (currentJob && currentHighlights.length > 0) {
        (currentJob as any).highlights = currentHighlights;
      }
      if (currentJob) jobs.push(currentJob);

      const cleanedLine = line.replace(dateRangeRegex, "").replace(simpleDateRegex, "").replace(/[,|•\-–—]/g, " ").trim();
      const parts = cleanedLine.split(/\s{2,}|[|,]/).map((p: string) => p.trim()).filter(Boolean);

      let position = "";
      let company = "";
      let location = "";

      if (parts.length >= 2) {
        position = parts[0];
        company = parts[1];
        if (parts.length >= 3) location = parts[2];
      } else if (parts.length === 1) {
        position = parts[0];
      }

      let startDate = "";
      let endDate = "";
      if (dateMatch) {
        const dates = dateMatch[0].split(/[-–—to]+/i);
        startDate = (dates[0] || "").trim();
        endDate = (dates[1] || "").trim();
      } else if (singleDateMatch) {
        startDate = singleDateMatch[0];
      }

      currentJob = {
        name: company,
        position: position,
        location: location,
        startDate: startDate,
        endDate: endDate,
        highlights: [],
      };
      currentHighlights = [];
    } else if (currentJob) {
      const bullet = line.replace(/^[-•*▸▹▪]\s*/, "").trim();
      if (bullet.length > 5) currentHighlights.push(bullet);
    }
  }

  if (currentJob) {
    if (currentHighlights.length > 0) (currentJob as any).highlights = currentHighlights;
    jobs.push(currentJob);
  }

  return jobs;
}
function extractEducation(sections: Map<string, string[]>): Array<Record<string, unknown>> {
  const eduSections = ["education", "academic", "qualification", "educational background"];
  let eduLines: string[] = [];
  for (const key of eduSections) {
    if (sections.has(key)) {
      eduLines = sections.get(key)!;
      break;
    }
  }
  if (eduLines.length === 0) return [];

  const degreeKeywords = /(?:B\.?S\.?|B\.?A\.?|M\.?S\.?|M\.?A\.?|MBA|Ph\.?D\.?|Bachelor|Master|Associate|Diploma|B\.?Tech|M\.?Tech|B\.?E\.?|M\.?E\.?|B\.?Com|M\.?Com|B\.?Sc|M\.?Sc|BCA|MCA|LLB|LLM|SYBCA|HSC|SSC|Higher Secondary|Secondary School|Computer Application)/i;
  const yearRegex = /(?:19|20)\d{2}/g;
  const scoreRegex = /(?:CGPA|GPA|grade|percentage|CGPA:?\s*[:\-]?\s*[\d.]+|(?:\d+(?:\.\d+)?%))/i;
  const institutionKeywords = /(?:University|College|Institute|Board|School|Academy)/i;

  const educations: Array<Record<string, unknown>> = [];
  let currentEdu: Record<string, unknown> | null = null;
  let eduDetails: string[] = [];

  for (const line of eduLines) {
    const hasDegree = degreeKeywords.test(line);
    const hasInstitution = institutionKeywords.test(line);
    const yearMatch = line.match(yearRegex);
    const scoreMatch = line.match(scoreRegex);

    const looksLikeNewEntry = hasDegree || (hasInstitution && yearMatch) || (yearMatch && line.length < 100 && (hasDegree || hasInstitution)) || (hasInstitution && scoreMatch);

    if (looksLikeNewEntry) {
      if (currentEdu) {
        if (eduDetails.length > 0) currentEdu.summary = eduDetails.join(" ");
      }
      if (currentEdu) educations.push(currentEdu);

      const cleaned = line.replace(yearRegex, " ").replace(scoreRegex, " ").replace(/[,|]/g, " ").replace(/\s+/g, " ").trim()
        .replace(/\s*[-–—]+\s*$/, "").trim();

      let institution = "";
      let studyType = "";
      let endDate = yearMatch ? yearMatch[yearMatch.length - 1] : "";
      let score = scoreMatch ? scoreMatch[0] : "";

      if (hasDegree) {
        const degreeParts = cleaned.split(/\s{2,}|\s{4,}/).map((p) => p.trim()).filter(Boolean);
        const degreeMatch = degreeParts.find((p) => degreeKeywords.test(p)) || "";
        studyType = degreeMatch.trim();
        const others = degreeParts.filter((p) => p !== degreeMatch).join(" ").replace(/\s+/g, " ").trim();
        // If the rest looks like an institution, use it
        if (institutionKeywords.test(others) && others.length < 80) {
          institution = others;
        }
        // If we couldn't split on double-space, try splitting on last occurrence of a keyword boundary
        if (!institution && cleaned.length > 15) {
          const m = cleaned.match(/^(.{10,}?)\s+(University|College|Institute|Board|School|Academy)\s+.+/i);
          if (m) {
            studyType = m[1].trim();
            institution = (m[2] + " " + m[3]).trim();
          }
        }
      } else {
        institution = cleaned;
      }

      currentEdu = {
        institution: institution,
        studyType: studyType,
        location: "",
        startDate: yearMatch && yearMatch.length > 1 ? yearMatch[0] : "",
        endDate: endDate,
        score: score,
      };
      eduDetails = [];
    } else if (currentEdu) {
      if (!currentEdu.institution && hasInstitution) {
        currentEdu.institution = line.replace(yearRegex, " ").replace(scoreRegex, " ").replace(/\s+/g, " ").trim()
          .replace(/\s*[-–—]\s*$/, "").trim();
        if (!currentEdu.score) {
          const s = line.match(scoreRegex);
          if (s) currentEdu.score = s[0];
        }
        if (!currentEdu.endDate) {
          const y = line.match(yearRegex);
          if (y) currentEdu.endDate = y[y.length - 1];
        }
      } else {
        eduDetails.push(line);
        if (!currentEdu.score) {
          const s = line.match(scoreRegex);
          if (s) currentEdu.score = s[0];
        }
        if (!currentEdu.endDate) {
          const y = line.match(yearRegex);
          if (y) currentEdu.endDate = y[y.length - 1];
        }
      }
    }
  }

  if (currentEdu) {
    if (eduDetails.length > 0) currentEdu.summary = eduDetails.join(" ");
    educations.push(currentEdu);
  }

  return educations;
}

function extractSkills(sections: Map<string, string[]>, lines: string[]): string[] {
  const skillSections = ["skills", "technical skills", "key skills", "competencies", "technologies", "tech stack", "frontend development", "front-end development", "backend development", "back-end development", "database", "databases"];
  let skillLines: string[] = [];
  for (const key of skillSections) {
    if (sections.has(key)) {
      skillLines = sections.get(key)!;
      break;
    }
  }

  if (skillLines.length === 0) return [];

  const skills: string[] = [];

  for (const line of skillLines) {
    // Handle "Frontend Development: HTML5, CSS3, Bootstrap, JavaScript, React.js"
    const colonMatch = line.match(/^([\w\s&.]+):\s*(.+)/);
    if (colonMatch) {
      const label = colonMatch[1].trim();
      const items = colonMatch[2].split(/[,;|•·]/);
      if (label.length <= 30) skills.push(label);
      for (const item of items) {
        const cleaned = item.trim().replace(/^[-*▸▹▪]\s*/, "");
        if (cleaned.length >= 2 && cleaned.length <= 50) skills.push(cleaned);
      }
    } else {
      // Split by comma, semicolon, pipe, bullet
      const items = line.split(/[,;|•·]/);
      for (const item of items) {
        const cleaned = item.replace(/^[-*▸▹▪]\s*/, "").trim();
        if (cleaned.length >= 2 && cleaned.length <= 50 && !/^\d+$/.test(cleaned)) {
          skills.push(cleaned);
        }
      }
      // Also split by double-space
      if (items.length <= 1) {
        const doubleSpace = line.split(/\s{2,}/).map((s) => s.trim()).filter((s) => s.length >= 2 && s.length <= 50);
        skills.push(...doubleSpace);
      }
    }
  }

  return [...new Set(skills)];
}

function extractCertifications(sections: Map<string, string[]>): Array<Record<string, unknown>> {
  const certSections = ["certification", "certifications", "licenses", "certifications & courses", "certifications and courses"];
  let certLines: string[] = [];
  for (const key of certSections) {
    if (sections.has(key)) {
      certLines = sections.get(key)!;
      break;
    }
  }

  const yearRegex = /(?:19|20)\d{2}/g;

  return certLines
    .filter((l: string) => l.length > 3)
    .map((line: string) => {
      const yearMatch = line.match(yearRegex);
      const cleaned = yearMatch ? line.replace(yearRegex, "").replace(/[-–—]/g, " ").trim() : line.replace(/[-–—]/g, " ").trim();
      const parts = cleaned.split(/[,|]/).map((p: string) => p.trim()).filter(Boolean);
      return {
        name: parts[0] || line,
        issuer: parts[1] || "",
        date: yearMatch ? yearMatch[0] : "",
      };
    });
}

function extractProjects(sections: Map<string, string[]>): Array<Record<string, unknown>> {
  const projSections = ["projects", "project", "personal projects"];
  let projLines: string[] = [];
  for (const key of projSections) {
    if (sections.has(key)) {
      projLines = sections.get(key)!;
      break;
    }
  }
  if (projLines.length === 0) return [];

  const techKeywords = /(?:HTML|CSS|Bootstrap|JavaScript|React|Django|Python|Node|Angular|Vue|Java|C\+\+|SQL|MongoDB|Firebase|Git|REST|API|TypeScript|Next\.?js|Tailwind|MySQL|PostgreSQL|Express|Redux|jQuery|Sass|Less|Webpack|Babel|GraphQL|AWS|Azure|Docker|Kubernetes|Flask|FastAPI|Spring|Hibernate)/gi;
  const dateRegex = /(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w*\.?\s+\d{4}|\d{4}/g;
  const bulletLine = /^\s*[-•*▸▹▪]\s*/;

  const projects: Array<Record<string, unknown>> = [];
  let current: Record<string, unknown> | null = null;
  let highlights: string[] = [];

  for (const line of projLines) {
    const isBullet = bulletLine.test(line);
    const isTechLine = /^technologies?\s*[:;]\s*/i.test(line) || /^tech\s*stack\s*[:;]\s*/i.test(line);
    const isUrl = /^https?:\/\//.test(line);

    const techs = line.match(techKeywords) || [];
    const hasTech = techs.length > 0;
    const dateMatch = line.match(dateRegex);
    const date = dateMatch ? dateMatch[dateMatch.length - 1] : "";
    const cleaned = line.replace(dateRegex, "").replace(techKeywords, "").replace(/[,|]/g, " ").replace(/\s+/g, " ").trim();

    if (isBullet) {
      if (current) {
        const bullet = line.replace(bulletLine, "").trim();
        if (bullet.length > 5) highlights.push(bullet);
      }
    } else if (isTechLine) {
      if (current) {
        const rest = line.replace(/^technologies?\s*[:;]\s*/i, "").replace(/^tech\s*stack\s*[:;]\s*/i, "").trim();
        const parts = rest.split(/[,;|•·]/).map((s) => s.trim()).filter(Boolean);
        for (const p of parts) {
          if (p.length <= 50) {
            (current.technologies as string[]).push(p);
          }
        }
      }
    } else if (isUrl) {
      if (current) current.url = line.trim();
    } else if (cleaned.length > 0 && line.length < 120 && !/[:;]$/.test(line)) {
      // New project title line (may also carry date/tech). Sub-headers ending in
      // ":" (e.g. "Key Features:") are not project titles.
      if (current && highlights.length > 0) {
        current.highlights = highlights;
      }
      if (current) projects.push(current);

      current = {
        name: cleaned,
        summary: "",
        highlights: [],
        startDate: "",
        endDate: date,
        technologies: [...new Set(techs.map((t) => t.trim()))],
        url: "",
      };
      highlights = [];
    } else if (current && cleaned.length === 0) {
      // Pure date / pure tech / separator line (e.g. "Nov 2025", "HTML") →
      // attach it to the current project instead of creating an empty one.
      if (hasTech) {
        (current.technologies as string[]) = [...new Set([...(current.technologies as string[]), ...techs.map((t) => t.trim())])];
      }
      if (date) {
        if (!current.startDate) current.startDate = date;
        else current.endDate = date;
      }
    } else if (current && cleaned.length > 0) {
      // Long non-bullet description paragraph → keep it with the current project.
      if (cleaned.length > 5) highlights.push(cleaned);
    } else if (!current && !isBullet && !isTechLine && line.length > 5) {
      current = { name: line, summary: "", highlights: [], startDate: "", endDate: "", technologies: [], url: "" };
      highlights = [];
    }
  }

  if (current) {
    if (highlights.length > 0) current.highlights = highlights;
    projects.push(current);
  }

  return projects;
}

function computeAtsScores(resume: Record<string, unknown>): Record<string, unknown> {
  const basics = resume.basics as Record<string, unknown> || {};
  const work = resume.work as any[] || [];
  const education = resume.education as any[] || [];
  const skills = (resume.skills as any[]) || [];
  const skillCount = skills.length > 0 && Array.isArray(skills[0]?.keywords) ? skills[0].keywords.length : 0;

  let contactInfo = 0;
  if (basics.name) contactInfo += 8;
  if (basics.email) contactInfo += 8;
  if (basics.phone) contactInfo += 7;
  if ((basics.location as any)?.city) contactInfo += 4;
  if (Array.isArray(basics.profiles) && basics.profiles.length > 0) contactInfo += 3;

  let summaryScore = 0;
  const summaryLen = ((basics.summary as string) || "").length;
  if (summaryLen > 200) summaryScore = 15;
  else if (summaryLen > 100) summaryScore = 12;
  else if (summaryLen > 50) summaryScore = 8;
  else if (summaryLen > 0) summaryScore = 4;

  let workScore = 0;
  if (work.length > 0) {
    const totalHighlights = work.reduce((acc: number, w: any) => acc + (Array.isArray(w.highlights) ? w.highlights.length : 0), 0);
    if (totalHighlights > 5) workScore = 20;
    else if (totalHighlights > 2) workScore = 16;
    else if (totalHighlights > 0) workScore = 10;
    else workScore = 5;
  }

  const eduScore = education.length > 0 ? 12 : 0;
  let skillsScore = 0;
  if (skillCount >= 10) skillsScore = 15;
  else if (skillCount >= 7) skillsScore = 12;
  else if (skillCount >= 5) skillsScore = 9;
  else if (skillCount >= 2) skillsScore = 5;
  else if (skillCount >= 1) skillsScore = 2;

  const overall = Math.min(contactInfo + summaryScore + workScore + eduScore + skillsScore, 100);

  return {
    overall_score: overall,
    breakdown: {
      contact_info: contactInfo,
      summary: summaryScore,
      work_experience: workScore,
      quantification: 0,
      skills: skillsScore,
      education: eduScore,
      projects: 0,
      certifications: 0,
    },
    feedback: overall < 70 ? ["Consider adding more details to improve your ATS score"] : [],
    stats: {},
  };
}
