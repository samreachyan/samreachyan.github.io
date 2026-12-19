'use client'

import { useEffect, useRef, useState } from 'react'

type TocItem = { value: string; url: string; depth: number }
interface NestedTocItem extends TocItem {
  children?: NestedTocItem[]
}

interface Props {
  toc: TocItem[]
  ulClassName?: string
  liClassName?: string
}

const toHeadingId = (url: string) => decodeURIComponent(url.replace(/^#/, ''))

// Mirrors pliny's TOCInline nesting so swapping it in here doesn't change markup.
function createNestedList(items: TocItem[]): NestedTocItem[] {
  const nestedList: NestedTocItem[] = []
  const stack: NestedTocItem[] = []
  items.forEach((item) => {
    const newItem: NestedTocItem = { ...item }
    while (stack.length > 0 && stack[stack.length - 1].depth >= newItem.depth) {
      stack.pop()
    }
    const parent = stack.length > 0 ? stack[stack.length - 1] : null
    if (parent) {
      parent.children = parent.children || []
      parent.children.push(newItem)
    } else {
      nestedList.push(newItem)
    }
    stack.push(newItem)
  })
  return nestedList
}

/**
 * Same rendered structure as pliny's TOCInline, plus scroll-spy highlighting of
 * the section currently in view. Safe to mount more than once on a page (e.g.
 * once for the mobile accordion, once for the desktop sidebar) — each copy
 * tracks its own IntersectionObserver independently.
 */
export default function TableOfContents({ toc, ulClassName = '', liClassName = '' }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const orderedIds = useRef<string[]>([])

  useEffect(() => {
    const ids = toc.map((item) => toHeadingId(item.url))
    orderedIds.current = ids
    const headingEls = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null)

    if (headingEls.length === 0) return

    const visible = new Set<string>()
    // A heading counts as "current" once it has scrolled into the top 30% of
    // the viewport (below the sticky header) and stays current until the next
    // one does too.
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        })
        const current = orderedIds.current.find((id) => visible.has(id))
        if (current) setActiveId(current)
      },
      { rootMargin: '-96px 0px -70% 0px', threshold: 0 }
    )

    headingEls.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [toc])

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    // Collapse the mobile <details> accordion once a reader picks a section,
    // rather than leaving it open over the content they just navigated to.
    event.currentTarget.closest('details')?.removeAttribute('open')
  }

  const createList = (items: NestedTocItem[]) => {
    if (!items || items.length === 0) return null
    return (
      <ul className={ulClassName}>
        {items.map((item, index) => {
          const id = toHeadingId(item.url)
          const isActive = id === activeId
          return (
            <li key={index} className={liClassName}>
              <a
                href={item.url}
                onClick={handleLinkClick}
                aria-current={isActive ? 'location' : undefined}
                className={
                  isActive ? 'text-primary-700 dark:text-primary-400 font-semibold' : undefined
                }
              >
                {item.value}
              </a>
              {item.children && createList(item.children)}
            </li>
          )
        })}
      </ul>
    )
  }

  return createList(createNestedList(toc))
}
