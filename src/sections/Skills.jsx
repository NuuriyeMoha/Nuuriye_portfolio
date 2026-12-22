import Reveal from '../components/Reveal.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { usePreferences } from '../hooks/usePreferences.jsx'

const groups = ['frontend', 'backend', 'database', 'other']

export default function Skills({ skills }) {
  const { t } = usePreferences()
  if (!skills.length) return null

  return (
    <section id="skills" className="mx-auto max-w-6xl px-5 py-24">
      <Reveal>
        <SectionHeading kicker={t('skillsKicker')} title={t('skillsTitle')} id="skills-title" />
      </Reveal>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map((key, index) => {
          const label = t(key)
          const items = skills.filter((skill) => skill.category === key)
          if (!items.length) return null
          return (
            <Reveal key={key} delay={index * 0.08}>
              <div className="h-full rounded-[1.6rem] border border-line bg-panel/80 p-5 transition duration-300 hover:-translate-y-1 hover:border-brass/40">
                <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-brass">{label}</h3>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {items.map((skill) => (
                    <li key={skill.id} className="rounded-full bg-ink px-3 py-1.5 text-sm font-medium text-paper">
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          )
        })}
      </div>
    </section>
  )
}
