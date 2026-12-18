import { ReactNode } from 'react'

interface Props {
  children: ReactNode
}

export default function PageTitle({ children }: Props) {
  return (
    <h1 className="text-3xl leading-tight font-bold tracking-tight text-balance text-gray-900 sm:text-4xl lg:text-5xl dark:text-white">
      {children}
    </h1>
  )
}
