'use client'

import { Dialog, DialogPanel, Transition, TransitionChild } from '@headlessui/react'
import { disableBodyScroll, enableBodyScroll, clearAllBodyScrollLocks } from 'body-scroll-lock'
import { Fragment, useState, useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import siteMetadata from '@/data/siteMetadata'
import headerNavLinks from '@/data/headerNavLinks'
import Logo from './Logo'
import Link from './Link'

const MobileNav = () => {
  const [navShow, setNavShow] = useState(false)
  const navRef = useRef<HTMLElement | null>(null)
  const pathname = usePathname()

  const onToggleNav = () => {
    setNavShow((status) => {
      if (status) {
        if (navRef.current) enableBodyScroll(navRef.current)
      } else {
        // Prevent scrolling
        if (navRef.current) disableBodyScroll(navRef.current)
      }
      return !status
    })
  }

  useEffect(() => {
    return clearAllBodyScrollLocks
  }, [])

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <>
      <button
        aria-label="Toggle Menu"
        onClick={onToggleNav}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 shadow-xs transition hover:border-gray-300 hover:text-gray-900 md:hidden dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300 dark:hover:border-gray-600 dark:hover:text-white"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-5 w-5"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
            clipRule="evenodd"
          />
        </svg>
      </button>
      <Transition appear show={navShow} as={Fragment} unmount={false}>
        <Dialog as="div" onClose={onToggleNav} unmount={false}>
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
            unmount={false}
          >
            <div className="fixed inset-0 z-60 bg-gray-950/40 backdrop-blur-sm" />
          </TransitionChild>

          <TransitionChild
            as={Fragment}
            enter="transition ease-in-out duration-300 transform"
            enterFrom="translate-x-full opacity-0"
            enterTo="translate-x-0 opacity-100"
            leave="transition ease-in duration-200 transform"
            leaveFrom="translate-x-0 opacity-100"
            leaveTo="translate-x-full opacity-0"
            unmount={false}
          >
            <DialogPanel className="fixed inset-y-0 right-0 z-70 flex h-full w-full max-w-sm flex-col bg-white shadow-2xl dark:bg-gray-950">
              <div className="flex h-16 items-center justify-between border-b border-gray-200 px-5 dark:border-gray-800">
                <span className="flex items-center gap-2.5">
                  <Logo className="h-6 w-auto" idPrefix="mobile" />
                  <span className="text-sm font-semibold tracking-tight text-gray-900 dark:text-white">
                    {siteMetadata.headerTitle}
                  </span>
                </span>
                <button
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
                  aria-label="Close menu"
                  onClick={onToggleNav}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                      clipRule="evenodd"
                    />
                  </svg>
                </button>
              </div>

              <nav
                ref={navRef}
                aria-label="Mobile navigation"
                className="flex-1 overflow-y-auto px-5 py-4"
              >
                {headerNavLinks.map((link) => {
                  const active = isActive(link.href)
                  return (
                    <Link
                      key={link.title}
                      href={link.href}
                      aria-current={active ? 'page' : undefined}
                      className={`flex items-center justify-between border-b border-gray-100 py-4 text-base font-medium transition last:border-b-0 dark:border-gray-800 ${
                        active
                          ? 'text-primary-700 dark:text-primary-400'
                          : 'hover:text-primary-700 dark:hover:text-primary-400 text-gray-800 dark:text-gray-200'
                      }`}
                      onClick={onToggleNav}
                    >
                      {link.title}
                      <span aria-hidden="true" className="text-gray-300 dark:text-gray-600">
                        &rarr;
                      </span>
                    </Link>
                  )
                })}
              </nav>

              <div className="border-t border-gray-200 px-5 py-5 text-xs leading-5 text-gray-500 dark:border-gray-800 dark:text-gray-400">
                {siteMetadata.author} · {siteMetadata.title}
              </div>
            </DialogPanel>
          </TransitionChild>
        </Dialog>
      </Transition>
    </>
  )
}

export default MobileNav
