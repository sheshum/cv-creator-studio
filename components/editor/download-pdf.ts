/** Fetches the CV's PDF and hands it to the browser as a file. Throws a message to show. */
export async function downloadPdf(cvId: string): Promise<void> {
  const failed = "Couldn't download the PDF. Check your connection and try again.";
  const response = await fetch(`/cv/${cvId}/pdf`).catch(() => null);
  if (!response) throw new Error(failed);
  // The server explains its own failures in plain text.
  if (!response.ok) throw new Error((await response.text()) || failed);

  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = response.headers.get("content-disposition")?.match(/filename="([^"]+)"/)?.[1] ?? "cv.pdf";
  link.click();
  URL.revokeObjectURL(url);
}
