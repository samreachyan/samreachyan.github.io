import { Mail, Github, Linkedin, Telegram } from './icons'

const components = {
  mail: Mail,
  github: Github,
  linkedin: Linkedin,
  telegram: Telegram,
}

type SocialIconProps = {
  kind: keyof typeof components
  href: string | undefined
}

const SocialIcon = ({ kind, href }: SocialIconProps) => {
  if (
    !href ||
    (kind === 'mail' && !/^mailto:[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(href))
  )
    return null

  const SocialSvg = components[kind]

  return (
    <a
      className="hover:border-primary-300 hover:text-primary-700 dark:hover:border-primary-700 dark:hover:text-primary-400 inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-500 transition dark:border-gray-700 dark:bg-gray-900 dark:text-gray-400"
      target="_blank"
      rel="noopener noreferrer"
      href={href}
    >
      <span className="sr-only">{kind}</span>
      <SocialSvg className="h-4 w-4 fill-current" aria-hidden="true" />
    </a>
  )
}

export default SocialIcon
