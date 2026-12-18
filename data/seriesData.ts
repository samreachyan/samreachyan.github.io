export interface Series {
  title: string
  description: string
  href: string
  /** Path prefix used to count the articles in the series. */
  prefix: string
}

const seriesData: Series[] = [
  {
    title: 'Enterprise API Design',
    description:
      'Build APIs the way banks do: response standards, a microservices reference architecture, a production Spring Boot template, and a security add-on.',
    href: '/blog/architecture/1-api-design-concept',
    prefix: 'architecture/',
  },
  {
    title: 'Spring Boot, Zero to Advanced',
    description:
      'A structured path from Java fundamentals and Spring Core to REST APIs, Security, WebFlux, and cloud-native deployment.',
    href: '/blog/spring-boot/0-road-map-spring-boot-developer',
    prefix: 'spring-boot/',
  },
]

export default seriesData
