/** Turns CV content and a template into HTML. Runs on the server (PDF) and in the browser (live preview). */
import Mustache from "mustache";
import { SECTIONS } from "../sections/catalog";
import { normalizeEntries, type CvContent, type CvSection } from "../sections/content";
import { DISPLAYS, type Template } from "./types";
import { CSS, FONTS, PAGE, SECTION, SECTION_VIEWS } from "./views";

function titleFor(template: Template, type: CvSection["type"]) {
  const { text = SECTIONS[type].title, ...style } = { ...template.sectionTitle, ...template.sections[type]?.title };
  if (!style.show) return null;
  const named = { text: "var(--text)", accent: "var(--accent)" };
  const titleColor = style.color === "text" || style.color === "accent" ? named[style.color] : style.color;
  const classes = ["title", `title--${style.weight}`, `title--divider-${style.divider}`];
  if (style.uppercase) classes.push("title--uppercase");
  let css = `--title-color: ${titleColor};`;
  if (style.background !== "none") {
    classes.push("title--background");
    css += ` --title-background: ${style.background};`;
  }
  return { text, classes: classes.join(" "), style: css };
}

function renderSection(template: Template, { type, entries }: CvSection): string {
  const views: Record<string, string> = SECTION_VIEWS[type];
  const display = template.sections[type]?.display ?? DISPLAYS[type][0];
  const body = Mustache.render(views[display], { entries });
  return Mustache.render(SECTION, { type, title: titleFor(template, type), body });
}

/** Sections keep the user's order within their column. Those with nothing filled in are left out. */
export function renderCv(template: Template, content: CvContent): string {
  const { theme, layout } = template;
  const filled = content.sections
    .map(({ type, entries }) => ({ type, entries: normalizeEntries(SECTIONS[type], entries) }))
    .filter((s) => s.entries.length > 0);
  const column = (inSidebar: boolean) =>
    filled
      .filter((s) => layout.sidebar.includes(s.type) === inSidebar)
      .map((s) => renderSection(template, s))
      .join("\n");

  return Mustache.render(PAGE, {
    ...theme,
    font: FONTS[theme.font],
    css: CSS,
    layout: layout.type,
    hasSidebar: layout.type !== "single",
    personal: content.personal,
    main: column(false),
    sidebar: column(true),
  });
}
