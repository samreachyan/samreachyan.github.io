/** @type {import("pliny/config").PlinyConfig } */

const siteMetadata = {
  title: 'Samreach Tech Blog',
  author: 'Samreach YAN',
  headerTitle: 'Samreach Tech Blog',
  description:
    'Discover expert tutorials on Spring Boot and microservices at our technology blog! Learn to build scalable, secure microservices with Spring Boot 3, Spring Cloud, and Docker, etc. Our in-depth guides cover the latest trends, boost your skills with practical code examples and stay ahead in the tech world!',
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
  // set to true if you want a navbar fixed to the top
  stickyNav: false,
  search: {
    provider: 'kbar',
    kbarConfig: {
      searchDocumentsPath: `${process.env.BASE_PATH || ''}/search.json`, // path to load documents to search
    },
  },
}

module.exports = siteMetadata
