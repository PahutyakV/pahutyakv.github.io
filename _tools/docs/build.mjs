// Builds the asset documentation pages of the website.
//
//   node _tools/docs/build.mjs
//
// Sources:  _docs/site.json              packages listed on the docs hub
//           _docs/<slug>/docs.json       one folder per asset with its own docs
//           _docs/<slug>/<page>.md       English Markdown pages
// Output:   assets/index.html            docs hub
//           assets/<slug>/index.html     "index" page
//           assets/<slug>/<page>/index.html
//           sitemap.xml                  /assets/ entries are regenerated, other entries are kept
// Finally every internal link and #anchor in the generated pages is checked.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderMarkdown, parseFrontMatter, escapeHtml } from './markdown.mjs';

const TOOL_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(TOOL_DIR, '..', '..');
const SRC = path.join(ROOT, '_docs');
const OUT = path.join(ROOT, 'assets');
const TEMPLATES = path.join(TOOL_DIR, 'templates');

const site = readJson(path.join(SRC, 'site.json'));
const year = new Date().getFullYear();
const generated = [];          // { file, url } of every page written in this run
const sitemapUrls = [];        // { loc, lastmod }

// ---------------------------------------------------------------- helpers

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); }
  catch (e) { fail(`Cannot read ${path.relative(ROOT, file)}: ${e.message}`); }
}

function fail(message) {
  console.error(`ERROR: ${message}`);
  process.exit(1);
}

/** Reads text with LF line endings: git on Windows may check sources out with CRLF. */
function readText(file) {
  return fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
}

function template(name) {
  return readText(path.join(TEMPLATES, `${name}.html`));
}

/** Fills {{key}} placeholders and {{> partial}} includes. Unknown keys are an error, not silent blanks. */
function fill(text, values) {
  text = text.replace(/\{\{>\s*(\w+)\s*\}\}/g, (_, p) => template(p).replace(/\n$/, ''));
  return text.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in values)) fail(`Template placeholder {{${key}}} has no value`);
    return values[key];
  });
}

function write(file, html, url) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  generated.push({ file, url });
}

function pageUrl(slug, page) {
  return page === 'index' ? `/assets/${slug}/` : `/assets/${slug}/${page}/`;
}

function isoDate(file) {
  return fs.statSync(file).mtime.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------- package docs

function buildPackage(slug) {
  const dir = path.join(SRC, slug);
  const config = readJson(path.join(dir, 'docs.json'));
  for (const key of ['name', 'version', 'groups']) if (!config[key]) fail(`${slug}/docs.json: "${key}" is required`);

  const order = config.groups.flatMap(g => g.pages);
  const mdFiles = fs.readdirSync(dir).filter(f => f.endsWith('.md')).map(f => f.slice(0, -3));
  for (const p of order) if (!mdFiles.includes(p)) fail(`${slug}/docs.json lists "${p}" but ${slug}/${p}.md does not exist`);
  for (const f of mdFiles) if (!order.includes(f)) fail(`${slug}/${f}.md is not listed in ${slug}/docs.json groups`);
  if (!order.includes('index')) fail(`${slug}/docs.json must list an "index" page`);

  // "page.md#anchor" -> "/assets/slug/page/#anchor"; other links are left as they are.
  const resolveLink = href => {
    const m = /^([\w-]+)\.md(#.*)?$/.exec(href);
    if (!m) return href;
    if (!order.includes(m[1])) fail(`${slug}: link to unknown page "${href}"`);
    return pageUrl(slug, m[1]) + (m[2] || '');
  };

  // Render every page first so navigation can use the real titles.
  const pages = order.map(page => {
    const file = path.join(dir, `${page}.md`);
    const { meta, body } = parseFrontMatter(readText(file));
    const rendered = renderMarkdown(body, resolveLink);
    const navTitle = meta.title || rendered.title.replace(/<[^>]+>/g, '');
    if (!rendered.title) fail(`${slug}/${page}.md needs a "# Title" heading`);
    return { page, file, meta, navTitle, ...rendered };
  });

  const nav = config.groups.map(group => {
    const links = group.pages.map(p => {
      const info = pages.find(x => x.page === p);
      return `          <li><a href="${pageUrl(slug, p)}" data-page="${p}">${escapeHtml(info.navTitle)}</a></li>`;
    }).join('\n');
    return `      <div class="docs-nav-group">\n        <span class="docs-nav-title">${escapeHtml(group.title)}</span>\n        <ul>\n${links}\n        </ul>\n      </div>`;
  }).join('\n');

  pages.forEach((p, i) => {
    const prev = pages[i - 1];
    const next = pages[i + 1];
    const pager = [
      prev ? `      <a class="docs-pager-link prev" href="${pageUrl(slug, prev.page)}"><span>Previous</span>${escapeHtml(prev.navTitle)}</a>` : '      <span></span>',
      next ? `      <a class="docs-pager-link next" href="${pageUrl(slug, next.page)}"><span>Next</span>${escapeHtml(next.navTitle)}</a>` : '      <span></span>',
    ].join('\n');

    const toc = p.headings.length
      ? '    <span class="docs-toc-title">On this page</span>\n    <ul>\n' +
        p.headings.map(h => `      <li class="lvl-${h.level}"><a href="#${h.id}">${escapeHtml(h.text)}</a></li>`).join('\n') +
        '\n    </ul>'
      : '';

    const url = pageUrl(slug, p.page);
    const isIndex = p.page === 'index';
    const html = fill(template('page'), {
      pageTitle: escapeHtml(isIndex ? `${config.name} Documentation | PahutyakV` : `${p.navTitle} - ${config.name} Docs | PahutyakV`),
      description: escapeHtml(p.meta.description || `${config.name} documentation: ${p.navTitle}.`),
      canonical: site.siteUrl + url,
      siteUrl: site.siteUrl,
      accent: config.accent || 'var(--accent)',
      slug,
      page: p.page,
      name: escapeHtml(config.name),
      version: escapeHtml(config.version),
      storeLink: config.comingSoon
        ? '<span class="docs-store">Coming soon to the Asset Store</span>'
        : `<a href="${config.assetStore || 'https://assetstore.unity.com/publishers/123098'}" target="_blank" rel="noopener" class="docs-store">Get it on the Asset Store <span class="arrow" aria-hidden="true">↗</span></a>`,
      nav: nav.replace(`data-page="${p.page}"`, `data-page="${p.page}" aria-current="page"`),
      breadcrumbPage: isIndex ? '' : `<span>/</span><span>${escapeHtml(p.navTitle)}</span>`,
      title: p.title,
      content: p.html,
      pager,
      toc,
      year,
    });

    const outFile = isIndex ? path.join(OUT, slug, 'index.html') : path.join(OUT, slug, p.page, 'index.html');
    write(outFile, html, url);
    sitemapUrls.push({ loc: site.siteUrl + url, lastmod: isoDate(p.file) });
  });

  // Remove page folders left over from renamed or deleted pages (only folders this tool generated).
  for (const entry of fs.readdirSync(path.join(OUT, slug), { withFileTypes: true })) {
    if (!entry.isDirectory() || order.includes(entry.name)) continue;
    const stale = path.join(OUT, slug, entry.name, 'index.html');
    if (fs.existsSync(stale) && fs.readFileSync(stale, 'utf8').includes('Generated by _tools/docs/build.mjs')) {
      fs.rmSync(path.join(OUT, slug, entry.name), { recursive: true });
      console.log(`removed stale page /assets/${slug}/${entry.name}/`);
    }
  }

  console.log(`built ${config.name} ${config.version}: ${pages.length} pages`);
}

// ---------------------------------------------------------------- hub

function buildHub(localSlugs) {
  const cards = site.packages.map(pkg => {
    const local = !/^https?:\/\//.test(pkg.docs);
    if (local && !localSlugs.includes(pkg.docs)) fail(`site.json: "${pkg.name}" points to _docs/${pkg.docs}, which does not exist`);
    const href = local ? `/assets/${pkg.docs}/` : pkg.docs;
    const ext = local ? '' : ' target="_blank" rel="noopener"';
    const arrow = local ? '' : ' <span class="arrow" aria-hidden="true">↗</span>';
    return `      <article class="card">
        <a class="card-media" href="${href}"${ext}><img src="/assets/${pkg.image}" alt="${escapeHtml(pkg.name)}" width="900" height="600" loading="lazy" decoding="async"></a>
        <div class="card-body">
          <span class="card-sub">${escapeHtml(pkg.tagline)}</span>
          <h3>${escapeHtml(pkg.name)}</h3>
          <p>${escapeHtml(pkg.description)}</p>
          <div class="card-actions">
            <a href="${href}"${ext} class="link link-primary">Read the docs${arrow}</a>
          </div>
        </div>
      </article>`;
  }).join('\n\n');

  const html = fill(template('hub'), {
    pageTitle: 'Documentation | PahutyakV',
    description: escapeHtml(site.hubDescription),
    canonical: `${site.siteUrl}/assets/`,
    siteUrl: site.siteUrl,
    count: site.packages.length,
    cards,
    year,
  });
  write(path.join(OUT, 'index.html'), html, '/assets/');
  sitemapUrls.unshift({ loc: `${site.siteUrl}/assets/`, lastmod: isoDate(path.join(SRC, 'site.json')) });
}

// ---------------------------------------------------------------- sitemap

function updateSitemap() {
  const file = path.join(ROOT, 'sitemap.xml');
  const existing = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
  const kept = [...existing.matchAll(/<url>[\s\S]*?<\/url>/g)]
    .map(m => m[0])
    .filter(block => !block.includes(`${site.siteUrl}/assets/`));
  const docs = sitemapUrls.map(u => `<url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n  </url>`);
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    [...kept, ...docs].map(b => '  ' + b.trim()).join('\n') + '\n</urlset>\n';
  fs.writeFileSync(file, xml);
}

// ---------------------------------------------------------------- link check

function checkLinks() {
  const byUrl = new Map(generated.map(g => [g.url, fs.readFileSync(g.file, 'utf8')]));
  const idsOf = html => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
  const problems = [];

  for (const { file, url } of generated) {
    const html = byUrl.get(url);
    const ids = idsOf(html);
    for (const [, attr, value] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|data:)/.test(value)) continue;
      const [target, hash] = value.split('#');
      if (!target) {
        if (hash && !ids.has(hash)) problems.push(`${url}: missing anchor #${hash}`);
        continue;
      }
      if (!target.startsWith('/')) { problems.push(`${url}: relative ${attr} "${value}" (use site-absolute paths)`); continue; }
      let diskPath = path.join(ROOT, decodeURI(target));
      if (target.endsWith('/')) diskPath = path.join(diskPath, 'index.html');
      if (!fs.existsSync(diskPath)) { problems.push(`${url}: ${attr} "${value}" does not exist`); continue; }
      if (hash && byUrl.has(target) && !idsOf(byUrl.get(target)).has(hash)) problems.push(`${url}: "${value}" - anchor not found`);
    }
    void file;
  }

  if (problems.length) {
    console.error(`\n${problems.length} broken link(s):\n  ` + problems.join('\n  '));
    process.exit(1);
  }
  console.log(`links ok (${generated.length} pages checked)`);
}

// ---------------------------------------------------------------- run

const slugs = fs.readdirSync(SRC, { withFileTypes: true })
  .filter(d => d.isDirectory() && fs.existsSync(path.join(SRC, d.name, 'docs.json')))
  .map(d => d.name);

slugs.forEach(buildPackage);
buildHub(slugs);
updateSitemap();
checkLinks();
