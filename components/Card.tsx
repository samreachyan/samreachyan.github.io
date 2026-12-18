import Image from './Image'
import Link from './Link'

interface Props {
  title: string
  description: string
  imgSrc?: string
  href?: string
}

const Card = ({ title, description, imgSrc, href }: Props) => (
  <article className="group hover:border-primary-200 dark:hover:border-primary-900 relative flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs transition duration-200 hover:-translate-y-0.5 hover:shadow-md dark:border-gray-800 dark:bg-gray-900/40 dark:hover:shadow-none">
    {imgSrc && (
      <Image
        alt={title}
        src={imgSrc}
        className="aspect-video w-full object-cover object-center transition duration-300 group-hover:scale-[1.02]"
        width={544}
        height={306}
      />
    )}
    <div className="flex flex-1 flex-col p-6">
      <h2 className="text-lg leading-snug font-semibold tracking-tight text-balance text-gray-900 dark:text-white">
        {href ? (
          <Link
            href={href}
            className="focus-visible:after:outline-primary-500 after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-2"
          >
            {title}
          </Link>
        ) : (
          title
        )}
      </h2>
      <p className="mt-2 text-sm leading-6 text-gray-600 dark:text-gray-400">{description}</p>
      {href && (
        <span className="text-primary-700 dark:text-primary-400 mt-auto inline-flex items-center gap-1 pt-5 text-sm font-semibold">
          Learn more <span aria-hidden="true">→</span>
        </span>
      )}
    </div>
  </article>
)

export default Card
