import { useState } from "react";
import { saveCvSection, savePersonalInfo, type SaveResult } from "@/lib/actions";
import { setEntries, setPersonal, type CvContent } from "@/lib/sections/content";
import { entriesOf, isDirty, type Panel } from "../utils/panel-utils";

/** The resume being edited, and saving it one panel at a time. */
export function useResumeDraft(resumeId: string, initial: CvContent) {
  // `draft` is what is on screen and in the preview; `saved` is what the database has.
  const [draft, setDraft] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  /** Sends a change to the server. False means it was not saved, and `error` says why. */
  async function send(request: () => Promise<SaveResult>): Promise<boolean> {
    setBusy(true);
    setError("");
    try {
      const result = await request();
      if (result.ok) setSaved(result.content);
      else setError(result.error);
      return result.ok;
    } catch {
      setError("Couldn't save. Check your connection and try again.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  /** Saves a panel if it has changes. False means it could not be saved. */
  async function save(panel: Panel): Promise<boolean> {
    if (!isDirty(panel, draft, saved)) return true;
    try {
      // Same checks as the server, so problems show without a round trip.
      if (panel === "personal") setPersonal(draft, draft.personal);
      else setEntries(draft, panel, entriesOf(draft, panel));
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
    return send(() =>
      panel === "personal"
        ? savePersonalInfo(resumeId, draft.personal)
        : saveCvSection(resumeId, panel, entriesOf(draft, panel)),
    );
  }

  return { draft, setDraft, saved, busy, error, setError, send, save };
}

export type ResumeDraft = ReturnType<typeof useResumeDraft>;
