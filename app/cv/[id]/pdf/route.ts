import { exportCvPdf } from "@/lib/export/cv";

export const runtime = "nodejs";

export async function GET(_req: Request, ctx: RouteContext<"/cv/[id]/pdf">) {
  const { id } = await ctx.params;
  const result = await exportCvPdf(id);
  if (!result) return new Response("Not found", { status: 404 });
  return new Response(result.pdf, {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${result.fileName}"`,
      "cache-control": "no-store",
    },
  });
}
