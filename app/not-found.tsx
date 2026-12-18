import Link from '@/components/Link'

export default function NotFound() {
  return (
    <div className="flex flex-col items-start py-20 sm:py-28">
      <p className="text-primary-700 dark:text-primary-400 text-xs font-semibold tracking-[0.18em] uppercase">
        404
      </p>
      <h1 className="mt-3 text-3xl leading-tight font-bold tracking-tight text-balance text-gray-900 sm:text-4xl lg:text-5xl dark:text-white">
        This page could not be found.
      </h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-gray-600 dark:text-gray-400">
        The page you are looking for may have moved, or the link may be broken. Try the article
        archive or head back to the homepage.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link
          href="/"
          className="bg-primary-600 hover:bg-primary-700 dark:hover:bg-primary-500 inline-flex h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold text-white shadow-sm transition"
        >
          Back to homepage
        </Link>
        <Link
          href="/blog"
          className="inline-flex h-11 items-center justify-center rounded-xl border border-gray-200 bg-white px-5 text-sm font-semibold text-gray-700 shadow-xs transition hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:border-gray-600 dark:hover:bg-gray-800"
        >
          Browse articles
        </Link>
      </div>
    </div>
  )
}
