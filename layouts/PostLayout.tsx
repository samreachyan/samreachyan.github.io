import { ReactNode } from 'react'
import { CoreContent } from 'pliny/utils/contentlayer'
import type { Blog, Authors } from 'contentlayer/generated'
import { formatDate } from 'pliny/utils/formatDate'
import TableOfContents from '@/components/TableOfContents'
import Link from '@/components/Link'
import PageTitle from '@/components/PageTitle'
import Image from '@/components/Image'
import Tag from '@/components/Tag'
import siteMetadata from '@/data/siteMetadata'
import ScrollTopAndComment from '@/components/ScrollTopAndComment'
import ReadingProgress from '@/components/ReadingProgress'
import BookmarkButton from '@/components/BookmarkButton'
import ArticleReader from '@/components/ArticleReader'
import Comments from '@/components/Comments'
import { isCommentsConfigured } from 'lib/comments'
import { plainText } from 'lib/plainText'

const editUrl = (path) => `${siteMetadata.siteRepo}/blob/main/data/${path}`

interface LayoutProps {
  content: CoreContent<Blog>
  authorDetails: CoreContent<Authors>[]
  next?: { path: string; title: string }
  prev?: { path: string; title: string }
  children: ReactNode
}

const tocLinkClass =
  '[&_a]:transition [&_a]:hover:text-primary-700 dark:[&_a]:hover:text-primary-400'

export default function PostLayout({ content, authorDetails, next, prev, children }: LayoutProps) {
  const { filePath, path, date, title, tags, summary, toc, readingTime } = content
  const excerpt = plainText(summary)
  const minutes = readingTime ?? 1

  const headings = (toc ?? []) as { value: string; url: string; depth: number }[]
  const duplicateTitleRemoved =
    headings.filter((heading) => heading.depth === 1).length === 1 && headings[0]?.depth === 1
  const articleToc = duplicateTitleRemoved ? headings.slice(1) : headings
  const hasManualToc = articleToc.some((heading) =>
    /^table of contents$/i.test(heading.value.trim())
  )
  const tocHeadings = articleToc.filter((heading) => heading.depth >= 1 && heading.depth <= 3)
  const topLevelDepth = tocHeadings[0]?.depth ?? 1
  // Very long outlines are hard to scan; keep the top level when there are many entries.
  const tocForDisplay =
    tocHeadings.length > 30
      ? tocHeadings.filter((heading) => heading.depth === topLevelDepth)
      : tocHeadings
  const showToc = !hasManualToc && tocForDisplay.length > 1
  const showComments = isCommentsConfigured() || process.env.NODE_ENV !== 'production'

  return (
    <article className="pb-16">
      <ReadingProgress />
      <ScrollTopAndComment />

      <header className="max-w-3xl border-b border-gray-200 pt-10 pb-8 dark:border-gray-800">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/blog"
            className="hover:text-primary-700 dark:hover:text-primary-400 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 transition dark:text-gray-400"
          >
            <span aria-hidden="true">←</span> All articles
          </Link>
          <BookmarkButton path={path} />
        </div>

        {tags && tags.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Tag key={tag} text={tag} />
            ))}
          </div>
        )}

        <div className="mt-4">
          <PageTitle>{title}</PageTitle>
        </div>

        {excerpt && (
          <p className="mt-4 max-w-2xl text-lg leading-8 text-gray-600 dark:text-gray-300">
            {excerpt}
          </p>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 text-sm text-gray-500 dark:text-gray-400">
          {authorDetails.map((author) => (
            <div key={author.name} className="flex items-center gap-2">
              {author.avatar && (
                <Image
                  src={author.avatar}
                  width={32}
                  height={32}
                  alt={author.name}
                  className="h-8 w-8 rounded-full border border-gray-200 dark:border-gray-700"
                />
              )}
              <span className="font-medium text-gray-900 dark:text-gray-100">{author.name}</span>
            </div>
          ))}
          <span
            aria-hidden="true"
            className="hidden h-1 w-1 rounded-full bg-gray-300 sm:block dark:bg-gray-600"
          />
          <time dateTime={date} suppressHydrationWarning>
            {formatDate(date, siteMetadata.locale)}
          </time>
          <span
            aria-hidden="true"
            className="hidden h-1 w-1 rounded-full bg-gray-300 sm:block dark:bg-gray-600"
          />
          <span>{minutes} min read</span>
        </div>
      </header>

      <div
        className={`mt-8 grid w-full max-w-3xl gap-10 ${
          showToc ? 'lg:max-w-none lg:grid-cols-[minmax(0,70ch)_220px] lg:gap-12' : ''
        }`}
      >
        <div className="max-w-3xl min-w-0">
          {showToc && (
            <details className="group mb-8 rounded-xl border border-gray-200 bg-white p-4 lg:hidden dark:border-gray-800 dark:bg-gray-900/40">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-gray-900 dark:text-gray-100">
                On this page
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  className="h-4 w-4 text-gray-400 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </summary>
              <nav
                aria-label="Table of contents"
                className="mt-3 max-h-[50vh] overflow-y-auto border-t border-gray-100 pt-3 dark:border-gray-800"
              >
                <TableOfContents
                  toc={tocForDisplay}
                  ulClassName={`space-y-2 text-sm text-gray-600 dark:text-gray-400 [&_a]:block [&_a]:py-0.5 [&_ul]:mt-2 [&_ul]:space-y-1.5 [&_ul]:pl-3 ${tocLinkClass}`}
                  liClassName="leading-5"
                />
              </nav>
            </details>
          )}

          <ArticleReader>{children}</ArticleReader>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 pt-6 dark:border-gray-800">
            {tags && tags.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold tracking-[0.14em] text-gray-500 uppercase dark:text-gray-400">
                  Tags
                </span>
                {tags.map((tag) => (
                  <Tag key={tag} text={tag} />
                ))}
              </div>
            ) : (
              <div />
            )}
            <Link
              href={editUrl(filePath)}
              className="hover:text-primary-700 dark:hover:text-primary-400 ml-auto text-xs text-gray-500 underline decoration-gray-300 underline-offset-4 transition dark:text-gray-400 dark:decoration-gray-700"
            >
              Edit on GitHub ↗
            </Link>
          </div>

          {(prev || next) && (
            <nav aria-label="More articles" className="mt-10 grid gap-4 sm:grid-cols-2">
              {prev && prev.path && (
                <Link
                  href={`/${prev.path}`}
                  rel="prev"
                  className="group hover:border-primary-200 dark:hover:border-primary-900 flex flex-col gap-1.5 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900/40 dark:hover:shadow-none"
                >
                  <span className="text-xs font-semibold tracking-[0.14em] text-gray-500 uppercase dark:text-gray-400">
                    ← Previous article
                  </span>
                  <span className="group-hover:text-primary-700 dark:group-hover:text-primary-400 text-sm leading-snug font-semibold text-gray-900 transition dark:text-gray-100">
                    {prev.title}
                  </span>
                </Link>
              )}
              {next && next.path && (
                <Link
                  href={`/${next.path}`}
                  rel="next"
                  className={`group hover:border-primary-200 dark:hover:border-primary-900 flex flex-col gap-1.5 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900/40 dark:hover:shadow-none ${
                    !prev || !prev.path ? 'sm:col-start-2' : ''
                  }`}
                >
                  <span className="text-xs font-semibold tracking-[0.14em] text-gray-500 uppercase dark:text-gray-400">
                    Next article →
                  </span>
                  <span className="group-hover:text-primary-700 dark:group-hover:text-primary-400 text-sm leading-snug font-semibold text-gray-900 transition dark:text-gray-100">
                    {next.title}
                  </span>
                </Link>
              )}
            </nav>
          )}

          <div className="mt-8">
            <Link
              href="/blog"
              className="text-primary-700 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300 inline-flex items-center gap-1.5 text-sm font-medium transition"
            >
              <span aria-hidden="true">←</span> Back to all articles
            </Link>
          </div>

          {showComments && (
            <div className="mt-10 border-t border-gray-200 pt-8 dark:border-gray-800">
              <h2 className="mb-6 text-xs font-semibold tracking-[0.14em] text-gray-500 uppercase dark:text-gray-400">
                Discussion
              </h2>
              <Comments path={path} />
            </div>
          )}
        </div>

        {showToc && (
          <aside className="hidden lg:block">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2">
              <nav aria-label="Table of contents">
                <p className="text-xs font-semibold tracking-[0.14em] text-gray-500 uppercase dark:text-gray-400">
                  On this page
                </p>
                <TableOfContents
                  toc={tocForDisplay}
                  ulClassName={`mt-3 space-y-2 border-l border-gray-200 pl-4 text-sm text-gray-600 dark:border-gray-800 dark:text-gray-400 [&_a]:block [&_a]:leading-5 [&_ul]:mt-2 [&_ul]:space-y-1.5 [&_ul]:pl-3 ${tocLinkClass}`}
                  liClassName="leading-5"
                />
              </nav>
            </div>
          </aside>
        )}
      </div>
    </article>
  )
}
