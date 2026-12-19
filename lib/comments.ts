import siteMetadata from '@/data/siteMetadata'

export function isCommentsConfigured(): boolean {
  const config = siteMetadata.comments
  if (!config || config.provider !== 'giscus') return false
  const { repo, repositoryId, category, categoryId } = config.giscusConfig
  return Boolean(repo && repositoryId && category && categoryId)
}
