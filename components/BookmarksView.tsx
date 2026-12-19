'use client'

import { useEffect, useState } from 'react'
import type { CoreContent } from 'pliny/utils/contentlayer'
import type { Blog } from 'contentlayer/generated'
import PageHeader from '@/components/PageHeader'
import PostCard from '@/components/PostCard'
import { getBookmarks, subscribeToBookmarks } from 'lib/bookmarks'

interface Props {
  allPosts: CoreContent<Blog>[]
}

export default function BookmarksView({ allPosts }: Props) {
  const [savedPaths, setSavedPaths] = useState<string[] | null>(null)

  useEffect(() => {
    const sync = () => setSavedPaths(getBookmarks())
    sync()
    return subscribeToBookmarks(sync)
  }, [])

  const savedPosts = (savedPaths ?? []).length
    ? allPosts.filter((post) => savedPaths!.includes(post.path))
    : []

  return (
    <div className="pb-16">
      <PageHeader
        eyebrow="Reading list"
        title="Bookmarks"
        description="Saved in this browser only — click the bookmark icon on any article to add it here."
      />

      {savedPaths === null ? null : savedPosts.length > 0 ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {savedPosts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <p className="mt-8 text-sm text-gray-500 dark:text-gray-400">
          No bookmarks yet. Open an article and tap the bookmark icon to save it here.
        </p>
      )}
    </div>
  )
}
