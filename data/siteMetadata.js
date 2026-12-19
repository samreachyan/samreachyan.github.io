/** @type {import("pliny/config").PlinyConfig } */

const siteMetadata = {
  title: 'Samreach Tech Blog',
  author: 'Samreach YAN',
  headerTitle: 'Samreach Tech Blog',
  description:
    'Tutorials on Spring Boot, microservices, security, and enterprise API design — with working code you can use in production.',
  language: 'en-us',
  theme: 'system', // system, dark or light
  siteUrl: 'https://samreachyan.github.io',
  siteRepo: 'https://github.com/samreachyan/samreachyan.github.io',
  socialBanner: `${process.env.BASE_PATH || ''}/static/images/twitter-card.png`,
  email: 'samreachyan@gmail.com',
  github: 'https://github.com/samreachyan',
  linkedin: 'https://www.linkedin.com/in/samreachyan',
  telegram: 'https://t.me/samreachyan',
  locale: 'en-US',
  search: {
    provider: 'kbar',
    kbarConfig: {
      searchDocumentsPath: `${process.env.BASE_PATH || ''}/search.json`, // path to load documents to search
    },
  },
  comments: {
    provider: 'giscus',
    giscusConfig: {
      // Set up at https://giscus.app once GitHub Discussions is enabled on siteRepo,
      // then provide these as NEXT_PUBLIC_GISCUS_* build-time env vars (see README).
      // Comments render only once all four are present.
      repo: process.env.NEXT_PUBLIC_GISCUS_REPO || '',
      repositoryId: process.env.NEXT_PUBLIC_GISCUS_REPOSITORY_ID || '',
      category: process.env.NEXT_PUBLIC_GISCUS_CATEGORY || '',
      categoryId: process.env.NEXT_PUBLIC_GISCUS_CATEGORY_ID || '',
      mapping: 'pathname',
      reactions: '1',
      metadata: '0',
      theme: 'light',
      darkTheme: 'transparent_dark',
    },
  },
}

module.exports = siteMetadata
