import { chromium } from "playwright-core";
import { getCv } from "@/lib/cv";
import { getTemplateHtml } from "@/lib/templates/load";
import { renderTemplate } from "@/lib/templates/render";

export const runtime = "nodejs";

function fileName(name: unknown) {
  const base = typeof name === "string" ? name.replace(/[^\w-]+/g, "-").replace(/^-+|-+$/g, "") : "";
  return `${base || "cv"}.pdf`;
}

export async function GET(_req: Request, ctx: RouteContext<"/cv/[id]/pdf">) {
  const { id } = await ctx.params;
  const cv = await getCv(id);
  const html = cv && (await getTemplateHtml(cv.templateSlug));
  if (!cv || !html) return new Response("Not found", { status: 404 });

  const browser = await chromium.launch({
    // Set CHROMIUM_PATH to use a system Chromium instead of Playwright's own download.
    executablePath: process.env.CHROMIUM_PATH || undefined,
  });
  try {
    // Template HTML is untrusted: no scripts, no network.
    const context = await browser.newContext({ javaScriptEnabled: false });
    await context.route("**/*", (route) => route.abort());
    const page = await context.newPage();
    await page.setContent(renderTemplate(html, cv.data), { waitUntil: "load" });
    // No header/footer (date, URL); page margins are applied by Chromium on every page.
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      displayHeaderFooter: false,
      margin: { top: "16mm", right: "16mm", bottom: "16mm", left: "16mm" },
    });
    const personal = (cv.data as { personal?: { fullName?: unknown } } | null)?.personal;
    return new Response(new Uint8Array(pdf), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename="${fileName(personal?.fullName)}"`,
        "cache-control": "no-store",
      },
    });
  } finally {
    await browser.close();
  }
}
