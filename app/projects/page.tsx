import projectsData from '@/data/projectsData'
import Card from '@/components/Card'
import PageHeader from '@/components/PageHeader'
import { genPageMetadata } from 'app/seo'

export const metadata = genPageMetadata({ title: 'Projects' })

export default function Projects() {
  return (
    <div className="pb-16">
      <PageHeader
        eyebrow="Work"
        title="Projects"
        description="Open-source work and the article series behind this site."
      />
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {projectsData.map((project) => (
          <Card
            key={project.title}
            title={project.title}
            description={project.description}
            imgSrc={project.imgSrc}
            href={project.href}
          />
        ))}
      </div>
    </div>
  )
}
