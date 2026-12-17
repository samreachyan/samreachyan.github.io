import { readdirSync, readFileSync, writeFileSync } from 'fs'
import path from 'path'
import rss from './rss.mjs'

// Next.js renders <meta> tags declared in the root layout after its own
// bootstrap <script> tags. A CSP delivered via <meta> only applies to content
// that follows it, so for the static export we move the already-rendered CSP
// (and referrer) meta to the start of <head>, right after <meta charset>.
// The single source of truth for the policy stays in app/layout.tsx (and
// next.config.js for server/dev headers); this step only reorders it.
const CSP_META_RE = /<meta[^>]*http-equiv=["']Content-Security-Policy["'][^>]*>/i
const REFERRER_META_RE = /<meta[^>]*name=["']referrer["'][^>]*>/i
const CHARSET_META_RE = /<meta[^>]*charset=["']utf-8["'][^>]*>/i

function htmlFiles(dir) {
  const files = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...htmlFiles(fullPath))
    else if (entry.isFile() && entry.name.endsWith('.html')) files.push(fullPath)
  }
  return files
}

function hoistSecurityMeta(html) {
  const headStart = html.indexOf('<head>')
  const headEnd = html.indexOf('</head>', headStart)
  if (headStart === -1 || headEnd === -1) return { html, csp: false }

  const head = html.slice(headStart + '<head>'.length, headEnd)
  const cspMatch = CSP_META_RE.exec(head)
  if (!cspMatch) return { html, csp: false }

  const referrerMatch = REFERRER_META_RE.exec(head)
  const metas = [cspMatch[0], ...(referrerMatch ? [referrerMatch[0]] : [])].join('')
  const remainingHead = head.replace(CSP_META_RE, '').replace(REFERRER_META_RE, '')
  const charsetMatch = CHARSET_META_RE.exec(remainingHead)
  const insertAt = charsetMatch ? charsetMatch.index + charsetMatch[0].length : 0
  const nextHead = remainingHead.slice(0, insertAt) + metas + remainingHead.slice(insertAt)

  return {
    html: html.slice(0, headStart + '<head>'.length) + nextHead + html.slice(headEnd),
    csp: true,
  }
}

function hoistSecurityMetaInExport() {
  const outputFolder = 'out'
  let processed = 0
  let missing = 0

  for (const file of htmlFiles(outputFolder)) {
    const original = readFileSync(file, 'utf8')
    const { html, csp } = hoistSecurityMeta(original)
    if (!csp) {
      missing += 1
      console.warn(`postbuild: no CSP meta found in ${file} (layout CSP missing?)`)
      continue
    }
    if (html !== original) writeFileSync(file, html)
    processed += 1
  }

  if (missing > 0) {
    throw new Error(`postbuild: ${missing} exported HTML file(s) are missing the CSP meta tag`)
  }
  console.log(`CSP meta hoisted in ${processed} exported HTML files...`)
}

async function postbuild() {
  await rss()
  // Only the static export (GitHub Pages / CI) ships HTML files with meta CSP;
  // non-export builds are served by Next.js, where next.config.js headers apply.
  if (process.env.EXPORT) {
    hoistSecurityMetaInExport()
  }
}

postbuild().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
