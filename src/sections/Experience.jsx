import SectionHeading from '../components/SectionHeading.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { usePreferences } from '../hooks/usePreferences.jsx'

function formatRange(item, presentLabel) {
  const start = item.start_date ? item.start_date.slice(0, 7) : ''
  const end = item.is_current ? presentLabel : item.end_date ? item.end_date.slice(0, 7) : ''
  return [start, end].filter(Boolean).join(' — ')
}

export default function Experience({ experiences }) {
  const { t } = usePreferences()
  return (
    <section id="experience" className="mx-auto max-w-6xl px-5 py-24">
      <SectionHeading kicker={t('experienceKicker')} title={t('experienceTitle')} id="experience-title" />
      {experiences.length === 0 ? (
        <EmptyState>{t('experienceEmpty')}</EmptyState>
      ) : (
        <ol className="space-y-8">
          {experiences.map((item) => (
            <li key={item.id} className="grid gap-3 border-t border-line pt-6 md:grid-cols-[180px_1fr]">
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-mist">{formatRange(item, t('present'))}</p>
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-brass">{item.kind}</p>
                <h3 className="display mt-2 text-2xl font-bold">{item.title}</h3>
                <p className="mt-1 text-sm text-mist">
                  {[item.organization, item.location].filter(Boolean).join(' · ')}
                </p>
                {item.description && <p className="mt-3 max-w-2xl text-mist">{item.description}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
