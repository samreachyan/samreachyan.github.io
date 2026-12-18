import { CoreContent } from 'pliny/utils/contentlayer'
import type { Blog } from 'contentlayer/generated'
import { slug } from 'github-slugger'
import Link from '@/components/Link'
import PostCard from '@/components/PostCard'
import SearchButton from '@/components/SearchButton'
import siteMetadata from '@/data/siteMetadata'
import seriesData from '@/data/seriesData'
import { formatTagTitle } from 'lib/tagTitle'

const MAX_DISPLAY = 4

interface HomeProps {
  posts: CoreContent<Blog>[]
}

export default function Home({ posts }: HomeProps) {
  const latestPosts = posts.slice(0, MAX_DISPLAY)

  const tagCounts = posts.reduce<Record<string, number>>((counts, post) => {
    post.tags?.forEach((tag) => {
      const key = slug(tag)
      counts[key] = (counts[key] ?? 0) + 1
    })
    return counts
  }, {})
  const sortedTags = Object.entries(tagCounts).sort(([, a], [, b]) => b - a)

  const lastUpdated = posts[0]
    ? new Date(posts[0].date).toLocaleDateString(siteMetadata.locale, {
        month: 'long',
        year: 'numeric',
      })
    : null

  return (
    <>
      <section className="from-primary-50/80 dark:from-primary-950/30 relative isolate mt-8 overflow-hidden rounded-3xl border border-gray-200 bg-gradient-to-br via-white to-white p-6 sm:p-10 lg:p-14 dark:border-gray-800 dark:via-gray-950 dark:to-gray-950">
        <div
          aria-hidden="true"
          className="bg-primary-200/50 dark:bg-primary-500/10 pointer-events-none absolute -top-32 -right-20 h-80 w-80 rounded-full blur-3xl"
        />
        <div className="relative max-w-3xl">
          <p className="text-primary-700 dark:text-primary-400 text-xs font-semibold tracking-[0.18em] uppercase">
            Spring Boot · Microservices · API Design
          </p>
          <h1 className="mt-4 text-4xl leading-tight font-bold tracking-tight text-balance text-gray-900 sm:text-5xl lg:text-6xl dark:text-white">
            Production‑ready Spring Boot, step by step.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg sm:leading-8 dark:text-gray-300">
            {siteMetadata.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href="/blog"
              className="bg-primary-600 hover:bg-primary-700 focus-visible:outline-primary-600 dark:hover:bg-primary-500 inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-white shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              Browse all articles
              <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/about"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-gray-200 bg-white px-5 text-sm font-semibold text-gray-700 shadow-xs transition hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:border-gray-600 dark:hover:bg-gray-800"
            >
              About me
            </Link>
          </div>

          <div className="mt-6">
            <SearchButton variant="hero" />
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-gray-500 dark:text-gray-400">
            <span>{posts.length} articles</span>
            <span
              aria-hidden="true"
              className="h-1 w-1 rounded-full bg-gray-300 dark:bg-gray-600"
            />
            <Link
              href="/tags"
              className="hover:text-primary-700 dark:hover:text-primary-400 transition"
            >
              {sortedTags.length} topics
            </Link>
            {lastUpdated && (
              <>
                <span
                  aria-hidden="true"
                  className="h-1 w-1 rounded-full bg-gray-300 dark:bg-gray-600"
                />
                <span>Updated {lastUpdated}</span>
              </>
            )}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="series-heading"
        className="border-b border-gray-200 py-12 dark:border-gray-800"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-primary-700 dark:text-primary-400 text-xs font-semibold tracking-[0.18em] uppercase">
              Start here
            </p>
            <h2
              id="series-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl dark:text-white"
            >
              Structured series
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-6 text-gray-500 dark:text-gray-400">
            Follow a series end-to-end, or jump straight to the part you need.
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {seriesData.map((series, index) => {
            const count = posts.filter((post) => post.slug.startsWith(series.prefix)).length
            return (
              <Link
                key={series.title}
                href={series.href}
                className="group hover:border-primary-200 dark:hover:border-primary-900 flex flex-col justify-between rounded-2xl border border-gray-200 bg-white p-6 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800 dark:bg-gray-900/40 dark:hover:shadow-none"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-primary-700 dark:text-primary-400 font-mono text-xs font-semibold">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span
                      aria-hidden="true"
                      className="bg-primary-200 dark:bg-primary-900 h-px w-6"
                    />
                    <span className="text-[11px] font-semibold tracking-[0.14em] text-gray-500 uppercase dark:text-gray-400">
                      Series
                    </span>
                  </div>
                  <h3 className="group-hover:text-primary-700 dark:group-hover:text-primary-400 mt-4 text-lg font-semibold tracking-tight text-gray-900 transition dark:text-white">
                    {series.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                    {series.description}
                  </p>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-800">
                  <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    {count} articles
                  </span>
                  <span className="text-primary-700 dark:text-primary-400 inline-flex items-center gap-1 text-sm font-semibold">
                    Start reading <span aria-hidden="true">→</span>
                  </span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section
        aria-labelledby="latest-heading"
        className="border-b border-gray-200 py-12 dark:border-gray-800"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-primary-700 dark:text-primary-400 text-xs font-semibold tracking-[0.18em] uppercase">
              Fresh from the blog
            </p>
            <h2
              id="latest-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl dark:text-white"
            >
              Latest articles
            </h2>
          </div>
          <Link
            href="/blog"
            className="text-primary-700 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300 inline-flex items-center gap-1 text-sm font-semibold transition"
          >
            View all articles <span aria-hidden="true">→</span>
          </Link>
        </div>

        {latestPosts.length > 0 ? (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {latestPosts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <p className="mt-8 text-sm text-gray-500 dark:text-gray-400">No posts found.</p>
        )}
      </section>

      <section aria-labelledby="topics-heading" className="py-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <h2
            id="topics-heading"
            className="text-xs font-semibold tracking-[0.14em] text-gray-900 uppercase dark:text-gray-100"
          >
            Browse by topic
          </h2>
          <div className="flex flex-wrap gap-2">
            {sortedTags.map(([tag, count]) => (
              <Link
                key={tag}
                href={`/tags/${tag}`}
                className="hover:border-primary-300 hover:text-primary-700 dark:hover:border-primary-700 dark:hover:text-primary-400 inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm font-medium text-gray-600 transition dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400"
              >
                {formatTagTitle(tag)}
                <span className="text-xs text-gray-400 dark:text-gray-500">{count}</span>
              </Link>
            ))}
          </div>
          <Link
            href="/tags"
            className="text-primary-700 hover:text-primary-800 dark:text-primary-400 dark:hover:text-primary-300 ml-auto inline-flex items-center gap-1 text-sm font-medium transition"
          >
            All topics <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </>
  )
}
