import { renderCv } from "@/lib/templates/render";
import { SAMPLE_CV } from "@/lib/templates/sample";
import type { Template } from "@/lib/templates/types";

const PAGE_WIDTH = 794; // A4 at 96 dpi
const WIDTH = 270;
const HEIGHT = 310; // the top of the page; the rest is cut off

/** A small, non-interactive picture of a template filled with sample details. */
export function TemplateThumbnail({ template }: { template: Template }) {
  const scale = WIDTH / PAGE_WIDTH;

  /**
   * We should refactor this to use an image instead of rendering when possible.
   * After mechanism for generating and storing tumbnails is available.
   */
  return (
    <div aria-hidden className="mx-auto overflow-hidden rounded-t-md bg-white shadow-md" style={{ width: WIDTH, height: HEIGHT }}>
      <iframe
        srcDoc={renderCv(template, SAMPLE_CV)}
        sandbox=""
        tabIndex={-1}
        title={`${template.name} example`}
        className="pointer-events-none origin-top-left"
        style={{ width: PAGE_WIDTH, height: HEIGHT / scale, transform: `scale(${scale})` }}
      />
    </div>
  );
}
