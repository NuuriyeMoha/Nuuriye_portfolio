import SectionHeading from '../components/SectionHeading.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { publicAssetUrl } from '../lib/supabase.js'
import { usePreferences } from '../hooks/usePreferences.jsx'

export default function Education({ education }) {
  const { t } = usePreferences()
  return (
    <section id="education" className="mx-auto max-w-6xl px-5 py-24">
      <SectionHeading kicker={t('educationKicker')} title={t('educationTitle')} id="education-title" />
      {education.length === 0 ? (
        <EmptyState>{t('educationEmpty')}</EmptyState>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2">
          {education.map((item) => {
            const certificate = publicAssetUrl('certificates', item.certificate_path)
            return (
              <li key={item.id} className="rounded-[1.6rem] border border-line bg-panel/80 p-5">
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-mist">
                  {[item.start_date?.slice(0, 4), item.end_date?.slice(0, 4)].filter(Boolean).join(' — ')}
                </p>
                <h3 className="display mt-3 text-2xl font-bold">{item.institution}</h3>
                <p className="mt-2 text-mist">
                  {[item.degree, item.field].filter(Boolean).join(', ')}
                </p>
                {item.description && <p className="mt-3 text-sm text-mist">{item.description}</p>}
                {certificate && (
                  <a href={certificate} className="mt-4 inline-block text-sm text-brass" target="_blank" rel="noopener noreferrer">
                    {t('viewCertificate')}
                  </a>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
