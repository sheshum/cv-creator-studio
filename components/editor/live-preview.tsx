"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CvContent } from "@/lib/sections/content";
import { renderCv } from "@/lib/templates/render";
import type { Template } from "@/lib/templates/types";

/** A4 at 96 dpi. The page is laid out at this width, then scaled to fit. */
const PAGE_WIDTH = 794;
const PAGE_HEIGHT = 1123;
const DELAY_MS = 150;

export function LivePreview({ template, content }: { template: Template; content: CvContent }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState(PAGE_HEIGHT);
  const html = useMemo(() => renderCv(template, content), [template, content]);
  // The frame loads once; later changes swap its body so it doesn't flash or jump.
  const [initialHtml] = useState(html);
  const latest = useRef(html);

  function paint() {
    const doc = frame.current?.contentDocument;
    if (!doc?.body) return;
    doc.body.innerHTML = new DOMParser().parseFromString(latest.current, "text/html").body.innerHTML;
    setHeight(Math.max(PAGE_HEIGHT, doc.body.scrollHeight));
  }

  useEffect(() => {
    latest.current = html;
    const timer = setTimeout(paint, DELAY_MS);
    return () => clearTimeout(timer);
  }, [html]);

  useEffect(() => {
    const element = box.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      // Zero while hidden (narrow screens show either the form or the preview).
      if (entry.contentRect.width) setScale(Math.min(1, entry.contentRect.width / PAGE_WIDTH));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={box} className="w-full">
      <div
        className="mx-auto overflow-hidden rounded-md border border-zinc-300 bg-white"
        style={{ width: PAGE_WIDTH * scale, height: height * scale }}
      >
        {/* sandbox without allow-scripts: template HTML can never run script. */}
        <iframe
          ref={frame}
          srcDoc={initialHtml}
          onLoad={paint}
          sandbox="allow-same-origin"
          title="Live CV preview"
          className="origin-top-left"
          style={{ width: PAGE_WIDTH, height, transform: `scale(${scale})` }}
        />
      </div>
    </div>
  );
}
