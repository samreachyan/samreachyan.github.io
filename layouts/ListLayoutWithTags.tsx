'use client'

import { usePathname } from 'next/navigation'
import { slug } from 'github-slugger'
import { CoreContent } from 'pliny/utils/contentlayer'
import type { Blog } from 'contentlayer/generated'
import Link from '@/components/Link'
import PageHeader from '@/components/PageHeader'
import PostCard from '@/components/PostCard'
import tagData from 'app/tag-data.json'
import { formatTagTitle } from 'lib/tagTitle'

interface PaginationProps {
  totalPages: number
  currentPage: number
}
interface ListLayoutProps {
  posts: CoreContent<Blog>[]
  title: string
  initialDisplayPosts?: CoreContent<Blog>[]
  pagination?: PaginationProps
}

function Pagination({ totalPages, currentPage }: PaginationProps) {
  const pathname = usePathname()
  const basePath = pathname
    .replace(/^\//, '') // Remove leading slash
    .replace(/\/page\/\d+\/?$/, '') // Remove any trailing /page
    .replace(/\/$/, '') // Remove trailing slash
  const prevPage = currentPage - 1 > 0
  const nextPage = currentPage + 1 <= totalPages

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex items-center justify-between gap-4 border-t border-gray-200 pt-6 dark:border-gray-800"
    >
      {prevPage ? (
        <Link
          href={currentPage - 1 === 1 ? `/${basePath}` : `/${basePath}/page/${currentPage - 1}`}
          rel="prev"
          className="hover:border-primary-300 hover:text-primary-700 dark:hover:border-primary-700 dark:hover:text-primary-400 inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-xs transition dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
        >
          <span aria-hidden="true">←</span> Previous
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-gray-400 dark:text-gray-600">
          <span aria-hidden="true">←</span> Previous
        </span>
      )}
      <span className="text-sm text-gray-500 dark:text-gray-400">
        Page {currentPage} of {totalPages}
      </span>
      {nextPage ? (
        <Link
          href={`/${basePath}/page/${currentPage + 1}`}
          rel="next"
          className="hover:border-primary-300 hover:text-primary-700 dark:hover:border-primary-700 dark:hover:text-primary-400 inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium text-gray-700 shadow-xs transition dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300"
        >
          Next <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-gray-400 dark:text-gray-600">
          Next <span aria-hidden="true">→</span>
        </span>
      )}
    </nav>
  )
}

export default function ListLayoutWithTags({
  posts,
  title,
  initialDisplayPosts = [],
  pagination,
}: ListLayoutProps) {
  const pathname = usePathname()
  const tagCounts = tagData as Record<string, number>
  const sortedTags = Object.keys(tagCounts).sort((a, b) => tagCounts[b] - tagCounts[a])

  // Match the active tag on both /tags/<tag> and /tags/<tag>/page/<n> URLs.
  const isBlog = pathname.startsWith('/blog')
  const activeTag = pathname.startsWith('/tags/') ? decodeURI(pathname.split('/')[2] ?? '') : ''
  const displayPosts = initialDisplayPosts.length > 0 ? initialDisplayPosts : posts

  const pillClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition ${
      active
        ? 'border-primary-600 bg-primary-600 text-white'
        : 'border-gray-200 bg-white text-gray-600 hover:border-primary-300 hover:text-primary-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400 dark:hover:border-primary-700 dark:hover:text-primary-400'
    }`

  return (
    <div className="pb-16">
      <PageHeader
        eyebrow={isBlog ? 'Blog' : 'Topic'}
        title={isBlog ? 'All articles' : title}
        description={
          isBlog
            ? `${posts.length} articles on Spring Boot, microservices, and enterprise API design.`
            : `${posts.length} ${posts.length === 1 ? 'article' : 'articles'} tagged “${title}”.`
        }
      />

      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 py-5 dark:border-gray-800">
        <Link
          href="/blog"
          aria-current={isBlog && !activeTag ? 'page' : undefined}
          className={pillClass(isBlog && !activeTag)}
        >
          All
        </Link>
        {sortedTags.map((tag) => {
          const active = activeTag === slug(tag)
          return (
            <Link
              key={tag}
              href={`/tags/${slug(tag)}`}
              aria-current={active ? 'page' : undefined}
              aria-label={`View posts tagged ${tag}`}
              className={pillClass(active)}
            >
              {formatTagTitle(tag)}
              <span
                className={`text-xs ${
                  active ? 'text-white/80' : 'text-gray-400 dark:text-gray-500'
                }`}
              >
                {tagCounts[tag]}
              </span>
            </Link>
          )
        })}
      </div>

      {displayPosts.length > 0 ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {displayPosts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      ) : (
        <p className="mt-8 text-sm text-gray-500 dark:text-gray-400">No articles found.</p>
      )}

      {pagination && pagination.totalPages > 1 && (
        <Pagination currentPage={pagination.currentPage} totalPages={pagination.totalPages} />
      )}
    </div>
  )
}
