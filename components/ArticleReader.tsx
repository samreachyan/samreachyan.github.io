'use client'

import { ReactNode, useEffect, useState } from 'react'

type FontScale = 'sm' | 'md' | 'lg'

const STORAGE_KEY = 'reading-font-scale'

// 'md' matches the article's previous fixed styling exactly, so a reader who
// never touches this control sees no visual change. The article's max-width
// stays a static 70ch (layouts/PostLayout.tsx also sizes the xl: TOC grid
// track off that same value), so only font scale is adjustable here.
const SCALE_CLASSES: Record<FontScale, string> = {
  sm: 'prose-sm sm:prose-base',
  md: 'prose-base sm:prose-lg',
  lg: 'prose-lg sm:prose-xl',
}

function readScale(): FontScale {
  if (typeof window === 'undefined') return 'md'
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    return stored && stored in SCALE_CLASSES ? (stored as FontScale) : 'md'
  } catch {
    return 'md'
  }
}

const TextSizeIcon = ({ className = 'h-4 w-4' }: { className?: string }) => (
  <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
    <path d="M4 5a1 1 0 011-1h10a1 1 0 110 2h-4v9a1 1 0 11-2 0V6H5a1 1 0 01-1-1z" />
  </svg>
)

export default function ArticleReader({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState<FontScale>('md')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setScale(readScale())
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    try {
      window.localStorage.setItem(STORAGE_KEY, scale)
    } catch {
      // ignore storage failures (e.g. private browsing)
    }
  }, [scale, mounted])

  const scaleOrder: FontScale[] = ['sm', 'md', 'lg']
  const cycleScale = (direction: 1 | -1) => {
    const i = scaleOrder.indexOf(scale)
    const next = scaleOrder[Math.min(scaleOrder.length - 1, Math.max(0, i + direction))]
    setScale(next)
  }

  const buttonClass = (active: boolean) =>
    `inline-flex h-8 w-8 items-center justify-center rounded-md text-sm font-medium transition ${
      active
        ? 'bg-primary-50 text-primary-700 dark:bg-primary-950 dark:text-primary-300'
        : 'text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
    }`

  return (
    <div>
      <div className="mb-5 flex items-center gap-1 rounded-lg border border-gray-200 bg-white p-1 text-gray-600 dark:border-gray-800 dark:bg-gray-900/40 dark:text-gray-400">
        <span className="px-1.5 text-xs font-medium text-gray-500 dark:text-gray-400">
          Text size
        </span>
        <button
          type="button"
          aria-label="Decrease text size"
          title="Decrease text size"
          disabled={scale === 'sm'}
          onClick={() => cycleScale(-1)}
          className={`${buttonClass(false)} disabled:cursor-not-allowed disabled:opacity-40`}
        >
          <TextSizeIcon className="h-3 w-3" />
        </button>
        <button
          type="button"
          aria-label="Increase text size"
          title="Increase text size"
          disabled={scale === 'lg'}
          onClick={() => cycleScale(1)}
          className={`${buttonClass(false)} disabled:cursor-not-allowed disabled:opacity-40`}
        >
          <TextSizeIcon className="h-5 w-5" />
        </button>
      </div>

      <div className={`prose prose-gray dark:prose-invert max-w-[70ch] ${SCALE_CLASSES[scale]}`}>
        {children}
      </div>
    </div>
  )
}
