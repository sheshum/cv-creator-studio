/**
 * The app's HTML and CSS for a CV, as Mustache templates (values are escaped).
 * Kept as strings so the browser preview and the server share them.
 */
import type { SectionType } from "../sections/catalog";
import type { DISPLAYS } from "./types";

const dates = `<span class="dates">{{start}}{{#end}} – {{end}}{{/end}}</span>`;

const experienceBody = `<div class="entry-head"><span>{{role}}</span></div>
{{#company}}<div class="sub">{{company}}</div>{{/company}}
{{#description}}<p class="multiline">{{description}}</p>{{/description}}`;

const educationBody = `<div class="entry-head"><span>{{degree}}</span></div>
{{#school}}<div class="sub">{{school}}</div>{{/school}}`;

const datesRight = (body: string) =>
  `{{#entries}}<div class="entry dates-right">${dates}${body}</div>{{/entries}}`;
const datesLeft = (body: string) =>
  `{{#entries}}<div class="entry dates-left">${dates}<div>${body}</div></div>{{/entries}}`;

/** Section contents, by type and display option. */
export const SECTION_VIEWS: { [T in SectionType]: Record<(typeof DISPLAYS)[T][number], string> } = {
  summary: { paragraph: `{{#entries}}<p class="multiline">{{text}}</p>{{/entries}}` },
  experience: { "dates-right": datesRight(experienceBody), "dates-left": datesLeft(experienceBody) },
  education: { "dates-right": datesRight(educationBody), "dates-left": datesLeft(educationBody) },
  skills: {
    inline: `<ul class="skills-inline">{{#entries}}<li>{{name}}</li>{{/entries}}</ul>`,
    bullets: `<ul class="skills-bullets">{{#entries}}<li>{{name}}</li>{{/entries}}</ul>`,
  },
};

export const SECTION = `<section class="section section-{{type}}">
{{#title}}<h2 class="{{classes}}" style="{{style}}">{{text}}</h2>{{/title}}
{{{body}}}
</section>`;

export const PAGE = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{{personal.fullName}} - CV</title>
<style>${/* The theme comes first so the shared rules can use it. */ ""}
:root { --font: {{{font}}}; --size: {{fontSize}}px; --text: {{textColor}}; --accent: {{accentColor}}; }
{{{css}}}
</style>
</head>
<body>
<div class="cv layout-{{layout}}">
{{#personal}}
<header class="header">
  <h1>{{fullName}}</h1>
  {{#headline}}<div class="headline">{{headline}}</div>{{/headline}}
  <div class="contact">
    {{#email}}<span>{{email}}</span>{{/email}}
    {{#phone}}<span>{{phone}}</span>{{/phone}}
    {{#location}}<span>{{location}}</span>{{/location}}
    {{#website}}<span>{{website}}</span>{{/website}}
  </div>
</header>
{{/personal}}
<main class="main">{{{main}}}</main>
{{#hasSidebar}}<aside class="sidebar">{{{sidebar}}}</aside>{{/hasSidebar}}
</div>
</body>
</html>`;

export const FONTS = {
  serif: `Georgia, "Times New Roman", serif`,
  sans: `"Helvetica Neue", Helvetica, Arial, sans-serif`,
  mono: `ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`,
};

// The PDF export adds 16mm (60px) page margins; on screen the body padding stands in for them.
export const CSS = `
@page { size: A4; margin: 16mm; }
* { box-sizing: border-box; }
body { font-family: var(--font); font-size: var(--size); color: var(--text); margin: 0; padding: 60px; line-height: 1.45; overflow-wrap: break-word; }
@media print { body { padding: 0; } }
.cv { display: grid; column-gap: 28px; align-items: start; grid-template-columns: minmax(0, 1fr); }
.layout-sidebar-left { grid-template-columns: minmax(0, 1fr) minmax(0, 2.4fr); grid-template-areas: "header header" "sidebar main"; }
.layout-sidebar-right { grid-template-columns: minmax(0, 2.4fr) minmax(0, 1fr); grid-template-areas: "header header" "main sidebar"; }
.layout-sidebar-left .header, .layout-sidebar-right .header { grid-area: header; }
.layout-sidebar-left .main, .layout-sidebar-right .main { grid-area: main; }
.sidebar { grid-area: sidebar; }
h1 { font-size: 2.15em; margin: 0; letter-spacing: .5px; }
.headline { font-size: 1.15em; margin: 2px 0 8px; opacity: .85; }
.contact { font-size: .9em; opacity: .75; }
.contact span + span::before { content: " · "; }
.title { font-size: .93em; margin: 22px 0 10px; padding-bottom: 3px; color: var(--title-color); break-after: avoid; }
.title--uppercase { text-transform: uppercase; letter-spacing: 1.5px; }
.title--normal { font-weight: normal; }
.title--bold { font-weight: bold; }
.title--background { background: var(--title-background); padding: 4px 8px; }
.title--divider-full-width { border-bottom: 1px solid var(--accent); }
.title--divider-text-width { border-bottom: 2px solid var(--accent); width: fit-content; max-width: 100%; }
.section:not(:has(.title)) { margin-top: 22px; }
.entry { margin-bottom: 12px; break-inside: avoid; }
.entry-head { font-weight: bold; }
.sub { font-style: italic; opacity: .85; }
.dates { opacity: .75; }
.dates-right > .dates { float: right; margin-left: 12px; white-space: nowrap; }
.dates-left { display: grid; grid-template-columns: 8.5em minmax(0, 1fr); column-gap: 12px; }
.sidebar .dates-right > .dates { float: none; display: block; margin: 0; }
.sidebar .dates-left { grid-template-columns: minmax(0, 1fr); }
.multiline { white-space: pre-line; margin: 4px 0 0; }
.skills-inline { list-style: none; margin: 0; padding: 0; }
.skills-inline li { display: inline; }
.skills-inline li + li::before { content: ", "; }
.skills-bullets { margin: 0; padding-left: 1.3em; }
`;
