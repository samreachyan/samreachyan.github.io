'use client'

import { useEffect, useId, useRef, useState } from 'react'

const SVG_NS = 'http://www.w3.org/2000/svg'

// Elements that can execute script, load external content, submit data, or
// animate other attributes (SMIL can rewrite href/event attributes).
const FORBIDDEN_ELEMENTS = new Set([
  'script',
  'iframe',
  'frame',
  'frameset',
  'object',
  'embed',
  'applet',
  'portal',
  'link',
  'meta',
  'base',
  'form',
  'input',
  'button',
  'textarea',
  'select',
  'option',
  'optgroup',
  'fieldset',
  'legend',
  'label',
  'audio',
  'video',
  'source',
  'track',
  'img',
  'picture',
  'canvas',
  'template',
  'dialog',
  'marquee',
  'animate',
  'animatemotion',
  'animatetransform',
  'set',
  'discard',
])

const URL_ATTRIBUTES = new Set([
  'href',
  'xlink:href',
  'src',
  'srcset',
  'action',
  'formaction',
  'poster',
  'data',
  'background',
  'cite',
  'longdesc',
  'usemap',
  'ping',
])

const UNSAFE_CSS =
  /(expression\s*\(|javascript\s*:|vbscript\s*:|@import|behavior\s*:|-moz-binding\s*:|url\(\s*['"]?\s*(?:https?:|\/\/|data:text\/html))/i

// Mermaid lets a diagram override the global configuration through a
// `%%{init: ...}%%` directive or a YAML frontmatter `config:` block. That can
// alter the sanitizer (`dompurifyConfig`) or inject CSS via `themeCSS`; older
// Mermaid releases also allowed downgrading `securityLevel` to `loose` (which
// skips Mermaid's DOMPurify pass). Mermaid 11.17.2 drops `securityLevel` from
// per-diagram config, but any config Mermaid still retains is rejected here as
// defense in depth. Diagrams authored in this repo do not use per-diagram config.
const CONFIG_IN_CHART = /%%\{|^\s*---/

export type MermaidApi = {
  initialize: (config: Record<string, unknown>) => void
  parse?: (text: string, options?: { suppressErrors?: boolean }) => Promise<unknown>
  render: (id: string, text: string) => Promise<{ svg: string }>
}

/**
 * True when a parsed Mermaid chart carries any retained per-diagram
 * configuration (frontmatter `config:` or `%%{init}%%`). Any config is treated
 * as unsafe because it can weaken the sanitizer or inject CSS. (Mermaid
 * 11.17.2 strips `securityLevel` from diagram config before this point, so a
 * `securityLevel: 'loose'` override renders strict rather than being rejected;
 * configs it retains, such as `themeCSS`, are rejected.)
 */
export function hasUnsafeMermaidConfig(parsed: unknown): boolean {
  if (!parsed || typeof parsed !== 'object') return false
  const config = (parsed as { config?: unknown }).config
  if (!config || typeof config !== 'object') return false
  return Object.keys(config as Record<string, unknown>).length > 0
}

/**
 * Allow-list for URL-bearing SVG attributes. Permits fragments, paths,
 * http(s), mailto and tel; raster data URIs for images; rejects protocol
 * relative URLs, control characters, backslash tricks, javascript:, data:
 * text/html, blob:, file:, etc.
 */
export function isSafeUrlAttribute(value: string | null): boolean {
  if (value == null) return true
  const url = value.trim()
  if (!url) return true
  // eslint-disable-next-line no-control-regex -- C0 controls + DEL and backslashes are rejected
  if (/[\u0000-\u001f\u007f\\]/.test(url)) return false
  if (url.startsWith('//')) return false

  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(url)
  if (!scheme) return true // fragment or relative path

  const name = scheme[1].toLowerCase()
  if (name === 'http' || name === 'https') return /^https?:\/\/[^\s/?#]+/i.test(url)
  if (name === 'mailto' || name === 'tel') return url.length > name.length + 1
  if (name === 'data') {
    // Inline raster images only; SVG/HTML data URIs can carry executable markup.
    return /^data:image\/(?:png|jpe?g|gif|webp|avif);/i.test(url)
  }
  return false
}

/**
 * Defense-in-depth sanitizer applied to the SVG string returned by Mermaid
 * (securityLevel: 'strict' already runs DOMPurify internally). Mermaid emits
 * HTML labels inside <foreignObject> (for example `<p>Line 1<br>Line 2</p>`),
 * which is valid SVG-in-HTML but NOT well-formed XML, so we parse with the
 * HTML parser the browser itself uses. Dangerous elements/attributes/URLs are
 * then removed, and the resulting element is imported into the live document
 * instead of being assigned through innerHTML.
 */
export function sanitizeMermaidSvg(svg: string): SVGSVGElement {
  if (typeof DOMParser === 'undefined') {
    throw new Error('DOMParser is not available in this environment.')
  }

  const parsed = new DOMParser().parseFromString(svg, 'text/html')
  const root = parsed.querySelector('svg')
  if (!root || root.localName !== 'svg' || root.namespaceURI !== SVG_NS) {
    throw new Error('Mermaid returned unexpected markup.')
  }

  const elements: Element[] = [root, ...Array.from(root.querySelectorAll('*'))]
  for (const element of elements) {
    const tag = element.localName.toLowerCase()
    if (FORBIDDEN_ELEMENTS.has(tag)) {
      element.remove()
      continue
    }

    for (const attribute of Array.from(element.attributes)) {
      const name = attribute.name.toLowerCase()
      if (name.startsWith('on') || name === 'srcdoc') {
        element.removeAttribute(attribute.name)
        continue
      }
      if (URL_ATTRIBUTES.has(name) || name.endsWith(':href')) {
        if (!isSafeUrlAttribute(attribute.value)) {
          element.removeAttribute(attribute.name)
        }
        continue
      }
      if (name === 'style' && UNSAFE_CSS.test(attribute.value)) {
        element.removeAttribute(attribute.name)
      }
    }

    if (tag === 'style' && UNSAFE_CSS.test(element.textContent ?? '')) {
      element.remove()
      continue
    }

    if (tag === 'a' && element.getAttribute('target') === '_blank') {
      const rel = new Set((element.getAttribute('rel') ?? '').split(/\s+/).filter(Boolean))
      rel.add('noopener')
      rel.add('noreferrer')
      element.setAttribute('rel', [...rel].join(' '))
    }
  }

  return root as unknown as SVGSVGElement
}

type MermaidProps = {
  chart: string
}

type PanZoomInstance = {
  dispose: () => void
  zoomTo: (clientX: number, clientY: number, scaleMultiplier: number) => void
  zoomAbs: (clientX: number, clientY: number, zoomLevel: number) => void
  moveTo: (x: number, y: number) => void
  getTransform: () => { x: number; y: number; scale: number }
}

const RENDER_ERROR_MESSAGE = 'Unable to render this diagram. Check the Mermaid syntax.'

export default function Mermaid({ chart }: MermaidProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const panzoomRef = useRef<PanZoomInstance | null>(null)
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, '') || 'diagram'
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    const render = async () => {
      if (!containerRef.current) return

      panzoomRef.current?.dispose?.()
      panzoomRef.current = null

      try {
        setError(null)
        containerRef.current.replaceChildren()

        const mermaidModule = await import('mermaid')
        const mermaid =
          (mermaidModule as unknown as { default?: MermaidApi }).default ??
          (mermaidModule as unknown as MermaidApi)

        if (!mermaid || typeof mermaid.render !== 'function') {
          throw new Error('Mermaid library failed to load correctly.')
        }

        // 'strict' keeps Mermaid's built-in DOMPurify pass and encoding of
        // labels / disables click handlers. 'suppressErrorRendering' prevents
        // Mermaid from injecting a temporary error diagram into <body>.
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          suppressErrorRendering: true,
          theme: 'default',
        })

        if (CONFIG_IN_CHART.test(chart) && typeof mermaid.parse === 'function') {
          let parsedChart: unknown = false
          try {
            parsedChart = await mermaid.parse(chart, { suppressErrors: true })
          } catch {
            parsedChart = false
          }
          if (hasUnsafeMermaidConfig(parsedChart)) {
            throw new Error('Per-diagram Mermaid configuration is not allowed.')
          }
        }

        const { svg } = await mermaid.render(`mermaid-${id}`, chart)
        if (!isMounted || !containerRef.current) return

        const sanitizedSvg = sanitizeMermaidSvg(svg)
        const svgElement = document.importNode(sanitizedSvg, true) as unknown as SVGSVGElement
        svgElement.style.maxWidth = '100%'
        svgElement.style.height = 'auto'
        containerRef.current.replaceChildren(svgElement)

        try {
          const panzoomModule = await import('panzoom')
          const panzoomFactory =
            (
              panzoomModule as unknown as {
                default?: (el: SVGElement, opts: object) => PanZoomInstance
              }
            ).default ??
            (panzoomModule as unknown as (el: SVGElement, opts: object) => PanZoomInstance)

          panzoomRef.current = panzoomFactory(svgElement, {
            maxZoom: 8,
            minZoom: 0.4,
            smoothScroll: false,
            bounds: true,
            boundsPadding: 0.2,
            zoomDoubleClickSpeed: 1,
          })
        } catch {
          panzoomRef.current = null
        }
      } catch (err) {
        if (!isMounted) return
        // Keep the real error in the console for authors; show a short, static
        // message in the page instead of rendering parser output into the DOM.
        console.error('[Mermaid] Failed to render diagram', err)
        setError(RENDER_ERROR_MESSAGE)
      }
    }

    render()

    return () => {
      isMounted = false
      panzoomRef.current?.dispose?.()
      panzoomRef.current = null
    }
  }, [chart, id])

  return (
    <div className="my-6 rounded-lg border border-gray-200 bg-white p-3 dark:border-gray-700 dark:bg-gray-900">
      <div className="mb-2 flex items-center gap-2 text-sm">
        <button
          type="button"
          className="rounded border border-gray-300 px-2 py-1 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800"
          onClick={() => {
            const svg = containerRef.current?.querySelector('svg')
            if (svg && panzoomRef.current) {
              const rect = svg.getBoundingClientRect()
              const cx = rect.left + rect.width / 2
              const cy = rect.top + rect.height / 2
              panzoomRef.current.zoomTo(cx, cy, 1.25)
            }
          }}
        >
          +
        </button>
        <button
          type="button"
          className="rounded border border-gray-300 px-2 py-1 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800"
          onClick={() => {
            const svg = containerRef.current?.querySelector('svg')
            if (svg && panzoomRef.current) {
              const rect = svg.getBoundingClientRect()
              const cx = rect.left + rect.width / 2
              const cy = rect.top + rect.height / 2
              panzoomRef.current.zoomTo(cx, cy, 0.8)
            }
          }}
        >
          -
        </button>
        <button
          type="button"
          className="rounded border border-gray-300 px-2 py-1 hover:bg-gray-100 dark:border-gray-600 dark:hover:bg-gray-800"
          onClick={() => {
            if (panzoomRef.current) {
              panzoomRef.current.moveTo(0, 0)
              panzoomRef.current.zoomAbs(0, 0, 1)
            }
          }}
        >
          Reset
        </button>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          Drag to move • Scroll to zoom
        </span>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-red-500">
          {error}
        </p>
      ) : (
        <div className="mermaid-panzoom-wrapper overflow-hidden rounded border border-gray-100 p-2 dark:border-gray-800">
          <div ref={containerRef} className="cursor-grab active:cursor-grabbing" />
        </div>
      )}
    </div>
  )
}
