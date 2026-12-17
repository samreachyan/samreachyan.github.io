import { existsSync, readdirSync, readFileSync } from 'fs'
import path from 'path'

// Verifies the static export that CI/pages will deploy. Run after `npm run build`
// with EXPORT=1 (or `npm run build:pages`). Exits non-zero on any failed check.
const OUT = 'out'
const errors = []
const checks = []
const fail = (message) => errors.push(message)
const pass = (message) => checks.push(message)

if (!existsSync(OUT)) {
  console.error(`Export verification failed: ${OUT}/ not found. Run the export build first.`)
  process.exit(1)
}

function walk(dir, predicate) {
  const files = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...walk(fullPath, predicate))
    else if (entry.isFile() && predicate(entry.name)) files.push(fullPath)
  }
  return files
}

// 1. Required files and removed routes
for (const file of [
  'index.html',
  '404.html',
  'feed.xml',
  'search.json',
  'sitemap.xml',
  'robots.txt',
]) {
  if (!existsSync(path.join(OUT, file))) fail(`missing ${OUT}/${file}`)
}
if (existsSync(path.join(OUT, 'api'))) fail(`${OUT}/api should not exist in a static export`)
pass('required export files exist; no API route')

// 2. HTML security invariants (CSP must be in <head> before any script)
const htmlFiles = walk(OUT, (name) => name.endsWith('.html'))
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8')
  const rel = path.relative(OUT, file)

  const headStart = html.indexOf('<head>')
  const headEnd = html.indexOf('</head>', headStart)
  const head = headStart === -1 || headEnd === -1 ? '' : html.slice(headStart, headEnd)
  const cspPos = head.indexOf('http-equiv="Content-Security-Policy"')
  const scriptPos = head.indexOf('<script')
  if (cspPos === -1) fail(`${rel}: missing CSP meta tag`)
  else if (scriptPos !== -1 && cspPos > scriptPos) {
    fail(`${rel}: CSP meta tag appears after the first <script> (must be hoisted)`)
  }

  if (head.indexOf('name="referrer"') === -1) fail(`${rel}: missing referrer meta tag`)
  if (/analytics\.umami\.is/i.test(html)) fail(`${rel}: dead analytics domain found`)
  if (/<script\b[^>]*\bsrc=["'](?:https?:)?\/\//i.test(html)) {
    fail(`${rel}: remote or protocol-relative script tag found`)
  }
}
pass(`${htmlFiles.length} HTML files: CSP before scripts, no dead analytics/remote scripts`)

// 3. Internal links resolve to exported files; external links are hardened
const routeFiles = new Set(
  walk(OUT, (name) => name.endsWith('.html')).map((file) => {
    const rel = path.relative(OUT, file).replace(/\\/g, '/')
    return rel === 'index.html' ? '' : rel.replace(/\.html$/, '')
  })
)
const assetExists = (urlPath) => {
  const clean = urlPath.replace(/^\//, '')
  if (existsSync(path.join(OUT, clean))) return true
  if (existsSync(path.join(OUT, `${clean}.html`))) return true
  return existsSync(path.join(OUT, clean, 'index.html'))
}
const brokenLinks = new Set()
const unsafeLinks = new Set()
for (const file of htmlFiles) {
  const html = readFileSync(file, 'utf8')
  for (const match of html.matchAll(/<a\b[^>]*>/gi)) {
    const tag = match[0]
    const hrefMatch = /\bhref=["']([^"']+)["']/i.exec(tag)
    if (!hrefMatch) continue
    const href = hrefMatch[1].replace(/&amp;/g, '&')
    if (/^(https?:|mailto:|tel:|#)/i.test(href)) {
      if (/^https?:/i.test(href) && /target=["']_blank["']/i.test(tag)) {
        if (!/rel=["'][^"']*noopener/i.test(tag)) unsafeLinks.add(href)
      }
      continue
    }
    if (/^javascript:|^data:|^vbscript:/i.test(href) || href.startsWith('//')) {
      unsafeLinks.add(`${path.relative(OUT, file)} -> ${href}`)
      continue
    }
    if (!href.startsWith('/')) continue
    const pathname = href.split('#')[0].split('?')[0]
    if (pathname === '/' || routeFiles.has(pathname.replace(/^\//, ''))) continue
    if (assetExists(pathname)) continue
    brokenLinks.add(`${path.relative(OUT, file)} -> ${href}`)
  }
}
if (brokenLinks.size > 0) fail(`broken internal links: ${[...brokenLinks].slice(0, 10).join(', ')}`)
if (unsafeLinks.size > 0) fail(`unsafe/external links: ${[...unsafeLinks].slice(0, 10).join(', ')}`)
pass('internal links resolve; external links have rel=noopener and safe protocols')

// 4. Search index: valid JSON, published content only
const searchFile = path.join(OUT, 'search.json')
if (existsSync(searchFile)) {
  try {
    const search = JSON.parse(readFileSync(searchFile, 'utf8'))
    if (!Array.isArray(search) || search.length === 0) fail('search.json is empty or not an array')
    else {
      if (search.some((post) => post.draft === true)) fail('search.json contains a draft post')
      if (search.some((post) => !post.path || !post.title))
        fail('search.json has entries without path/title')
    }
    pass(`search.json valid (${Array.isArray(search) ? search.length : 0} posts, no drafts)`)
  } catch (error) {
    fail(`search.json is not valid JSON: ${error.message}`)
  }
}

// 5. Feeds and sitemap are present and non-empty
const feedFile = path.join(OUT, 'feed.xml')
if (existsSync(feedFile)) {
  const feed = readFileSync(feedFile, 'utf8')
  if (!feed.includes('<rss version="2.0"') || !feed.includes('<item>')) {
    fail('feed.xml is not a populated RSS feed')
  }
}
const sitemapFile = path.join(OUT, 'sitemap.xml')
if (existsSync(sitemapFile)) {
  const sitemap = readFileSync(sitemapFile, 'utf8')
  if (!sitemap.includes('<urlset') || !sitemap.includes('<url>')) {
    fail('sitemap.xml is empty or malformed')
  }
}
if (existsSync(feedFile) && existsSync(sitemapFile)) pass('RSS feed and sitemap are populated')

if (errors.length > 0) {
  console.error(`Export verification failed (${errors.length} issue(s)):`)
  for (const error of errors) console.error(`  - ${error}`)
  process.exit(1)
}
for (const check of checks) console.log(`ok - ${check}`)
console.log('Static export verification passed.')
