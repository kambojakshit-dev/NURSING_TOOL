/* eslint-disable @typescript-eslint/no-var-requires */

import path from "path";

const pdfjsLib = require("pdfjs-dist/legacy/build/pdf");

interface PdfTextItem {
  str?: string;
}

/**
 * Extract text from a PDF buffer (Node-safe)
 */
export async function extractTextFromPdf(
  buffer: Buffer
): Promise<string> {
  const uint8Array = new Uint8Array(buffer);

  const loadingTask = pdfjsLib.getDocument({
    data: uint8Array,

    //  MUST end with trailing slash
    standardFontDataUrl: path.resolve(
      process.cwd(),
      "node_modules/pdfjs-dist/standard_fonts/"
    ) + path.sep,

    //  CMAP path (also must end with slash)
    cMapUrl: path.resolve(
      process.cwd(),
      "node_modules/pdfjs-dist/cmaps/"
    ) + path.sep,

    cMapPacked: true
  });

  const pdf = await loadingTask.promise;

  let fullText = "";

  for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const content = await page.getTextContent();

    const pageText = (content.items as PdfTextItem[])
      .map(item => item.str ?? "")
      .join(" ");

    fullText += pageText + "\n";
  }

  return fullText.trim();
}
