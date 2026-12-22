import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import DotGrid from '../components/DotGrid.jsx'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Seo from '../components/Seo.jsx'
import { fetchPublishedProject } from '../services/portfolio.js'
import { publicAssetUrl } from '../lib/supabase.js'
import { usePortfolio } from '../hooks/usePortfolio.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { usePreferences } from '../hooks/usePreferences.jsx'
import { localizeProfile, localizeProject } from '../lib/i18n.js'

export default function ProjectPage() {
  const { slug } = useParams()
  const { data } = usePortfolio()
  const reducedMotion = useReducedMotion()
  const { t, lang } = usePreferences()
  const profile = localizeProfile(data?.profile, lang)
  const projects = (data?.projects || []).map((item) => localizeProject(item, lang))
  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const localized = localizeProject(project, lang)

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchPublishedProject(slug)
      .then((data) => {
        if (active) setProject(data)
      })
      .catch((err) => {
        if (active) setError(err.message || t('projectLoadError'))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [slug, t])

  const cover = publicAssetUrl('project-images', localized?.cover_path)

  return (
    <div className="site-shell">
      <Seo
        title={localized ? `${localized.title} · ${t('portfolio')}` : t('portfolio')}
        description={localized?.summary || t('projectFallback')}
        path={`/projects/${slug}`}
      />
      <DotGrid />
      <Nav name={profile?.full_name} />
      <main id="main" className="mx-auto max-w-4xl px-5 py-16">
        <Link to="/#projects" className="text-sm text-mist">{t('backToProjects')}</Link>
        {loading && <p className="mt-10 text-mist">{t('loadingProject')}</p>}
        {error && <p className="mt-10 text-mist" role="alert">{error}</p>}
        {!loading && !error && !project && (
          <p className="mt-10 text-mist">{t('projectMissing')}</p>
        )}
        {localized && (
          <motion.article
            className="mt-8"
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brass">{localized.category}</p>
            <h1 className="display mt-4 text-5xl font-extrabold tracking-tight md:text-6xl">{localized.title}</h1>
            <p className="mt-5 text-lg text-mist">{localized.summary}</p>
            {cover && <img src={cover} alt="" className="mt-8 w-full rounded-[1.6rem] object-cover" />}
            {localized.description && (
              <p className="mt-8 whitespace-pre-line leading-8 text-mist">{localized.description}</p>
            )}
            <ul className="mt-6 flex flex-wrap gap-2">
              {(localized.tech_stack || []).map((tech) => (
                <li key={tech} className="rounded-full border border-line px-3 py-1 text-sm text-mist">{tech}</li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-4">
              {localized.live_url && (
                <a href={localized.live_url} className="rounded-full bg-brass px-4 py-2 text-sm font-semibold text-on-accent" target="_blank" rel="noopener noreferrer">
                  {t('liveDemo')}
                </a>
              )}
              {localized.github_url && (
                <a href={localized.github_url} className="rounded-full border border-line px-4 py-2 text-sm font-semibold" target="_blank" rel="noopener noreferrer">
                  GitHub
                </a>
              )}
            </div>
          </motion.article>
        )}
      </main>
      <Footer profile={profile} socials={data?.socials || []} projects={projects} />
    </div>
  )
}
