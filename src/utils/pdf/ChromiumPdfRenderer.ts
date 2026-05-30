import { chromium } from "playwright";

export class ChromiumPdfRenderer {
    static async render(html: string): Promise<Buffer> {
        const browser = await chromium.launch({
            headless: true,
            args: ["--no-sandbox", "--disable-setuid-sandbox"]
        });

        try {
            const page = await browser.newPage();

            await page.setContent(html, {
                waitUntil: "load"
            });

            const pdfBuffer = await page.pdf({
                format: "A4",
                printBackground: true
            });


            return Buffer.from(pdfBuffer);
        } finally {
            await browser.close();
        }
    }
}
