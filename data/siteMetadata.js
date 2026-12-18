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
}

module.exports = siteMetadata
