import { exportCvPdf } from "@/lib/export/cv";

export async function GET(_req: Request, ctx: RouteContext<"/cv/[id]/pdf">) {
  const { id } = await ctx.params;
  try {
    const result = await exportCvPdf(id);
    if (!result) return new Response("Not found", { status: 404 });
    return new Response(result.pdf, {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename="${result.fileName}"`,
        "cache-control": "no-store",
      },
    });
  } catch (error) {
    // The cause can name server paths and setup commands, so it is only logged.
    console.error(`PDF export failed for CV ${id}`, error);
    return new Response("PDF export failed", { status: 500 });
  }
}
