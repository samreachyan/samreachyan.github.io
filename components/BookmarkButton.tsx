'use client'

import { useEffect, useState } from 'react'
import { isBookmarked, subscribeToBookmarks, toggleBookmark } from 'lib/bookmarks'

interface Props {
  path: string
  className?: string
  /** 'card' floats over a PostCard thumbnail; 'inline' sits in normal flow. */
  variant?: 'card' | 'inline'
}

const BookmarkIcon = ({ filled }: { filled: boolean }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 20 20"
    fill={filled ? 'currentColor' : 'none'}
    stroke="currentColor"
    strokeWidth={filled ? 0 : 1.75}
    className="h-4 w-4"
    aria-hidden="true"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M5 3.5A1.5 1.5 0 016.5 2h7A1.5 1.5 0 0115 3.5v14l-5-3.2-5 3.2v-14z"
    />
  </svg>
)

export default function BookmarkButton({ path, className = '', variant = 'inline' }: Props) {
  const [saved, setSaved] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const sync = () => setSaved(isBookmarked(path))
    sync()
    return subscribeToBookmarks(sync)
  }, [path])

  const handleClick = (event: React.MouseEvent) => {
    event.preventDefault()
    event.stopPropagation()
    setSaved(toggleBookmark(path))
  }

  const baseClass =
    'inline-flex items-center justify-center rounded-full border text-sm font-medium transition'
  const stateClass = saved
    ? 'border-primary-300 bg-primary-50 text-primary-700 dark:border-primary-700 dark:bg-primary-950 dark:text-primary-300'
    : 'border-gray-200 bg-white text-gray-500 hover:border-primary-300 hover:text-primary-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:border-primary-700 dark:hover:text-primary-400'
  const sizeClass = variant === 'card' ? 'absolute top-3 right-3 z-10 h-8 w-8 shadow-xs' : 'h-9 w-9'

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={saved ? 'Remove bookmark' : 'Save bookmark'}
      title={saved ? 'Remove bookmark' : 'Save bookmark'}
      className={`${baseClass} ${stateClass} ${sizeClass} ${mounted ? '' : 'invisible'} ${className}`}
    >
      <BookmarkIcon filled={saved} />
    </button>
  )
}
