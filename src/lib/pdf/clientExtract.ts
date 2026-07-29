/**
 * Client-side PDF text extraction using pdf.js from CDN.
 * No npm packages required — loads pdf.js dynamically.
 */

let pdfjsLib: any = null;
let loadingPromise: Promise<any> | null = null;

const PDFJS_CDN = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174";
const PDFJS_WORKER = `${PDFJS_CDN}/pdf.worker.min.js`;

async function loadPdfJs(): Promise<any> {
  if (pdfjsLib) return pdfjsLib;
  if (loadingPromise) return loadingPromise;

  loadingPromise = (async () => {
    if (!(window as any).pdfjsLib) {
      await new Promise<void>((resolve, reject) => {
        const script = document.createElement("script");
        script.src = `${PDFJS_CDN}/pdf.min.js`;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error("Failed to load pdf.js from CDN"));
        document.head.appendChild(script);
      });
    }
    pdfjsLib = (window as any).pdfjsLib;
    pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
    return pdfjsLib;
  })();

  return loadingPromise;
}

/**
 * Extract text from a PDF file on the client side.
 * Returns extracted text with items sorted by vertical then horizontal position.
 */
export async function extractPdfTextClient(file: File): Promise<string> {
  const pdfjs = await loadPdfJs();
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;

  const allTextParts: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();

    // Sort items by Y position (descending = top to bottom), then X position
    const items = textContent.items.filter((item: any) => item.str && item.str.trim());
    if (items.length === 0) continue;

    items.sort((a: any, b: any) => {
      const ay = Math.round(a.transform[5]);
      const by = Math.round(b.transform[5]);
      if (Math.abs(ay - by) > 3) return by - ay; // top to bottom
      return a.transform[4] - b.transform[4]; // left to right
    });

    let currentY = Math.round(items[0].transform[5]);
    let line = "";

    for (const item of items) {
      const itemY = Math.round(item.transform[5]);

      if (Math.abs(itemY - currentY) > 3) {
        if (line.trim()) allTextParts.push(line.trim());
        line = "";
        currentY = itemY;
      }

      // Add space between items if there's a gap
      if (line.length > 0) {
        const lastChar = line[line.length - 1];
        const itemText = item.str;
        if (lastChar !== " " && itemText[0] !== " ") {
          line += " ";
        }
      }
      line += item.str;
    }
    if (line.trim()) allTextParts.push(line.trim());
  }

  await pdf.destroy();

  // Fix broken years caused by pdf.js spacing artifacts: "202 7" → "2027"
  const result = allTextParts.join("\n").replace(/\b(19|20)(\d)\s+(\d)\b/g, (_, c, d1, d2) => `${c}${d1}${d2}`);

  // Remove PDF comment markers ("// ...") that leak into extracted text
  const cleaned = result
    .split("\n")
    .map((line) => {
      line = line.trim();
      // Skip pure comment lines
      if (/^\/{2,}\s*\S/.test(line) || /^—\s*\/{2,}/.test(line) || /^\/{2,}$/.test(line)) return "";
      // Strip inline // comments
      line = line.replace(/\s*\/{2,}.*$/, "").trim();
      return line;
    })
    .filter(Boolean)
    .join("\n");

  // Remove "undefined" words that leak from broken template rendering
  return cleaned.replace(/\bundefined\b/gi, "").replace(/\s{2,}/g, " ").trim();
}
