import { Link } from 'react-router-dom'
import { usePreferences } from '../hooks/usePreferences.jsx'
import { WHATSAPP_DISPLAY, WHATSAPP_URL } from '../lib/contactInfo.js'
import { homeHash } from '../lib/paths.js'

export default function Footer({ profile, socials = [], projects = [] }) {
  const { t } = usePreferences()
  const name = profile?.full_name || t('portfolio')
  const pageLinks = [
    [t('home'), homeHash('home')],
    [t('about'), homeHash('about')],
    [t('work'), homeHash('projects')],
    [t('skills'), homeHash('skills')],
    [t('contact'), homeHash('contact')],
  ]

  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="display text-2xl font-bold text-paper">{name}</p>
          {profile?.headline && <p className="mt-2 text-sm text-brass">{profile.headline}</p>}
          {profile?.bio && <p className="mt-4 max-w-sm text-sm leading-7 text-mist">{profile.bio}</p>}
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brass">{t('footerPages')}</p>
          <ul className="mt-4 space-y-2 text-sm">
            {pageLinks.map(([label, href]) => (
              <li key={href}>
                <a href={href} className="text-mist transition hover:text-paper">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brass">{t('footerProjects')}</p>
          <ul className="mt-4 space-y-2 text-sm">
            {projects.map((project) => (
              <li key={project.id || project.slug}>
                <Link to={`/projects/${project.slug}`} className="text-mist transition hover:text-paper">
                  {project.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brass">{t('footerInfo')}</p>
          <ul className="mt-4 space-y-3 text-sm text-mist">
            {profile?.location && (
              <li>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper">{t('footerAddress')}</p>
                <p className="mt-1">{profile.location}</p>
              </li>
            )}
            {profile?.phone && (
              <li>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper">{t('footerPhone')}</p>
                <a className="mt-1 inline-block hover:text-paper" href={`tel:${profile.phone.replace(/\s+/g, '')}`}>
                  {profile.phone}
                </a>
              </li>
            )}
            <li>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper">{t('footerWhatsapp')}</p>
              <a className="mt-1 inline-block hover:text-paper" href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                {WHATSAPP_DISPLAY}
              </a>
            </li>
            {profile?.email_public && (
              <li>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper">{t('footerEmail')}</p>
                <a className="mt-1 inline-block hover:text-paper" href={`mailto:${profile.email_public}`}>
                  {profile.email_public}
                </a>
              </li>
            )}
          </ul>
          {socials.length > 0 && (
            <>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.22em] text-brass">{t('footerConnect')}</p>
              <ul className="mt-4 flex flex-wrap gap-3 text-sm">
                {socials.map((link) => (
                  <li key={link.id}>
                    <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-mist transition hover:text-paper">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-5 text-sm text-mist">
          © {new Date().getFullYear()} {name}
        </p>
      </div>
    </footer>
  )
}
