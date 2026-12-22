import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, Moon, Sun, X } from 'lucide-react'
import { useReducedMotion } from '../hooks/useReducedMotion.js'
import { usePreferences } from '../hooks/usePreferences.jsx'
import { homeHash } from '../lib/paths.js'

export default function Nav({ name }) {
  const [open, setOpen] = useState(false)
  const reducedMotion = useReducedMotion()
  const { t, theme, lang, toggleTheme, setLang } = usePreferences()
  const links = [
    [t('about'), '#about'],
    [t('work'), '#projects'],
    [t('skills'), '#skills'],
    [t('contact'), '#contact'],
  ]

  return (
    <header className="sticky top-0 z-40 px-4 pt-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-full border border-line bg-ink/70 px-3 py-3 shadow-[0_16px_50px_rgba(0,0,0,0.18)] backdrop-blur-xl sm:px-4">
        <Link to="/" className="flex min-w-0 items-center gap-3 text-paper" aria-label={name || t('home')}>
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brass text-sm font-bold text-on-accent">N</span>
          <span className="hidden truncate text-sm font-semibold sm:inline">{name || t('portfolio')}</span>
        </Link>
        <nav className="hidden items-center gap-6 lg:flex" aria-label={t('navPrimary')}>
          {links.map(([label, href]) => (
            <a key={href} href={homeHash(href)} className="text-sm font-medium text-mist transition hover:text-paper">
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <div className="lang-toggle" role="group" aria-label={t('language')}>
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>EN</button>
            <button type="button" aria-pressed={lang === 'so'} onClick={() => setLang('so')}>SO</button>
          </div>
          <button
            type="button"
            className="theme-toggle"
            aria-label={theme === 'dark' ? t('switchLight') : t('switchDark')}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <a href={homeHash('contact')} className="btn-primary hidden px-4 py-2 text-sm font-semibold lg:inline-flex">
            {t('workWithMe')}
          </a>
          <button
            type="button"
            className="grid h-10 w-10 place-items-center rounded-full border border-line lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t('closeMenu') : t('openMenu')}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            className="mx-auto mt-3 max-w-6xl rounded-3xl border border-line bg-panel/95 px-5 py-4 lg:hidden"
            aria-label={t('navMobile')}
            initial={reducedMotion ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
          >
            <ul className="flex flex-col gap-3">
              {links.map(([label, href]) => (
                <li key={href}>
                  <a href={homeHash(href)} className="block py-1 text-mist" onClick={() => setOpen(false)}>
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <a href={homeHash('contact')} className="block py-1 text-brass" onClick={() => setOpen(false)}>
                  {t('workWithMe')}
                </a>
              </li>
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
