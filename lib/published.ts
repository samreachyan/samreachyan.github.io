/**
 * Draft posts are previewable while running `next dev`, but are never
 * published in production builds (pages, static params, tag counts, search
 * index, RSS, sitemap).
 *
 * Kept dependency-free so it can be imported from both the Next.js app and
 * `contentlayer.config.ts` (bundled separately by contentlayer).
 */
const isProduction = process.env.NODE_ENV === 'production'

export function isPublishedPost(post: { draft?: boolean | null }): boolean {
  return !isProduction || post.draft !== true
}
