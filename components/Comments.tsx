'use client'

import { useTheme } from 'next-themes'
import { Comments as PlinyComments } from 'pliny/comments'
import siteMetadata from '@/data/siteMetadata'
import { isCommentsConfigured } from 'lib/comments'

interface Props {
  path: string
}

export default function Comments({ path }: Props) {
  const { resolvedTheme } = useTheme()
  const commentsConfig = siteMetadata.comments

  if (!commentsConfig || commentsConfig.provider !== 'giscus') return null
  const { giscusConfig } = commentsConfig

  if (!isCommentsConfigured()) {
    if (process.env.NODE_ENV === 'production') return null
    return (
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Comments are disabled: set the <code>NEXT_PUBLIC_GISCUS_*</code> environment variables (see
        README) once Giscus is configured on the repo.
      </p>
    )
  }

  return (
    <PlinyComments
      commentsConfig={{
        provider: 'giscus',
        giscusConfig: {
          ...giscusConfig,
          theme: resolvedTheme === 'dark' ? giscusConfig.darkTheme : giscusConfig.theme,
        },
      }}
      slug={path}
    />
  )
}
