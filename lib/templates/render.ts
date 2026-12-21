/**
 * Minimal Mustache-style renderer, so templates stay plain HTML.
 *
 *   {{name}}          escaped value
 *   {{#name}}..{{/name}}  loop over arrays, push object scope, or render if truthy string
 *   {{^name}}..{{/name}}  render when empty
 *   {{?name}}..{{/name}}  render once (no scope change) when non-empty
 *
 * Values are always HTML-escaped. Templates are trusted markup; data is not.
 */

type Node =
  | { t: "text"; v: string }
  | { t: "var"; name: string }
  | { t: "block"; kind: "#" | "^" | "?"; name: string; children: Node[] };

const TAG = /\{\{\s*([#^?/]?)\s*([\w.]+)\s*\}\}/g;

export function parse(source: string): Node[] {
  const root: Node[] = [];
  const stack: { name: string; children: Node[] }[] = [{ name: "", children: root }];
  let last = 0;
  for (const m of source.matchAll(TAG)) {
    const top = stack[stack.length - 1];
    if (m.index > last) top.children.push({ t: "text", v: source.slice(last, m.index) });
    last = m.index + m[0].length;
    const [, sigil, name] = m;
    if (sigil === "") {
      top.children.push({ t: "var", name });
    } else if (sigil === "/") {
      if (stack.length === 1 || top.name !== name) {
        throw new Error(`Template error: unexpected {{/${name}}}`);
      }
      stack.pop();
    } else {
      const children: Node[] = [];
      top.children.push({ t: "block", kind: sigil as "#" | "^" | "?", name, children });
      stack.push({ name, children });
    }
  }
  if (stack.length > 1) throw new Error(`Template error: unclosed {{#${stack[stack.length - 1].name}}}`);
  if (last < source.length) root.push({ t: "text", v: source.slice(last) });
  return root;
}

export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function lookup(stack: unknown[], name: string): unknown {
  for (let i = stack.length - 1; i >= 0; i--) {
    const scope = stack[i];
    if (scope && typeof scope === "object" && !Array.isArray(scope) && Object.hasOwn(scope, name)) {
      return (scope as Record<string, unknown>)[name];
    }
  }
  return undefined;
}

function isEmpty(v: unknown): boolean {
  if (v == null || v === false) return true;
  if (typeof v === "string") return v.trim() === "";
  if (Array.isArray(v)) return v.every(isEmpty);
  if (typeof v === "object") return Object.values(v as object).every(isEmpty);
  return false;
}

function renderNodes(nodes: Node[], stack: unknown[]): string {
  let out = "";
  for (const n of nodes) {
    if (n.t === "text") out += n.v;
    else if (n.t === "var") out += escapeHtml(lookup(stack, n.name));
    else {
      const v = lookup(stack, n.name);
      if (n.kind === "^") {
        if (isEmpty(v)) out += renderNodes(n.children, stack);
      } else if (isEmpty(v)) {
        continue;
      } else if (n.kind === "?") {
        out += renderNodes(n.children, stack);
      } else if (Array.isArray(v)) {
        for (const item of v) if (!isEmpty(item)) out += renderNodes(n.children, [...stack, item]);
      } else if (typeof v === "object") {
        out += renderNodes(n.children, [...stack, v]);
      } else {
        out += renderNodes(n.children, stack);
      }
    }
  }
  return out;
}

export function renderTemplate(html: string, data: Record<string, unknown>): string {
  return renderNodes(parse(html), [data]);
}
