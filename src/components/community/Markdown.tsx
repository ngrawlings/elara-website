import type { ReactNode } from "react";
import { HighlightE } from "@/components/dev/HighlightE";

/*
 * A small, safe Markdown renderer for forum posts. It builds React elements directly, so no
 * HTML from a post is ever interpreted. Supported: paragraphs, line breaks, # headings,
 * - and 1. lists, > quotes, ``` fenced code (```e is highlighted as E), `inline code`,
 * **bold**, *italic*, [links](https://…), bare https:// links and | tables |.
 */

const SAFE_URL = /^(https?:\/\/|\/(?!\/)|#)/i;

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(`[^`\n]+`)|(\*\*[^*\n]+\*\*)|(\*[^*\s][^*\n]*\*)|(\[[^\]\n]+\]\([^)\s]+\))|(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"])/g;
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(re)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    const k = `${keyBase}-${i++}`;
    const s = m[0];
    if (m[1]) out.push(<code key={k}>{s.slice(1, -1)}</code>);
    else if (m[2]) out.push(<strong key={k}>{inline(s.slice(2, -2), k)}</strong>);
    else if (m[3]) out.push(<em key={k}>{inline(s.slice(1, -1), k)}</em>);
    else if (m[4]) {
      const close = s.indexOf("](");
      const label = s.slice(1, close);
      const href = s.slice(close + 2, -1);
      out.push(
        SAFE_URL.test(href) ? (
          <a key={k} href={href} rel="nofollow ugc noopener noreferrer">
            {label}
          </a>
        ) : (
          s
        ),
      );
    } else if (m[5]) {
      out.push(
        <a key={k} href={s} rel="nofollow ugc noopener noreferrer">
          {s}
        </a>,
      );
    }
    last = at + s.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function withBreaks(lines: string[], key: string): ReactNode[] {
  return lines.flatMap((l, i) => (i === 0 ? inline(l, `${key}-${i}`) : [<br key={`${key}-br${i}`} />, ...inline(l, `${key}-${i}`)]));
}

/** `headingShift`: how many levels a heading is pushed down ("## x" is an h4 by default, to sit under a post title). */
export function Markdown({ source, headingShift = 2 }: { source: string; headingShift?: number }) {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let n = 0;
  const isBlank = (l: string) => l.trim() === "";
  const startsBlock = (l: string) => /^(```|#{1,4}\s|>\s?|\s*[-*]\s+|\s*\d+[.)]\s+)/.test(l);

  while (i < lines.length) {
    const line = lines[i];
    const key = `b${n++}`;
    if (isBlank(line)) {
      i++;
      continue;
    }
    const fence = line.match(/^```\s*([\w+-]*)\s*$/);
    if (fence) {
      const lang = fence[1].toLowerCase();
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i])) code.push(lines[i++]);
      i++;
      const text = code.join("\n");
      blocks.push(
        <figure key={key} className="code-block">
          {lang ? <figcaption>{lang}</figcaption> : null}
          <pre>
            <code>{lang === "e" ? <HighlightE code={text} /> : text}</code>
          </pre>
        </figure>,
      );
      continue;
    }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      const level = Math.min(h[1].length + headingShift, 6);
      const Tag = `h${level}` as "h2" | "h3" | "h4" | "h5" | "h6";
      blocks.push(<Tag key={key}>{inline(h[2], key)}</Tag>);
      i++;
      continue;
    }
    if (/^>\s?/.test(line)) {
      const q: string[] = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) q.push(lines[i++].replace(/^>\s?/, ""));
      blocks.push(
        <blockquote key={key}>
          <Markdown source={q.join("\n")} />
        </blockquote>,
      );
      continue;
    }
    if (/^\s*\|.*\|\s*$/.test(line) && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] ?? "")) {
      const cells = (l: string) => l.trim().slice(1, -1).split("|").map((c) => c.trim());
      const head = cells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]));
      blocks.push(
        <div key={key} className="md-table">
          <table>
            <thead><tr>{head.map((c, j) => <th key={j}>{inline(c, `${key}-h${j}`)}</th>)}</tr></thead>
            <tbody>{rows.map((r, k) => <tr key={k}>{r.map((c, j) => <td key={j}>{inline(c, `${key}-${k}-${j}`)}</td>)}</tr>)}</tbody>
          </table>
        </div>,
      );
      continue;
    }
    const ordered = /^\s*\d+[.)]\s+/.test(line);
    if (ordered || /^\s*[-*]\s+/.test(line)) {
      const itemRe = ordered ? /^\s*\d+[.)]\s+/ : /^\s*[-*]\s+/;
      const items: string[][] = [];
      while (i < lines.length && !isBlank(lines[i])) {
        if (itemRe.test(lines[i])) items.push([lines[i].replace(itemRe, "")]);
        else if (/^\s+\S/.test(lines[i]) && items.length) items[items.length - 1].push(lines[i].trim());
        else break;
        i++;
      }
      const lis = items.map((it, j) => <li key={j}>{withBreaks(it, `${key}-${j}`)}</li>);
      blocks.push(ordered ? <ol key={key}>{lis}</ol> : <ul key={key}>{lis}</ul>);
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && !isBlank(lines[i]) && (para.length === 0 || !startsBlock(lines[i]))) para.push(lines[i++]);
    blocks.push(<p key={key}>{withBreaks(para, key)}</p>);
  }
  return <>{blocks}</>;
}
