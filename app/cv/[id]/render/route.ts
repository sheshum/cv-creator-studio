import { getCv } from "@/lib/cv";
import { getTemplateHtml } from "@/lib/templates/load";
import { renderTemplate } from "@/lib/templates/render";

export async function GET(_req: Request, ctx: RouteContext<"/cv/[id]/render">) {
  const { id } = await ctx.params;
  const cv = await getCv(id);
  const html = cv && (await getTemplateHtml(cv.templateSlug));
  if (!cv || !html) return new Response("Not found", { status: 404 });
  return new Response(renderTemplate(html, cv.data), {
    headers: {
      "content-type": "text/html; charset=utf-8",
      // The rendered CV is a static document: no scripts, no network.
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:",
      "cache-control": "no-store",
    },
  });
}
