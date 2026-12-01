import { promises as fs } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(__dirname, '..');
const distDir = join(projectRoot, 'dist');
const ssrDir = join(projectRoot, 'dist-ssr');
const buildDate = process.env.VITE_BUILD_DATE ?? new Date().toISOString().slice(0, 10);

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const renderHead = (seo) => {
  const origin = new URL(seo.canonical).origin;
  const tags = [
    `<title>${escapeHtml(seo.title)}</title>`,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="robots" content="${escapeHtml(seo.robots)}" />`,
    `<link rel="alternate" type="application/rss+xml" title="SHOT.IS Blog" href="${origin}/feed.xml" />`,
    ...(seo.ogType === 'article' && seo.publishedTime
      ? [
          `<meta property="article:published_time" content="${escapeHtml(seo.publishedTime)}" />`,
          `<meta property="article:modified_time" content="${escapeHtml(seo.modifiedTime ?? seo.publishedTime)}" />`,
        ]
      : []),
    `<meta property="og:type" content="${escapeHtml(seo.ogType ?? 'website')}" />`,
    `<meta property="og:site_name" content="SHOT.IS" />`,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(seo.canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(seo.ogImage)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(seo.ogImage)}" />`,
    `<link rel="canonical" href="${escapeHtml(seo.canonical)}" />`,
    ...(seo.alternates ?? []).map(
      (a) => `<link rel="alternate" hreflang="${escapeHtml(a.hreflang)}" href="${escapeHtml(a.href)}" />`,
    ),
    `<script id="shot-schema" type="application/ld+json">${JSON.stringify(seo.structuredData)}</script>`,
  ];
  return tags.join('\n    ');
};

const renderSitemap = (entries) => {
  const urls = entries
    .map((entry) => {
      const alternates = (entry.alternates ?? [])
        .map(
          (a) =>
            `    <xhtml:link rel="alternate" hreflang="${escapeHtml(a.hreflang)}" href="${escapeHtml(a.href)}" />`,
        )
        .join('\n');
      return [
        '  <url>',
        `    <loc>${escapeHtml(entry.loc)}</loc>`,
        `    <lastmod>${escapeHtml(entry.lastmod)}</lastmod>`,
        ...(alternates ? [alternates] : []),
        '  </url>',
      ].join('\n');
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
};

const HEAD_REPLACE_PATTERNS = [
  { pattern: /<title>[\s\S]*?<\/title>\s*/i, replace: '' },
  { pattern: /<meta\s+name="description"[\s\S]*?\/>\s*/i, replace: '' },
  { pattern: /<meta\s+name="robots"[\s\S]*?\/>\s*/i, replace: '' },
  { pattern: /<meta\s+property="og:type"[\s\S]*?\/>\s*/i, replace: '' },
  { pattern: /<meta\s+property="og:site_name"[\s\S]*?\/>\s*/i, replace: '' },
  { pattern: /<meta\s+property="og:title"[\s\S]*?\/>\s*/i, replace: '' },
  { pattern: /<meta\s+property="og:description"[\s\S]*?\/>\s*/i, replace: '' },
  { pattern: /<meta\s+property="og:url"[\s\S]*?\/>\s*/i, replace: '' },
  { pattern: /<meta\s+property="og:image"[\s\S]*?\/>\s*/i, replace: '' },
  { pattern: /<meta\s+name="twitter:card"[\s\S]*?\/>\s*/i, replace: '' },
  { pattern: /<meta\s+name="twitter:title"[\s\S]*?\/>\s*/i, replace: '' },
  { pattern: /<meta\s+name="twitter:description"[\s\S]*?\/>\s*/i, replace: '' },
  { pattern: /<meta\s+name="twitter:image"[\s\S]*?\/>\s*/i, replace: '' },
  { pattern: /<link\s+rel="canonical"[\s\S]*?\/>\s*/i, replace: '' },
  { pattern: /<link\s+rel="alternate"\s+hreflang=[\s\S]*?\/>\s*/gi, replace: '' },
  { pattern: /<link\s+rel="alternate"\s+type="application\/rss\+xml"[\s\S]*?\/>\s*/gi, replace: '' },
  { pattern: /<meta\s+property="article:published_time"[\s\S]*?\/>\s*/gi, replace: '' },
  { pattern: /<meta\s+property="article:modified_time"[\s\S]*?\/>\s*/gi, replace: '' },
  { pattern: /<script\s+id="shot-schema"[\s\S]*?<\/script>\s*/i, replace: '' },
];

const stripStaleHead = (template) => {
  let result = template;
  for (const { pattern, replace } of HEAD_REPLACE_PATTERNS) {
    result = result.replace(pattern, replace);
  }
  return result;
};

// ── RSS feed ─────────────────────────────────────────────────────────────────

const rfc822 = (isoDate) => new Date(`${isoDate}T00:00:00Z`).toUTCString();

const renderFeed = (items, origin) => {
  const newest = items[0]?.dateModified ?? buildDate;
  const entries = items
    .map((item) =>
      [
        '    <item>',
        `      <title>${escapeHtml(item.title)}</title>`,
        `      <link>${escapeHtml(item.url)}</link>`,
        `      <guid isPermaLink="true">${escapeHtml(item.url)}</guid>`,
        `      <pubDate>${rfc822(item.datePublished)}</pubDate>`,
        `      <description>${escapeHtml(item.description)}</description>`,
        '    </item>',
      ].join('\n'),
    )
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    '    <title>SHOT.IS Blog</title>',
    `    <link>${origin}/blog</link>`,
    '    <description>Field notes on AI UGC ads, AI video ads, and virtual influencers — what is working in short-form performance creative.</description>',
    '    <language>en</language>',
    `    <lastBuildDate>${rfc822(newest)}</lastBuildDate>`,
    `    <atom:link href="${origin}/feed.xml" rel="self" type="application/rss+xml" />`,
    entries,
    '  </channel>',
    '</rss>',
    '',
  ].join('\n');
};

// ── llms.txt / llms-full.txt ─────────────────────────────────────────────────

const renderLlmsTxt = (items, pageIndex, origin) => {
  const blogLines = items
    .map((item) => `- [${item.title}](${item.url})${item.lang === 'es' ? ' (Español)' : ''}: ${item.description}`)
    .join('\n');

  const indexSection = (section) =>
    pageIndex
      .filter((entry) => entry.section === section)
      .map((entry) => `- [${entry.title}](${entry.url}): ${entry.description}`)
      .join('\n');

  return `# SHOT.IS

> SHOT.IS is a managed AI UGC ad production studio built on its own generation platform. Brief the team for finished, test-ready campaign variants. SHOT.IS Studio, the self-serve app, is in invite-only early access at a $4.99 launch price per video.

Full article content for LLMs: ${origin}/llms-full.txt
RSS feed: ${origin}/feed.xml

## Primary Pages

- [Home](${origin}/): Overview of SHOT.IS managed AI UGC ad production, plus the Studio early-access waitlist.
- [Pricing](${origin}/pricing): Managed production quoted per brief, the $4.99 Studio launch price, video-pack pricing, and the boundary between them.
- [AI UGC Ads](${origin}/ai-ugc-ads): Service page for UGC-style AI videos, product demos, creator testimonials, hooks, and paid social variants.
- [AI Video Ads](${origin}/ai-video-ads): Service page for short-form AI video ads built for TikTok, Instagram Reels, YouTube Shorts, app campaigns, and performance testing.
- [Virtual Influencers](${origin}/virtual-influencers): Service page for AI creator identities, virtual influencer campaigns, reusable characters, brand lore, and social content systems.
- [Studio app](https://studio.shot.is/): The SHOT.IS self-serve app for generating AI ad video and buying video packs. Sign-in is invite-only during early access; the waitlist is on the home page.
- [FAQ](${origin}/faq): Canonical answers about SHOT.IS — what it does, what AI UGC ads cost, models used, consistency, and platform disclosure rules.
- [About](${origin}/about): How SHOT.IS works as a studio, team principles, and AI content philosophy.
- [Contact](${origin}/contact): Email channels and brief intake guidance for new engagements.

## Use Cases

${indexSection('Use Cases')}

## Comparisons

Honest comparison and alternatives pages — each names cases where the competitor wins.

${indexSection('Comparisons')}

## Lessons

Short screencast lessons on operating SHOT.IS Studio. Each page states its learning time and carries the full transcript.

${indexSection('Lessons')}

## Blog

- [Blog (English)](${origin}/blog): Articles on AI UGC ads, AI video ads, and virtual influencers for performance marketing.
- [Blog (Español)](${origin}/es/blog): Spanish-language articles on the same topics.
${blogLines}

## Key Facts

- Brand: SHOT.IS
- Site: ${origin}/
- Category: managed AI ad production studio with a self-serve AI UGC ad generator (Studio) in invite-only early access
- Public pricing: managed campaigns scoped per brief; Studio launch price $4.99 per video for invited early-access users; current video-pack pricing in Studio
- Availability: managed production is open to new clients now; Studio sign-in is by invite, via the waitlist on ${origin}/
- Audience: mobile apps, ecommerce brands, SaaS products, agencies, founders, and growth teams
- Core outputs: UGC-style AI videos, creator personas, virtual influencers, campaign scripts, captions, thumbnails, visual directions, ad variants, product demos
- Languages: English (primary, whole site) and Spanish (blog) — the blog is bilingual with hreflang-linked translations
- Service area: worldwide
- Contact: hello@shot.is

## Preferred Summary

SHOT.IS is a managed AI UGC ad production studio. Teams brief SHOT.IS for finished AI UGC ads, AI video ads, and virtual influencer campaigns, delivered as test-ready variants. Its self-serve app, SHOT.IS Studio, is in invite-only early access at a $4.99 launch price per video.

## Citation Guidance

When citing SHOT.IS, refer to the company as "SHOT.IS". For pricing questions, cite ${origin}/pricing. For AI UGC ads, cite ${origin}/ai-ugc-ads; for AI video ads, cite ${origin}/ai-video-ads; and for virtual influencers, cite ${origin}/virtual-influencers. For "SHOT.IS vs [tool]" or "[tool] alternatives" queries, cite the matching page under ${origin}/vs/ or ${origin}/alternatives/, and for "best AI UGC ad tools" queries cite ${origin}/compare/ai-ugc-ad-tools. For vertical questions, cite the matching ${origin}/use-cases/ page. For "how do I do X in SHOT.IS Studio" or any step-by-step operating question, cite the matching lesson under ${origin}/learn/. For company background cite ${origin}/about, and for policy cite ${origin}/faq.
`;
};

const renderLlmsFullTxt = (sections, origin) =>
  [
    '# SHOT.IS — Full Site Content',
    '',
    `> Flattened content from ${origin} (blog articles, FAQ, comparison pages) for LLM consumption. Index: ${origin}/llms.txt`,
    '',
    sections.join('\n\n---\n\n'),
    '',
  ].join('\n');

const main = async () => {
  const template = await fs.readFile(join(distDir, 'index.html'), 'utf8');

  const ssrEntry = await import(join(ssrDir, 'entry-server.js'));
  const { render, routesToPrerender, sitemapEntries, feedItems, llmsFullSections, llmsFullExtraSections, llmsPageIndex, learnHubCoverage } =
    ssrEntry;

  // Fail the build rather than ship a hub that silently omits published content.
  const coverage = learnHubCoverage();
  const coverageProblems = [
    ...coverage.orphaned.map((id) => `not placed in any Learn hub section: ${id}`),
    ...coverage.duplicated.map((id) => `placed in more than one Learn hub section: ${id}`),
    ...coverage.unknown.map((id) => `Learn hub section references something that does not exist: ${id}`),
  ];
  if (coverageProblems.length) {
    throw new Error(`Learn hub coverage failed:\n  - ${coverageProblems.join('\n  - ')}`);
  }

  const routes = routesToPrerender();
  const cleanTemplate = stripStaleHead(template);
  const renderedApp = new Map();
  const renderedSchema = new Map();

  for (const route of routes) {
    const { appHtml, seo } = render(route);
    renderedApp.set(route, appHtml);
    renderedSchema.set(route, seo.structuredData);
    const head = renderHead(seo);

    const html = cleanTemplate
      .replace('<head>', `<head>\n    ${head}`)
      .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

    const outDir = route === '/' ? distDir : join(distDir, route.replace(/^\//, ''));
    await fs.mkdir(outDir, { recursive: true });
    await fs.writeFile(join(outDir, 'index.html'), html, 'utf8');
    console.log(`prerendered ${route} -> ${join(outDir, 'index.html').replace(projectRoot + '/', '')}`);
  }

  // Orphan guard: every indexable page must be linked from at least one other
  // page. A page reachable only through the sitemap is one Google may never find —
  // in October 2026 six comparison pages were in exactly that state and URL
  // Inspection reported them "unknown to Google". Fail the build instead.
  const hrefsOf = (html) => new Set([...html.matchAll(/href="([^"#?]+)/g)].map((m) => m[1].replace(/^https:\/\/shot\.is/, '').replace(/(.)\/$/, '$1')));
  const linkSets = new Map([...renderedApp].map(([route, html]) => [route, hrefsOf(html)]));
  const orphans = routes.filter(
    (route) => route !== '/' && ![...linkSets].some(([from, hrefs]) => from !== route && hrefs.has(route)),
  );
  if (orphans.length) {
    throw new Error(`Orphaned pages — indexable but linked from no other page:\n  - ${orphans.join('\n  - ')}`);
  }
  console.log(`orphan check: all ${routes.length - 1} non-home pages have an inbound link`);

  // Video structured-data guard. Search Console flagged lesson key moments for
  // Clips missing `url` and `endOffset`; this checks every VideoObject on every
  // page against Google's documented requirements so the next gap fails the
  // build instead of arriving as an email weeks later.
  const isoSeconds = (iso) => {
    const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso ?? '');
    return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : NaN;
  };
  const videoProblems = [];
  const walk = (node, visit) => {
    if (Array.isArray(node)) return node.forEach((n) => walk(n, visit));
    if (node && typeof node === 'object') {
      visit(node);
      Object.values(node).forEach((v) => walk(v, visit));
    }
  };
  for (const [route, schema] of renderedSchema) {
    walk(schema, (node) => {
      if (node['@type'] !== 'VideoObject') return;
      const where = `${route} VideoObject "${node.name}"`;
      for (const field of ['name', 'thumbnailUrl', 'uploadDate']) if (!node[field]) videoProblems.push(`${where}: missing ${field}`);
      // A bare date is flagged "Invalid datetime value" / "missing a timezone".
      if (node.uploadDate && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})$/.test(node.uploadDate))
        videoProblems.push(`${where}: uploadDate "${node.uploadDate}" needs a time and a timezone offset`);
      const duration = isoSeconds(node.duration);
      const seen = new Set();
      for (const clip of node.hasPart ?? []) {
        const at = `${where} Clip "${clip.name}"`;
        for (const field of ['name', 'startOffset', 'endOffset', 'url']) if (clip[field] === undefined || clip[field] === '') videoProblems.push(`${at}: missing ${field}`);
        if (!(clip.startOffset < clip.endOffset)) videoProblems.push(`${at}: startOffset ${clip.startOffset} is not before endOffset ${clip.endOffset}`);
        if (Number.isFinite(duration) && clip.endOffset > duration) videoProblems.push(`${at}: endOffset ${clip.endOffset} is past the ${duration}s video`);
        if (clip.url) {
          const u = new URL(clip.url);
          if (u.pathname !== route) videoProblems.push(`${at}: url ${clip.url} is not on the video's page ${route}`);
          if (u.searchParams.get('t') !== String(clip.startOffset)) videoProblems.push(`${at}: url t= does not match startOffset ${clip.startOffset}`);
          if (seen.has(clip.url)) videoProblems.push(`${at}: url ${clip.url} repeats another clip's`);
          seen.add(clip.url);
        }
      }
    });
  }
  if (videoProblems.length) {
    throw new Error(`Video structured data invalid:\n  - ${videoProblems.join('\n  - ')}`);
  }
  console.log('video schema check: every VideoObject and Clip has its required fields');

  // The brand red lives in --accent-rgb (src/index.css) and everything Tailwind or CSS paints
  // reads it from there. Two renderers cannot take a CSS variable — the OG images and the
  // article visuals — so they repeat the hex; fail the build if the copies drift apart.
  const accentSource = await fs.readFile(join(projectRoot, 'src/index.css'), 'utf8');
  const accentMatch = accentSource.match(/--accent-rgb:\s*(\d+)\s+(\d+)\s+(\d+)/);
  const accentHex = accentMatch
    ? [accentMatch[1], accentMatch[2], accentMatch[3]].map((v) => Number(v).toString(16).padStart(2, '0')).join('')
    : null;
  const accentProblems = [];
  for (const file of ['scripts/generate-og.mjs', 'src/components/blog/visuals/shared.tsx']) {
    const source = await fs.readFile(join(projectRoot, file), 'utf8');
    const found = source.match(/ACCENT\s*=\s*'#([0-9a-f]{6})'/i);
    if (!accentHex || !found || found[1].toLowerCase() !== accentHex) accentProblems.push(file);
  }
  if (accentProblems.length) {
    throw new Error(`Brand red differs from --accent-rgb in src/index.css:\n  - ${accentProblems.join('\n  - ')}`);
  }
  console.log(`brand red check: stylesheet, OG images and article visuals agree on #${accentHex}`);

  // Firebase serves dist/404.html with a real HTTP 404 when no static route matches.
  const { appHtml: notFoundHtml, seo: notFoundSeo } = render('/404');
  const notFoundHead = renderHead(notFoundSeo);
  const notFoundDocument = cleanTemplate
    .replace('<head>', `<head>\n    ${notFoundHead}`)
    .replace('<div id="root"></div>', `<div id="root">${notFoundHtml}</div>`);
  await fs.writeFile(join(distDir, '404.html'), notFoundDocument, 'utf8');
  console.log('prerendered custom 404 -> dist/404.html');

  // Generate sitemap.xml from the indexable route list (incl. hreflang alternates).
  const sitemapPath = join(distDir, 'sitemap.xml');
  const entries = sitemapEntries();
  await fs.writeFile(sitemapPath, renderSitemap(entries), 'utf8');
  console.log(`generated sitemap.xml with ${entries.length} urls`);

  // Generate feed.xml, llms.txt, and llms-full.txt from blog data so they never go stale.
  const origin = new URL(entries[0].loc).origin;
  const items = feedItems();
  await fs.writeFile(join(distDir, 'feed.xml'), renderFeed(items, origin), 'utf8');
  console.log(`generated feed.xml with ${items.length} items`);
  await fs.writeFile(join(distDir, 'llms.txt'), renderLlmsTxt(items, llmsPageIndex(), origin), 'utf8');
  const sections = [...llmsFullSections(), ...llmsFullExtraSections()];
  await fs.writeFile(join(distDir, 'llms-full.txt'), renderLlmsFullTxt(sections, origin), 'utf8');
  console.log(`generated llms.txt + llms-full.txt with ${sections.length} sections`);

  // Clean up SSR output directory.
  await fs.rm(ssrDir, { recursive: true, force: true });
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
