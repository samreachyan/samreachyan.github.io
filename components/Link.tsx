/* eslint-disable jsx-a11y/anchor-has-content */
import Link from 'next/link'
import type { LinkProps } from 'next/link'
import type { AnchorHTMLAttributes } from 'react'

type CustomLinkProps = LinkProps & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>

export type HrefKind =
  'internal' | 'relative' | 'anchor' | 'external' | 'mailto' | 'tel' | 'blocked'

// eslint-disable-next-line no-control-regex -- C0 controls + DEL are never valid in an href
const CONTROL_CHARS = /[\u0000-\u001f\u007f]/
const SCHEME = /^([a-z][a-z0-9+.-]*):/i
const EXTERNAL_TARGET_REL = 'noopener noreferrer'

/**
 * Classify an href before it reaches an anchor. Only explicit, well-formed
 * schemes and same-origin paths are allowed; everything else (javascript:,
 * data:, vbscript:, protocol-relative //host, backslash tricks, control
 * characters) is rejected.
 *
 * Non-string hrefs (Next's UrlObject) are rejected too: in this codebase they
 * are never generated from content, and treating them as opaque would bypass
 * the allow-list.
 */
export function classifyHref(href: unknown): HrefKind {
  if (typeof href !== 'string') return 'blocked'

  const value = href.trim()
  if (!value || CONTROL_CHARS.test(value)) return 'blocked'

  // URL parsers normalize '\' to '/' for special schemes, so '/\evil.com',
  // '\evil.com' or 'https://example.com\@evil.com' can change the authority.
  // No legitimate link in this site needs a backslash.
  if (value.includes('\\')) return 'blocked'

  if (value.startsWith('#')) return 'anchor'

  const scheme = SCHEME.exec(value)
  if (scheme) {
    const name = scheme[1].toLowerCase()
    if (name === 'http' || name === 'https') {
      // Require an explicit authority ("https://host"); reject "https:host"
      // parser quirks and anything that is not a well-formed http(s) URL.
      return /^https?:\/\/[^\s/?#]+/i.test(value) ? 'external' : 'blocked'
    }
    if (name === 'mailto') return /^mailto:[^\s]+/i.test(value) ? 'mailto' : 'blocked'
    if (name === 'tel') return /^tel:[^\s]+/i.test(value) ? 'tel' : 'blocked'
    return 'blocked'
  }

  // Protocol-relative URLs look internal but point at another origin.
  if (value.startsWith('//')) return 'blocked'
  if (value.startsWith('/')) return 'internal'
  return 'relative'
}

function mergeRel(rel: string | undefined, required: string): string {
  const tokens = new Set([...(rel ?? '').split(/\s+/).filter(Boolean), ...required.split(' ')])
  return [...tokens].join(' ')
}

const CustomLink = ({ href, className, target, rel, ...rest }: CustomLinkProps) => {
  const kind = classifyHref(href)
  const classes = ['break-words', className].filter(Boolean).join(' ')

  if (kind === 'internal' || kind === 'relative') {
    const linkTarget = target ?? undefined
    const linkRel = linkTarget === '_blank' ? mergeRel(rel, EXTERNAL_TARGET_REL) : rel
    return (
      <Link className={classes} href={href as string} target={linkTarget} rel={linkRel} {...rest} />
    )
  }

  if (kind === 'external') {
    const linkTarget = target ?? '_blank'
    const linkRel = linkTarget === '_blank' ? mergeRel(rel, EXTERNAL_TARGET_REL) : rel
    return (
      <a className={classes} href={href as string} target={linkTarget} rel={linkRel} {...rest} />
    )
  }

  if (kind === 'anchor' || kind === 'mailto' || kind === 'tel') {
    return <a className={classes} href={href as string} target={target} rel={rel} {...rest} />
  }

  // Never emit an anchor with an executable or unknown URL. The link text is
  // still rendered so content remains readable, but it is not clickable.
  if (process.env.NODE_ENV === 'development') {
    console.warn(`[Link] Blocked unsupported or unsafe href: ${String(href)}`)
  }
  return <a className={classes} aria-disabled="true" {...rest} />
}

export default CustomLink
