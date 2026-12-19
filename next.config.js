const { withContentlayer } = require('next-contentlayer2')

const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
})

const isDev = process.env.NODE_ENV !== 'production'

// Keep this policy in sync with the <meta http-equiv="Content-Security-Policy">
// in app/layout.tsx (production builds) and with docs/security-review.md.
//
// Notes:
// - 'unsafe-inline' is required for scripts by Next.js (inline hydration/flight
//   data and the next-themes boot script) and for styles by Mermaid (it injects
//   <style> into the rendered SVG). Production chunks do not use eval, so
//   'unsafe-eval' is only added for `next dev`.
// - `script-src-attr 'none'` blocks inline event handler attributes while still
//   allowing the inline <script> elements above.
// - Remote images are intentionally not allowed (all site images live under
//   /static). If remote images are added later, allow-list their host in
//   `images.remotePatterns` below AND in `img-src` here and in app/layout.tsx.
// - `frame-ancestors` only works in a response header, so it is added in
//   `headers()` (server mode) and omitted from the meta CSP.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''}`,
  "script-src-attr 'none'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src 'self'${isDev ? ' ws: wss:' : ''}`,
  "media-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  // giscus.app is the only third-party frame on the site (article comments);
  // its widget code is bundled locally (@giscus/react), it only opens an
  // iframe to this origin, so no other directive needs relaxing.
  'frame-src https://giscus.app',
].join('; ')

// Response headers only take effect when Next.js serves the site itself
// (`next dev` / `next start`). `output: 'export'` writes static files, for which
// Next.js cannot apply headers (GitHub Pages ignores them); the static export
// gets its CSP and Referrer-Policy from <meta> tags in app/layout.tsx instead.
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: `${contentSecurityPolicy}; frame-ancestors 'none'`,
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'off',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  },
]

const output = process.env.EXPORT ? 'export' : undefined
const basePath = process.env.BASE_PATH || undefined
const unoptimized = process.env.UNOPTIMIZED ? true : undefined

/**
 * @type {import('next').NextConfig}
 **/
module.exports = () => {
  const plugins = [withContentlayer, withBundleAnalyzer]
  return plugins.reduce((acc, next) => next(acc), {
    output,
    basePath,
    reactStrictMode: true,
    trailingSlash: false,
    poweredByHeader: false,
    pageExtensions: ['ts', 'tsx', 'js', 'jsx', 'md', 'mdx'],
    eslint: {
      dirs: ['app', 'components', 'layouts', 'lib', 'scripts'],
    },
    images: {
      // All images are local under /static and exported unoptimized; no remote
      // image hosts are needed. Add remotePatterns here (and to the CSP img-src)
      // only if remote images are introduced.
      unoptimized,
    },
    // Next.js warns that headers are ignored when exporting; only register them
    // for server/dev builds where they are actually enforced.
    ...(output === 'export'
      ? {}
      : {
          async headers() {
            return [
              {
                source: '/(.*)',
                headers: securityHeaders,
              },
            ]
          },
        }),
  })
}
