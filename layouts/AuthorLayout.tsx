import { ReactNode } from 'react'
import type { Authors } from 'contentlayer/generated'
import SocialIcon from '@/components/social-icons'
import Image from '@/components/Image'
import PageHeader from '@/components/PageHeader'
import Link from '@/components/Link'

interface Props {
  children: ReactNode
  content: Omit<Authors, '_id' | '_raw' | 'body'>
}

export default function AuthorLayout({ children, content }: Props) {
  const { name, avatar, occupation, company, email, linkedin, github, telegram } = content
  const subtitle =
    occupation && company ? `${occupation} at ${company}` : occupation || company || undefined

  return (
    <div className="pb-16">
      <PageHeader eyebrow="About" title={name} description={subtitle} />

      <div className="mt-10 grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-16">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          {avatar && (
            <Image
              src={avatar}
              alt={name}
              width={192}
              height={192}
              className="h-40 w-40 rounded-2xl border border-gray-200 object-cover shadow-sm dark:border-gray-800"
            />
          )}
          <div className="mt-5 flex items-center gap-2">
            <SocialIcon kind="mail" href={email ? `mailto:${email}` : undefined} />
            <SocialIcon kind="github" href={github} />
            <SocialIcon kind="linkedin" href={linkedin} />
            <SocialIcon kind="telegram" href={telegram} />
          </div>
          {email && (
            <Link
              href={`mailto:${email}`}
              className="bg-primary-600 hover:bg-primary-700 dark:hover:bg-primary-500 mt-6 inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-semibold text-white shadow-sm transition"
            >
              Get in touch
            </Link>
          )}
        </aside>

        <div className="prose prose-gray prose-base sm:prose-lg dark:prose-invert max-w-[70ch]">
          {children}
        </div>
      </div>
    </div>
  )
}
