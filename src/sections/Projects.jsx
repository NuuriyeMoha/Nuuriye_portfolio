import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { publicAssetUrl } from '../lib/supabase.js'
import { usePreferences } from '../hooks/usePreferences.jsx'

export default function Projects({ projects }) {
  const { t } = usePreferences()
  if (!projects.length) return null

  return (
    <section id="projects" className="mx-auto max-w-6xl px-5 py-24">
      <Reveal>
        <SectionHeading kicker={t('projectsKicker')} title={t('projectsTitle')} id="projects-title" />
      </Reveal>
      <div className="grid gap-6">
        {projects.map((project, index) => {
          const cover = publicAssetUrl('project-images', project.cover_path)
          const featured = index === 0
          return (
            <Reveal key={project.id} delay={index * 0.06}>
              <article className={`group overflow-hidden rounded-[2rem] border border-line bg-panel/80 transition duration-500 hover:-translate-y-1 hover:border-brass/40 ${featured ? 'lg:grid lg:grid-cols-[1.1fr_0.9fr]' : 'md:grid md:grid-cols-[0.8fr_1.2fr]'}`}>
                {cover ? (
                  <img src={cover} alt="" className="h-full min-h-64 w-full object-cover transition duration-700 group-hover:scale-105" />
                ) : (
                  <div className="project-cover relative flex min-h-64 items-end overflow-hidden p-6">
                    <div className="project-cover-grid absolute inset-0 opacity-40" />
                    <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full bg-brass/20 blur-2xl transition duration-700 group-hover:scale-125" />
                    <p className="display relative text-7xl font-extrabold text-paper/15">{String(index + 1).padStart(2, '0')}</p>
                    <p className="absolute left-6 top-6 text-xs font-semibold uppercase tracking-[0.22em] text-brass">{project.category}</p>
                    <p className="display absolute bottom-6 right-6 max-w-[70%] text-right text-2xl font-bold text-paper/25">{project.title}</p>
                  </div>
                )}
                <div className="flex flex-col justify-between p-6 md:p-8">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brass">{project.category}</p>
                    <h3 className="display mt-3 text-3xl font-bold text-paper md:text-4xl">
                      <Link to={`/projects/${project.slug}`}>{project.title}</Link>
                    </h3>
                    <p className="mt-4 max-w-xl text-sm leading-7 text-mist md:text-base">{project.summary}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {(project.tech_stack || []).map((tech) => (
                        <li key={tech} className="rounded-full border border-line px-3 py-1 text-xs text-mist">
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-8 flex flex-wrap gap-4 text-sm font-semibold">
                    <Link to={`/projects/${project.slug}`} className="inline-flex items-center gap-1 text-brass">
                      {t('details')}
                      <ArrowUpRight size={15} />
                    </Link>
                    {project.live_url && (
                      <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="text-paper">
                        {t('liveDemo')}
                      </a>
                    )}
                    {project.github_url && (
                      <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="text-paper">
                        GitHub
                      </a>
                    )}
                  </div>
                </div>
              </article>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
