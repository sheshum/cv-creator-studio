import "server-only";
import { chromium } from "playwright-core";

/** Renders an HTML document to an A4 PDF with no header or footer. */
export async function htmlToPdf(html: string): Promise<Uint8Array<ArrayBuffer>> {
  const browser = await chromium.launch({
    // Set CHROMIUM_PATH to use a system Chromium instead of Playwright's own download.
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  try {
    // Template HTML is untrusted: no scripts, no network.
    const context = await browser.newContext({ javaScriptEnabled: false });
    await context.route("**/*", (route) => route.abort());
    const page = await context.newPage();
    await page.setContent(html, { waitUntil: "load" });
    // Margins are applied by Chromium on every page; no date/URL header or footer.
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      displayHeaderFooter: false,
      margin: { top: "16mm", right: "16mm", bottom: "16mm", left: "16mm" },
    });
    return new Uint8Array(pdf);
  } finally {
    await browser.close();
  }
}
