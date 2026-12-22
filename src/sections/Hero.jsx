import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { publicAssetUrl } from '../lib/supabase.js'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { usePreferences } from '../hooks/usePreferences.jsx'
import { assetUrl } from '../lib/paths.js'

export default function Hero({ profile, skills = [] }) {
  const storedAvatar = profile?.avatar_path || ''
  const avatar = storedAvatar.includes('4b0a20cd-543d-4a48-9288-bd6dbb34077f')
    ? `${assetUrl('portrait.png')}?v=4`
    : publicAssetUrl('profile-images', storedAvatar)
  const reducedMotion = useReducedMotion()
  const { t } = usePreferences()
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const name = profile?.full_name || t('portfolio')
  const words = t('heroGreeting').split(' ')
  const marquee = skills.length ? [...skills, ...skills] : []

  function onMove(event) {
    if (reducedMotion) return
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    setTilt({ x: y * -8, y: x * 10 })
  }

  return (
    <section id="home" className="relative mx-auto flex min-h-[calc(100svh-5.75rem)] max-w-6xl flex-col justify-center px-5 pb-8 pt-8 md:pt-10">
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(17rem,0.85fr)] lg:gap-14">
        <div className="relative z-10">
          <motion.p
            className="hero-kicker text-xs font-semibold uppercase tracking-[0.28em]"
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {profile?.headline || t('developer')}
            {profile?.location ? ` · ${profile.location}` : ''}
          </motion.p>

          <h1 className="display mt-5 text-[clamp(2.35rem,5.2vw,4.5rem)] font-extrabold leading-[0.92] tracking-[-0.045em] text-paper">
            {words.map((word, index) => (
              <span key={word} className="block overflow-hidden">
                <motion.span
                  className="block"
                  initial={reducedMotion ? false : { y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.8, delay: 0.08 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.p
            className="mt-4 text-lg font-semibold text-paper md:text-xl"
            initial={reducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.28 }}
          >
            {name}
          </motion.p>

          {profile?.bio && (
            <motion.p
              className="mt-6 max-w-xl text-base leading-8 text-mist md:text-lg"
              initial={reducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.35 }}
            >
              {profile.bio}
            </motion.p>
          )}
          <motion.div
            className="mt-7 flex flex-wrap items-center gap-3"
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.48 }}
          >
            <a href="#projects" className="btn-primary inline-flex">
              {t('viewProjects')}
              <ArrowUpRight size={16} />
            </a>
            <a href="#contact" className="btn-ghost inline-flex">
              {t('contactMe')}
              <ArrowDownRight size={16} />
            </a>
          </motion.div>
        </div>

        {avatar && (
          <motion.div
            className="relative mx-auto w-full max-w-[18.5rem] sm:max-w-[21rem] lg:max-w-[23.5rem] lg:justify-self-end"
            initial={reducedMotion ? false : { opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onMouseMove={onMove}
            onMouseLeave={() => setTilt({ x: 0, y: 0 })}
            style={{ perspective: 900 }}
          >
            <div className="float-orb absolute -left-8 top-10 h-28 w-28 rounded-full bg-brass/20 blur-3xl" />
            <div className="float-orb absolute -right-6 bottom-16 h-36 w-36 rounded-full bg-[#5c7cff]/20 blur-3xl" />
            <motion.div
              className="portrait-frame relative overflow-hidden rounded-[1.8rem] border border-line bg-panel"
              animate={{ rotateX: tilt.x, rotateY: tilt.y }}
              transition={{ type: 'spring', stiffness: 120, damping: 16 }}
            >
              <img
                src={avatar}
                alt={profile?.full_name ? t('portraitOf', { name: profile.full_name }) : t('profilePortrait')}
                className="aspect-[4/5] w-full object-cover object-[center_18%]"
              />
            </motion.div>
          </motion.div>
        )}
      </div>

      {marquee.length > 0 && (
        <div className="marquee-mask mt-10 border-y border-line py-4">
          <div className="marquee items-center gap-8">
            {marquee.map((skill, index) => (
              <span key={`${skill.id}-${index}`} className="flex items-center gap-8">
                <span className="display text-sm font-semibold uppercase tracking-[0.22em] text-mist">
                  {skill.name}
                </span>
                <span className="h-1.5 w-1.5 rounded-full bg-brass/80" aria-hidden="true" />
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
