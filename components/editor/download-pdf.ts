/** Fetches the CV's PDF and hands it to the browser as a file. Throws a message to show. */
export async function downloadPdf(cvId: string): Promise<void> {
  const response = await fetch(`/cv/${cvId}/pdf`).catch(() => null);
  if (!response) throw new Error("Couldn't download the PDF. Check your connection and try again.");
  if (!response.ok) throw new Error("Couldn't create the PDF. Please try again later.");

  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = response.headers.get("content-disposition")?.match(/filename="([^"]+)"/)?.[1] ?? "cv.pdf";
  link.click();
  URL.revokeObjectURL(url);
}
