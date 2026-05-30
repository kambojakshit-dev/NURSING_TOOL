export interface ParsedGeminiSection {
  title: string;
  lines: string[];
}

export interface ParsedGeminiReport {
  reportTitle: string;
  sections: ParsedGeminiSection[];
}

export class GeminiReportParser {
  static parse(markdown: string): ParsedGeminiReport {
    // const lines = markdown
    //   .split("\n")
    //   .map(l => l.trim())
    //   .filter(Boolean);
    const rawLines = markdown
      .split("\n")
      .map(l => l.trim())
      .filter(Boolean);

    //  remove footer noise ONLY from the end
    while (
      rawLines.length > 0 &&
      (
        /^page$/i.test(rawLines[rawLines.length - 1]) ||
        /^clinical reimbursement analysis$/i.test(rawLines[rawLines.length - 1])
      )
    ) {
      rawLines.pop();
    }

    const lines = rawLines;


    let reportTitle = "Clinical Reimbursement Analysis";
    const sections: ParsedGeminiSection[] = [];

    let currentSection: ParsedGeminiSection | null = null;

    for (const line of lines) {
      // ---------- Ignore separators ----------
      if (/^[-–—]{3,}$/.test(line)) {
        continue;
      }

      // ---------- Report title ----------
      if (
        line.startsWith("####") &&
        line.toLowerCase().includes("clinical reimbursement analysis")
      ) {
        reportTitle = line.replace(/^####\s*/, "").trim();
        continue;
      }

      // ---------- Section headings (###) ----------
      if (line.startsWith("### ")) {
        if (currentSection) {
          sections.push(currentSection);
        }

        currentSection = {
          title: line.replace(/^###\s*/, "").trim(),
          lines: []
        };
        continue;
      }

      // ---------- Content ----------
      if (currentSection) {
        currentSection.lines.push(line);
      }
    }

    if (currentSection) {
      sections.push(currentSection);
    }

    // ---------- Deduplicate ----------
    const seen = new Set<string>();
    const uniqueSections = sections.filter(s => {
      if (seen.has(s.title)) return false;
      seen.add(s.title);
      return true;
    });

    // ---------- HARD FAIL (no silent blank PDFs) ----------
    if (uniqueSections.length === 0) {
      throw new Error("GEMINI_PARSER_NO_SECTIONS_FOUND");
    }

    return {
      reportTitle,
      sections: uniqueSections
    };
  }
}
