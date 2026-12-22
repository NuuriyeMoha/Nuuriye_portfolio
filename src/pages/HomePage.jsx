import { useEffect } from 'react'
import DotGrid from '../components/DotGrid.jsx'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import Seo from '../components/Seo.jsx'
import StatusBanner from '../components/StatusBanner.jsx'
import Hero from '../sections/Hero.jsx'
import About from '../sections/About.jsx'
import Skills from '../sections/Skills.jsx'
import Projects from '../sections/Projects.jsx'
import Experience from '../sections/Experience.jsx'
import Education from '../sections/Education.jsx'
import Contact from '../sections/Contact.jsx'
import { usePortfolio } from '../hooks/usePortfolio.js'
import { usePreferences } from '../hooks/usePreferences.jsx'
import { localizeProfile, localizeProject } from '../lib/i18n.js'

export default function HomePage() {
  const { loading, error, data } = usePortfolio()
  const { t, lang } = usePreferences()
  const profile = localizeProfile(data?.profile, lang)
  const projects = (data?.projects || []).map((project) => localizeProject(project, lang))
  const title = profile?.full_name ? `${profile.full_name} · ${t('portfolio')}` : t('portfolio')
  const description = profile?.headline || profile?.bio || t('siteDescription')

  useEffect(() => {
    if (loading) return undefined
    const id = window.location.hash.replace('#', '')
    if (!id) return undefined
    const frame = window.requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView()
    })
    return () => window.cancelAnimationFrame(frame)
  }, [loading])

  return (
    <div className="site-shell">
      <Seo title={title} description={description.slice(0, 160)} path="/" />
      <a className="skip-link" href="#main">{t('skip')}</a>
      <DotGrid />
      <Nav name={profile?.full_name} />
      {error && <StatusBanner configured error={error} />}
      <main id="main">
        {loading ? (
          <p className="mx-auto max-w-6xl px-5 py-24 text-mist">{t('loadingPortfolio')}</p>
        ) : (
          <>
            <Hero profile={profile} skills={data?.skills || []} />
            <About profile={profile} />
            <Projects projects={projects} />
            <Skills skills={data?.skills || []} />
            {(data?.experiences || []).length > 0 && <Experience experiences={data.experiences} />}
            {(data?.education || []).length > 0 && <Education education={data.education} />}
            <Contact profile={profile} socials={data?.socials || []} configured={data?.configured} />
          </>
        )}
      </main>
      <Footer profile={profile} socials={data?.socials || []} projects={projects} />
    </div>
  )
}
