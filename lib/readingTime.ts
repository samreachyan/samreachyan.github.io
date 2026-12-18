/**
 * Estimate reading time in minutes for a Markdown/MDX document.
 * Code examples are included (without Markdown syntax) because this blog's
 * tutorials are code-heavy; the standard 200 words per minute rate is used.
 * Contentlayer bundles this through `contentlayer.config.ts`.
 */
export function readingTime(raw: string): number {
  const text = raw
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|-]/g, ' ')

  const words = text.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}
