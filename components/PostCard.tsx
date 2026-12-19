import { CoreContent } from 'pliny/utils/contentlayer'
import type { Blog } from 'contentlayer/generated'
import { formatDate } from 'pliny/utils/formatDate'
import Link from '@/components/Link'
import Tag from '@/components/Tag'
import siteMetadata from '@/data/siteMetadata'
import { plainText } from 'lib/plainText'
import BookmarkButton from '@/components/BookmarkButton'

interface Props {
  post: CoreContent<Blog>
  className?: string
}

export default function PostCard({ post, className = '' }: Props) {
  const { path, date, title, summary, tags, readingTime } = post
  const excerpt = plainText(summary)
  const minutes = readingTime ?? 1

  return (
    <article
      className={`group hover:border-primary-200 focus-within:border-primary-300 dark:hover:border-primary-900 relative flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-5 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800 dark:bg-gray-900/40 dark:hover:shadow-none ${className}`}
    >
      <BookmarkButton path={path} variant="card" />
      <div className="flex flex-wrap items-center gap-2 pr-9 text-[11px] font-semibold tracking-[0.12em] text-gray-500 uppercase dark:text-gray-400">
        <time dateTime={date} suppressHydrationWarning>
          {formatDate(date, siteMetadata.locale)}
        </time>
        <span aria-hidden="true" className="h-1 w-1 rounded-full bg-gray-300 dark:bg-gray-600" />
        <span>{minutes} min read</span>
      </div>
      <h2 className="mt-3 text-lg leading-snug font-semibold tracking-tight text-balance">
        <Link
          href={`/${path}`}
          className="group-hover:text-primary-700 dark:group-hover:text-primary-400 text-gray-900 transition-colors dark:text-gray-100"
        >
          {title}
        </Link>
      </h2>
      {excerpt && (
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-600 dark:text-gray-400">
          {excerpt}
        </p>
      )}
      {tags && tags.length > 0 && (
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          {tags.map((tag) => (
            <Tag key={tag} text={tag} />
          ))}
        </div>
      )}
    </article>
  )
}
