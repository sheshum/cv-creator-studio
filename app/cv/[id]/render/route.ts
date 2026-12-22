import { renderCvHtml } from "@/lib/export/cv";

export async function GET(_req: Request, ctx: RouteContext<"/cv/[id]/render">) {
  const { id } = await ctx.params;
  const rendered = await renderCvHtml(id);
  if (!rendered) return new Response("Not found", { status: 404 });
  return new Response(rendered.html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      // The rendered CV is a static document: no scripts, no network.
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:",
      "cache-control": "no-store",
    },
  });
}
