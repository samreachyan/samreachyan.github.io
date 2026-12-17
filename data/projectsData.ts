interface Project {
  title: string
  description: string
  href?: string
  imgSrc?: string
}

const projectsData: Project[] = [
  {
    title: 'Samreach Tech Blog',
    description: `Source code for this blog — Next.js 15, Contentlayer, Tailwind CSS, kbar search, and
    RSS feeds, statically exported to GitHub Pages.`,
    href: 'https://github.com/samreachyan/samreachyan.github.io',
  },
  {
    title: 'Enterprise API Design Series',
    description: `A four-part guide to enterprise API standards: core principles, a banking microservices
    reference architecture, a production Spring Boot template, and a security add-on.`,
    href: '/blog/architecture/1-api-design-concept',
  },
  {
    title: 'Enterprise Banking Microservices Architecture',
    description: `Reference architecture for secure, cloud-native banking microservices with an API gateway,
    Keycloak IAM, HashiCorp Vault, Redis, Kafka, and zero-trust security.`,
    href: '/blog/architecture/2-enterprise-banking-microservices-architecture',
  },
  {
    title: 'Spring Boot API Design Template',
    description: `Production-grade Spring Boot API template with JDK 21, i18n, cursor pagination, global
    exception handling, and OpenAPI documentation.`,
    href: '/blog/architecture/3-spring-boot-api-design-template',
  },
  {
    title: 'Spring Boot Developer Roadmap',
    description: `A structured path from Java fundamentals to Spring Boot, microservices, reactive
    programming, and cloud-native development.`,
    href: '/blog/spring-boot/0-road-map-spring-boot-developer',
  },
]

export default projectsData
