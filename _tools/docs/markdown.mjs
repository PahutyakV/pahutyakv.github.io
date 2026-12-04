// Minimal Markdown -> HTML converter for the documentation sources.
// Supports what the docs use: front matter, headings, paragraphs, ordered/unordered lists,
// tables, fenced code blocks, blockquotes, inline code, bold, italic, links and \-escapes.
// Kept small on purpose: no npm dependencies.

import { highlight } from './highlight.mjs';

export function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Splits "---\nkey: value\n---" front matter from the body. */
export function parseFrontMatter(src) {
  const meta = {};
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(src);
  if (!m) return { meta, body: src };
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: src.slice(m[0].length) };
}

/** Heading text -> URL fragment: "Weights from a curve" -> "weights-from-a-curve". */
export function slugify(text) {
  return text.toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z]+;/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

/**
 * Inline formatting. `resolveLink(href)` rewrites link targets (e.g. "page.md#x" -> "/assets/a/page/#x").
 * Code spans are cut out first so nothing inside them is formatted.
 */
export function inline(text, resolveLink) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(c) - 1}\u0000`);
  const escapes = [];
  s = s.replace(/\\([\\`*_[\]()#+\-.!|>])/g, (_, c) => `\u0001${escapes.push(c) - 1}\u0001`);
  s = escapeHtml(s);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    const target = resolveLink ? resolveLink(href) : href;
    const external = /^https?:\/\//.test(target);
    return `<a href="${target}"${external ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^\w*])\*([^*\s][^*]*)\*(?!\w)/g, '$1<em>$2</em>');
  s = s.replace(/\u0001(\d+)\u0001/g, (_, i) => escapeHtml(escapes[i]));
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${escapeHtml(codes[i])}</code>`);
  return s;
}

function splitRow(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
}

/**
 * Converts a Markdown body to HTML.
 * Returns { html, title, headings } where headings are the h2/h3 used for "On this page".
 * The first h1 becomes `title` and is not included in `html` (the template renders it).
 */
export function renderMarkdown(src, resolveLink) {
  const lines = src.replace(/\r\n/g, '\n').split('\n');
  const out = [];
  const headings = [];
  const usedIds = new Map();
  let title = '';
  let i = 0;

  const uniqueId = text => {
    const base = slugify(text) || 'section';
    const n = usedIds.get(base) || 0;
    usedIds.set(base, n + 1);
    return n === 0 ? base : `${base}-${n + 1}`;
  };

  const isBlockStart = l => /^(#{1,6}\s|```|>\s?|\s*[-*]\s|\s*\d+\.\s|\|)/.test(l);

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) { i++; continue; }

    // Fenced code block
    const fence = /^```(\w*)/.exec(line);
    if (fence) {
      const lang = fence[1].toLowerCase();
      const code = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++]);
      i++;
      const text = code.join('\n');
      const body = lang === 'csharp' || lang === 'cs' || lang === 'c#' ? highlight(text) : escapeHtml(text);
      out.push(`<div class="code-block"><pre><code class="lang-${lang || 'text'}">${body}</code></pre></div>`);
      continue;
    }

    // Heading
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      const level = h[1].length;
      const content = inline(h[2].trim(), resolveLink);
      if (level === 1 && !title) { title = content; i++; continue; }
      const id = uniqueId(content);
      if (level === 2 || level === 3) headings.push({ level, id, text: content.replace(/<[^>]+>/g, '') });
      out.push(`<h${level} id="${id}"><a class="anchor" href="#${id}" aria-hidden="true">#</a>${content}</h${level}>`);
      i++;
      continue;
    }

    // Blockquote (rendered as a note)
    if (/^>\s?/.test(line)) {
      const quote = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) quote.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<div class="note">${inline(quote.join(' '), resolveLink)}</div>`);
      continue;
    }

    // Table: header row followed by a |---| separator
    if (line.trim().startsWith('|') && i + 1 < lines.length && /^\s*\|?\s*:?-{3,}/.test(lines[i + 1])) {
      const header = splitRow(line);
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(splitRow(lines[i++]));
      out.push('<div class="table-wrap"><table><thead><tr>' +
        header.map(c => `<th>${inline(c, resolveLink)}</th>`).join('') +
        '</tr></thead><tbody>' +
        rows.map(r => '<tr>' + r.map(c => `<td>${inline(c, resolveLink)}</td>`).join('') + '</tr>').join('') +
        '</tbody></table></div>');
      continue;
    }

    // Lists (one level, which is all the docs use)
    const ordered = /^\s*\d+\.\s+/.test(line);
    if (ordered || /^\s*[-*]\s+/.test(line)) {
      const itemRe = ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/;
      const items = [];
      while (i < lines.length && itemRe.test(lines[i])) {
        let item = lines[i++].replace(itemRe, '');
        // Continuation lines indented under the item
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !itemRe.test(lines[i])) item += ' ' + lines[i++].trim();
        items.push(`<li>${inline(item, resolveLink)}</li>`);
      }
      const tag = ordered ? 'ol' : 'ul';
      out.push(`<${tag}>${items.join('')}</${tag}>`);
      continue;
    }

    // Paragraph: until a blank line or the start of another block
    const para = [line.trim()];
    i++;
    while (i < lines.length && lines[i].trim() && !isBlockStart(lines[i])) para.push(lines[i++].trim());
    out.push(`<p>${inline(para.join(' '), resolveLink)}</p>`);
  }

  return { html: out.join('\n'), title, headings };
}
