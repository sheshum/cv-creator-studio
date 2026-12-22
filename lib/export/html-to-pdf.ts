import "server-only";
import { chromium, type Browser } from "playwright-core";

const MAX_CONCURRENT_RENDERS = 3;

export class PdfRenderError extends Error {}

// One shared browser; each render gets its own isolated context.
let browserPromise: Promise<Browser> | null = null;

function getBrowser() {
  browserPromise ??= chromium
    .launch({
      // Set CHROMIUM_PATH to use a system Chromium instead of Playwright's own download.
      executablePath: process.env.CHROMIUM_PATH || undefined,
      // Chromium's sandbox can't start as root or in many containers; opt out explicitly.
      args: process.env.CHROMIUM_NO_SANDBOX === "1" ? ["--no-sandbox"] : [],
    })
    .then((browser) => {
      browser.on("disconnected", () => {
        browserPromise = null;
      });
      return browser;
    })
    .catch((cause) => {
      browserPromise = null;
      console.error("Chromium launch failed", cause);
      const reason = cause instanceof Error ? cause.message.split("\n")[0] : String(cause);
      throw new PdfRenderError(
        `Could not start Chromium for PDF export (${reason}). If it is not installed, run \`pnpm exec playwright-core install chromium\` or set CHROMIUM_PATH; in containers or as root, set CHROMIUM_NO_SANDBOX=1.`,
        { cause },
      );
    });
  return browserPromise;
}

// Simple semaphore: renders beyond the limit wait for a free slot.
let active = 0;
const waiting: Array<() => void> = [];

async function acquire() {
  if (active >= MAX_CONCURRENT_RENDERS) await new Promise<void>((resolve) => waiting.push(resolve));
  else active++;
}

function release() {
  const next = waiting.shift();
  if (next) next();
  else active--;
}

/** Renders an HTML document to an A4 PDF with no header or footer. */
export async function htmlToPdf(html: string): Promise<Uint8Array<ArrayBuffer>> {
  await acquire();
  try {
    const browser = await getBrowser();
    // Template HTML is untrusted: no scripts, no network.
    const context = await browser.newContext({ javaScriptEnabled: false });
    try {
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
      await context.close();
    }
  } finally {
    release();
  }
}
