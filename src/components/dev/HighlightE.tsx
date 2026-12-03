/**
 * A small server-side highlighter for E source (and the JSON / shell snippets shown next to it).
 * Keywords follow the E lexer (libElaraParallelAssembly/e/e_lexer.c kw_kind).
 */
const KEYWORDS = new Set([
  "return", "struct", "type", "enum", "kernel", "worker", "function", "at_entry", "if", "else", "while", "for",
  "switch", "case", "default", "break", "continue", "declare", "dynamic", "acl", "gsm_acl", "kernelId", "next",
  "reg", "local", "shared", "static", "inline", "router", "import", "union", "const",
]);
const TYPES = new Set(["int", "byte", "string", "void", "bool", "char", "short", "long", "uint", "f32", "f64"]);

type Tok = { cls?: string; text: string };

const RE =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*")|('(?:\\.|[^'\\])*')|(^[ \t]*#[^\n]*)|(@[A-Za-z_][\w:.]*)|(\b0x[0-9A-Fa-f]+\b|\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/gm;

function tokenize(src: string): Tok[] {
  const out: Tok[] = [];
  let last = 0;
  for (const m of src.matchAll(RE)) {
    const i = m.index ?? 0;
    if (i > last) out.push({ text: src.slice(last, i) });
    const [t, comment, str, chr, pre, attr, num, ident] = m;
    if (comment) out.push({ cls: "tk-c", text: t });
    else if (str || chr) out.push({ cls: "tk-s", text: t });
    else if (pre) out.push({ cls: "tk-p", text: t });
    else if (attr) out.push({ cls: "tk-a", text: t });
    else if (num) out.push({ cls: "tk-n", text: t });
    else if (ident && KEYWORDS.has(t)) out.push({ cls: "tk-k", text: t });
    else if (ident && TYPES.has(t)) out.push({ cls: "tk-t", text: t });
    else if (ident && /^[A-Z][A-Za-z0-9]*[a-z][A-Za-z0-9]*$/.test(t)) out.push({ cls: "tk-t", text: t });
    else out.push({ text: t });
    last = i + t.length;
  }
  if (last < src.length) out.push({ text: src.slice(last) });
  return out;
}

export function HighlightE({ code }: { code: string }) {
  return (
    <>
      {tokenize(code).map((t, i) => (t.cls ? <span key={i} className={t.cls}>{t.text}</span> : t.text))}
    </>
  );
}
