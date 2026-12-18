import { ReactNode } from 'react'
import PageTitle from './PageTitle'

interface Props {
  eyebrow?: string
  title: string
  description?: ReactNode
  children?: ReactNode
}

export default function PageHeader({ eyebrow, title, description, children }: Props) {
  return (
    <header className="border-b border-gray-200 pt-12 pb-8 dark:border-gray-800">
      {eyebrow && (
        <p className="text-primary-700 dark:text-primary-400 text-xs font-semibold tracking-[0.18em] uppercase">
          {eyebrow}
        </p>
      )}
      <div className={eyebrow ? 'mt-3' : ''}>
        <PageTitle>{title}</PageTitle>
      </div>
      {description && (
        <p className="mt-4 max-w-2xl text-base leading-7 text-gray-600 dark:text-gray-400">
          {description}
        </p>
      )}
      {children}
    </header>
  )
}
