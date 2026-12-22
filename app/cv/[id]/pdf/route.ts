import { exportCvPdf } from "@/lib/export/cv";
import { PdfRenderError } from "@/lib/export/html-to-pdf";

export const runtime = "nodejs";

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
    console.error(`PDF export failed for CV ${id}`, error);
    const message =
      error instanceof PdfRenderError ? error.message : "Could not generate the PDF. Please try again.";
    return new Response(message, { status: 500 });
  }
}
