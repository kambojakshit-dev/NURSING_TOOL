// import { ParsedGeminiReport } from "./GeminiReportParser";

// interface BuildHtmlParams {
//   report: ParsedGeminiReport;
//   patientName: string;
// }

// export class HtmlReportBuilder {
//   static build({ report, patientName }: BuildHtmlParams): string {
//     return `
// <!DOCTYPE html>
// <html>
// <head>
//   <meta charset="utf-8" />
//   <style>
//     @page {
//       margin: 90px 50px 70px 50px;
//     }

//     body {
//       font-family: Arial, Helvetica, sans-serif;
//       font-size: 11px;
//       color: #111;
//     }

//     /* -------- Header & Footer -------- */

//     header {
//       position: fixed;
//       top: -70px;
//       left: 0;
//       right: 0;
//       text-align: center;
//       font-size: 13px;
//       font-weight: bold;
//     }

//     footer {
//       position: fixed;
//       bottom: -45px;
//       left: 0;
//       right: 0;
//       text-align: center;
//       font-size: 9px;
//       color: #555;
//     }

//     /* -------- Titles -------- */

//     h1 {
//       font-size: 18px;
//       text-align: center;
//       margin-bottom: 28px;
//     }

//     h2 {
//       font-size: 14px;
//       border-bottom: 1px solid #ccc;
//       padding-bottom: 4px;
//       margin-top: 24px;
//       page-break-after: avoid;
//     }

//     /* -------- Text -------- */

//     p {
//       margin: 4px 0;
//       line-height: 1.45;
//     }

//     /* -------- Tables -------- */

//     table {
//       width: 100%;
//       border-collapse: collapse;
//       margin-top: 10px;
//       page-break-inside: auto;
//     }

//     th,
//     td {
//       border: 1px solid #ccc;
//       padding: 6px;
//       vertical-align: top;
//       text-align: left;
//     }

//     th {
//       background: #f2f2f2;
//       font-weight: bold;
//     }

//     tr {
//       page-break-inside: avoid;
//       page-break-after: auto;
//     }

//     /* -------- Sections -------- */

//     .section {
//       page-break-inside: avoid;
//     }
//   </style>
// </head>

// <body>
//   <!-- ===== HEADER ===== -->
//   <header>
//     Clinical Reimbursement Analysis
//   </header>

//   <!-- ===== FOOTER ===== -->
//   <footer>
//     Page <span class="pageNumber"></span>
//   </footer>

//   <!-- ===== CONTENT ===== -->
//   <main>
//     <h1>${this.escape(patientName)}</h1>

//     ${report.sections
//       .map(
//         section => `
//         <div class="section">
//           <h2>${this.escape(section.title)}</h2>
//           ${this.renderLines(section.lines)}
//         </div>
//       `
//       )
//       .join("")}
//   </main>
// </body>
// </html>
//     `;
//   }

//   /* ================= HELPERS ================= */

//   private static renderLines(lines: string[]): string {
//     const blocks: string[] = [];
//     let tableBuffer: string[] = [];

//     const flushTable = () => {
//       if (tableBuffer.length > 0) {
//         blocks.push(this.renderTable(tableBuffer));
//         tableBuffer = [];
//       }
//     };

//     for (const line of lines) {
//       if (this.isSeparatorLine(line)) {
//         continue; // 🚫 skip dashed junk
//       }

//       if (line.startsWith("|")) {
//         tableBuffer.push(line);
//       } else {
//         flushTable();
//         blocks.push(`<p>${this.escape(line)}</p>`);
//       }
//     }

//     flushTable();
//     return blocks.join("");
//   }

//   private static renderTable(rows: string[]): string {
//     const parsed = rows
//       .map(r =>
//         r
//           .split("|")
//           .map(c => c.trim())
//           .filter(Boolean)
//       )
//       .filter(
//         r =>
//           r.length > 0 &&
//           !r.every(cell => /^:?-+:?$/.test(cell)) // skip | --- |
//       );

//     if (parsed.length < 2) return "";

//     const [headers, ...data] = parsed;

//     return `
// <table>
//   <thead>
//     <tr>
//       ${headers.map(h => `<th>${this.escape(h)}</th>`).join("")}
//     </tr>
//   </thead>
//   <tbody>
//     ${data
//       .map(
//         row => `
//         <tr>
//           ${row.map(c => `<td>${this.escape(c)}</td>`).join("")}
//         </tr>
//       `
//       )
//       .join("")}
//   </tbody>
// </table>
//     `;
//   }

//   private static isSeparatorLine(line: string): boolean {
//     return /^[-–—]{5,}$/.test(line.trim());
//   }

//   private static escape(text: string): string {
//     return text
//       .replace(/&/g, "&amp;")
//       .replace(/</g, "&lt;")
//       .replace(/>/g, "&gt;");
//   }
// }


// new code

import { marked } from "marked";

interface BuildHtmlParams {
  rawMarkdown: string;
  patientName: string;
}

export class HtmlReportBuilder {

  static build({ rawMarkdown, patientName }: BuildHtmlParams): string {

    const cleanedMarkdown = this.cleanMarkdown(rawMarkdown);
    const renderedMarkdown = marked.parse(cleanedMarkdown);

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />

  <style>
    @page {
      margin: 50px 50px 50px 50px;
    }

    body {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 11px;
      color: #111;
    }

    h1 {
      font-size: 18px;
      text-align: center;
      margin-bottom: 28px;
    }

    h2 {
      border-bottom: 1px solid #ccc;
      padding-bottom: 4px;
      margin-top: 24px;
      page-break-after: avoid;
    }

    h3 {
      page-break-after: avoid;
    }

    p {
      margin: 4px 0;
      line-height: 1.45;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 10px;
      table-layout: fixed;
      page-break-inside: auto;
    }

    th, td {
      border: 1px solid #ccc;
      padding: 6px;
      vertical-align: top;
      text-align: left;
      word-wrap: break-word;
      overflow-wrap: anywhere;
      white-space: normal;
    }

    th {
      background: #f2f2f2;
      font-weight: bold;
    }

    tr {
      page-break-inside: avoid;
      page-break-after: auto;
    }

  </style>
</head>

<body>

  <h1>${this.escape(patientName)}</h1>
  ${renderedMarkdown}

</body>
</html>
    `;
  }

  private static cleanMarkdown(markdown: string): string {
    const lines = markdown
      .split("\n")
      .map(line => line.trim());

    const cleaned = lines.filter(line => {

      if (!line) return true;

      if (/^page$/i.test(line)) return false;
      if (/^page\s+\d+$/i.test(line)) return false;
      if (/^clinical reimbursement analysis$/i.test(line)) return false;
      if (/^clinical reimbursement analysis:/i.test(line)) return false;

      return true;
    });

    return cleaned.join("\n");
  }

  private static escape(text: string): string {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }
}