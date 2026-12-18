'use client'

import { usePathname } from 'next/navigation'
import siteMetadata from '@/data/siteMetadata'
import headerNavLinks from '@/data/headerNavLinks'
import Logo from './Logo'
import Link from './Link'
import MobileNav from './MobileNav'
import ThemeSwitch from './ThemeSwitch'
import SearchButton from './SearchButton'
import SectionContainer from './SectionContainer'

const Header = () => {
  const pathname = usePathname()
  const navLinks = headerNavLinks.filter((link) => link.href !== '/')
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200/80 bg-white/85 backdrop-blur-md dark:border-gray-800/80 dark:bg-gray-950/85">
      <SectionContainer>
        <div className="flex h-16 items-center justify-between gap-4">
          <Link
            href="/"
            aria-label={siteMetadata.headerTitle}
            className="group flex shrink-0 items-center gap-2.5"
          >
            <Logo idPrefix="header" />
            <span className="group-hover:text-primary-700 dark:group-hover:text-primary-400 text-[15px] font-semibold tracking-tight text-gray-900 transition-colors sm:text-base dark:text-white">
              {siteMetadata.headerTitle}
            </span>
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
              {navLinks.map((link) => {
                const active = isActive(link.href)
                return (
                  <Link
                    key={link.title}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    className={`relative rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      active
                        ? 'text-gray-900 dark:text-white'
                        : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
                    }`}
                  >
                    {link.title}
                    {active && (
                      <span
                        aria-hidden="true"
                        className="bg-primary-600 dark:bg-primary-400 absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full"
                      />
                    )}
                  </Link>
                )
              })}
            </nav>
            <SearchButton />
            <ThemeSwitch />
            <MobileNav />
          </div>
        </div>
      </SectionContainer>
    </header>
  )
}

export default Header
