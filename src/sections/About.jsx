import Reveal from '../components/Reveal.jsx'
import SectionHeading from '../components/SectionHeading.jsx'
import { usePreferences } from '../hooks/usePreferences.jsx'

export default function About({ profile }) {
  const { t } = usePreferences()
  if (!profile?.bio) return null
  return (
    <section id="about" className="mx-auto max-w-6xl px-5 py-24">
      <Reveal>
        <SectionHeading kicker={t('aboutKicker')} title={t('aboutTitle')} id="about-title" />
      </Reveal>
      <div className="grid gap-8 lg:grid-cols-[1.4fr_0.6fr]">
        <Reveal>
          <p className="max-w-3xl text-xl leading-9 text-mist md:text-2xl md:leading-10">{profile.bio}</p>
        </Reveal>
        <Reveal delay={0.1}>
          <dl className="grid gap-4">
            <div className="rounded-3xl border border-line bg-panel/80 p-5">
              <dt className="text-xs font-semibold uppercase tracking-[0.22em] text-brass">{t('role')}</dt>
              <dd className="display mt-3 text-2xl font-bold text-paper">{profile.headline || t('developer')}</dd>
            </div>
            {profile.location && (
              <div className="rounded-3xl border border-line bg-panel/80 p-5">
                <dt className="text-xs font-semibold uppercase tracking-[0.22em] text-brass">{t('basedIn')}</dt>
                <dd className="display mt-3 text-2xl font-bold text-paper">{profile.location}</dd>
              </div>
            )}
          </dl>
        </Reveal>
      </div>
    </section>
  )
}
