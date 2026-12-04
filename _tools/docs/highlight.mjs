// Build-time C# syntax highlighting (VS Code Dark+ style token classes, see docs.css).
// Package-agnostic: PascalCase names are types, PascalCase names before "(" are methods.

const KEYWORDS = new Set((
  'abstract as base bool break byte case catch char checked class const continue decimal default delegate do ' +
  'double else enum event explicit extern false finally fixed float for foreach goto if implicit in int interface ' +
  'internal is lock long namespace new null object operator out override params private protected public readonly ' +
  'ref return sbyte sealed short sizeof stackalloc static string struct switch this throw true try typeof uint ulong ' +
  'unchecked unsafe ushort using var virtual void volatile while async await get set value yield nameof record'
).split(' '));

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function highlight(src) {
  const re = /(\/\/.*$)|(\/\*[\s\S]*?\*\/)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)')|(\b\d+(?:\.\d+)?[fFdDmMuUlL]?\b)|(\b[A-Za-z_]\w*\b)|(\s+)|(.)/gm;
  let out = '';
  let prevWord = '';
  let m;
  while ((m = re.exec(src)) !== null) {
    const [tok, line, block, str, num, word] = m;
    if (line || block) out += `<span class="tk-com">${esc(tok)}</span>`;
    else if (str) out += `<span class="tk-str">${esc(str)}</span>`;
    else if (num) out += `<span class="tk-num">${num}</span>`;
    else if (word) {
      const rest = src.slice(re.lastIndex);
      const isCall = /^\s*(<[^>()]*>)?\s*\(/.test(rest);
      if (KEYWORDS.has(word)) out += `<span class="tk-kw">${word}</span>`;
      else if (isCall && prevWord !== 'new') out += `<span class="tk-fn">${word}</span>`;
      else if (/^[A-Z]/.test(word)) out += `<span class="tk-type">${word}</span>`;
      else out += `<span class="tk-var">${word}</span>`;
      prevWord = word;
    }
    else {
      out += esc(tok);
      if (!/^\s+$/.test(tok)) prevWord = '';
    }
  }
  return out;
}
