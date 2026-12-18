import Link from 'next/link'
import { slug } from 'github-slugger'
import { formatTagTitle } from 'lib/tagTitle'

interface Props {
  text: string
}

const Tag = ({ text }: Props) => {
  return (
    <Link
      href={`/tags/${slug(text)}`}
      className="hover:border-primary-300 hover:text-primary-700 dark:hover:border-primary-700 dark:hover:text-primary-400 inline-flex items-center rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-600 transition dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400"
    >
      {formatTagTitle(text)}
    </Link>
  )
}

export default Tag
