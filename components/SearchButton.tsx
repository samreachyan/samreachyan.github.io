'use client'

import { useEffect, useState } from 'react'
import { KBarButton } from 'pliny/search/KBarButton'
import siteMetadata from '@/data/siteMetadata'

interface Props {
  variant?: 'header' | 'hero'
}

const SearchButton = ({ variant = 'header' }: Props) => {
  const [shortcut, setShortcut] = useState('⌘K')

  useEffect(() => {
    const platform = navigator.platform || navigator.userAgent
    setShortcut(/Mac|iPhone|iPad|iPod/i.test(platform) ? '⌘K' : 'Ctrl K')
  }, [])

  if (siteMetadata.search?.provider !== 'kbar') {
    return null
  }

  if (variant === 'hero') {
    return (
      <KBarButton
        aria-label="Search articles"
        className="group hover:border-primary-300 dark:hover:border-primary-700 flex w-full max-w-xl items-center gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3 text-left text-sm text-gray-500 shadow-xs transition hover:shadow-md dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          className="group-hover:text-primary-600 dark:group-hover:text-primary-400 h-5 w-5 shrink-0 text-gray-400 transition dark:text-gray-500"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
          />
        </svg>
        <span className="flex-1 truncate">Search all articles…</span>
        <kbd className="hidden shrink-0 items-center rounded-md border border-gray-200 bg-gray-50 px-2 py-1 font-mono text-[11px] font-medium text-gray-500 sm:inline-flex dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
          {shortcut}
        </kbd>
      </KBarButton>
    )
  }

  return (
    <KBarButton
      aria-label="Search articles"
      className="inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-white px-2.5 text-sm font-medium text-gray-600 shadow-xs transition hover:border-gray-300 hover:text-gray-900 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-gray-600 dark:hover:text-white"
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
        />
      </svg>
      <span className="hidden lg:inline">Search</span>
      <kbd className="ml-0.5 hidden items-center rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-mono text-[10px] text-gray-500 lg:inline-flex dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400">
        {shortcut}
      </kbd>
    </KBarButton>
  )
}

export default SearchButton
