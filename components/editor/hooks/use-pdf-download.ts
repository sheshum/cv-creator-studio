import { useState } from "react";
import { downloadPdf } from "../utils/download-pdf";

/** Downloads the PDF. It is made from what is saved, so `saveFirst` runs before it and can stop it. */
export function usePdfDownload(resumeId: string, saveFirst: () => Promise<boolean>) {
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  async function download() {
    setDownloadError("");
    if (!(await saveFirst())) return;
    setDownloading(true);
    try {
      await downloadPdf(resumeId);
    } catch (e) {
      setDownloadError((e as Error).message);
    } finally {
      setDownloading(false);
    }
  }

  return { downloading, downloadError, download };
}
