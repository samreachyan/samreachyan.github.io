import { allCoreContent, sortPosts } from 'pliny/utils/contentlayer'
import { allBlogs } from 'contentlayer/generated'
import { isPublishedPost } from 'lib/published'
import { genPageMetadata } from 'app/seo'
import BookmarksView from '@/components/BookmarksView'

export const metadata = genPageMetadata({
  title: 'Bookmarks',
  description: 'Articles you saved to read later.',
  robots: { index: false, follow: true },
})

export default async function BookmarksPage() {
  const posts = allCoreContent(sortPosts(allBlogs.filter(isPublishedPost)))

  return <BookmarksView allPosts={posts} />
}
