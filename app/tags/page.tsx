import Link from '@/components/Link'
import PageHeader from '@/components/PageHeader'
import { slug } from 'github-slugger'
import tagData from 'app/tag-data.json'
import tagDescriptions from '@/data/tagDescriptions'
import { formatTagTitle } from 'lib/tagTitle'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({ title: 'Tags', description: 'Browse articles by topic' })

export default async function Page() {
  const tagCounts = tagData as Record<string, number>
  const sortedTags = Object.keys(tagCounts).sort((a, b) => tagCounts[b] - tagCounts[a])

  return (
    <div className="pb-16">
      <PageHeader
        eyebrow="Explore"
        title="Topics"
        description="Browse every article by topic, from Spring Boot fundamentals to enterprise API architecture."
      />

      {sortedTags.length === 0 ? (
        <p className="mt-8 text-sm text-gray-500 dark:text-gray-400">No tags found.</p>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sortedTags.map((tag) => {
            const label = formatTagTitle(tag)
            const count = tagCounts[tag]
            return (
              <Link
                key={tag}
                href={`/tags/${slug(tag)}`}
                className="group hover:border-primary-200 dark:hover:border-primary-900 flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800 dark:bg-gray-900/40 dark:hover:shadow-none"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="group-hover:text-primary-700 dark:group-hover:text-primary-400 text-lg font-semibold tracking-tight text-gray-900 transition dark:text-white">
                    {label}
                  </h2>
                  <span className="shrink-0 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs font-medium text-gray-600 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300">
                    {count} {count === 1 ? 'article' : 'articles'}
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-gray-600 dark:text-gray-400">
                  {tagDescriptions[tag] ?? `Articles about ${label}.`}
                </p>
                <span className="text-primary-700 dark:text-primary-400 mt-auto inline-flex items-center gap-1 pt-6 text-sm font-semibold">
                  View articles <span aria-hidden="true">→</span>
                </span>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
