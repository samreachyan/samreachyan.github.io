import Link from './Link'
import siteMetadata from '@/data/siteMetadata'
import headerNavLinks from '@/data/headerNavLinks'
import SocialIcon from '@/components/social-icons'
import Logo from './Logo'
import SectionContainer from './SectionContainer'

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950">
      <SectionContainer>
        <div className="flex flex-col gap-8 py-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Link
              href="/"
              aria-label={siteMetadata.headerTitle}
              className="group inline-flex items-center gap-2.5"
            >
              <Logo className="h-6 w-auto" idPrefix="footer" />
              <span className="text-sm font-semibold tracking-tight text-gray-900 dark:text-white">
                {siteMetadata.headerTitle}
              </span>
            </Link>
            <p className="mt-3 text-sm leading-6 text-gray-500 dark:text-gray-400">
              {siteMetadata.description}
            </p>
          </div>

          <div className="flex flex-col gap-8 sm:flex-row sm:gap-16">
            <div>
              <h2 className="text-xs font-semibold tracking-[0.14em] text-gray-900 uppercase dark:text-gray-100">
                Explore
              </h2>
              <nav aria-label="Footer navigation" className="mt-3 flex flex-col gap-2">
                {headerNavLinks.map((link) => (
                  <Link
                    key={link.title}
                    href={link.href}
                    className="hover:text-primary-700 dark:hover:text-primary-400 text-sm text-gray-600 transition dark:text-gray-400"
                  >
                    {link.title}
                  </Link>
                ))}
                <a
                  href={`${process.env.BASE_PATH || ''}/feed.xml`}
                  className="hover:text-primary-700 dark:hover:text-primary-400 text-sm text-gray-600 transition dark:text-gray-400"
                >
                  RSS feed
                </a>
              </nav>
            </div>

            <div>
              <h2 className="text-xs font-semibold tracking-[0.14em] text-gray-900 uppercase dark:text-gray-100">
                Connect
              </h2>
              <div className="mt-3 flex items-center gap-2">
                <SocialIcon kind="mail" href={`mailto:${siteMetadata.email}`} />
                <SocialIcon kind="github" href={siteMetadata.github} />
                <SocialIcon kind="linkedin" href={siteMetadata.linkedin} />
                <SocialIcon kind="telegram" href={siteMetadata.telegram} />
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2 border-t border-gray-200 py-6 text-xs text-gray-500 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800 dark:text-gray-400">
          <p>
            © {new Date().getFullYear()} {siteMetadata.author}. All rights reserved.
          </p>
          <p>Built with Next.js, Contentlayer &amp; Tailwind CSS.</p>
        </div>
      </SectionContainer>
    </footer>
  )
}
