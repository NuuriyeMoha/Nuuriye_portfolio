import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { translations } from '../lib/i18n.js'

const PreferencesContext = createContext(null)

function readStored(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback
  } catch {
    return fallback
  }
}

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(() => (readStored('theme', 'dark') === 'light' ? 'light' : 'dark'))
  const [lang, setLang] = useState(() => (readStored('lang', 'en') === 'so' ? 'so' : 'en'))

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', theme === 'light' ? '#f4f1ea' : '#07080c')
    try {
      localStorage.setItem('theme', theme)
    } catch {
      /* ignore storage failures */
    }
  }, [theme])

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem('lang', lang)
    } catch {
      /* ignore storage failures */
    }
  }, [lang])

  const value = useMemo(() => {
    const dictionary = translations[lang] || translations.en
    function t(key, vars) {
      let text = dictionary[key] || translations.en[key] || key
      if (vars) {
        Object.entries(vars).forEach(([name, replacement]) => {
          text = text.replace(`{${name}}`, replacement)
        })
      }
      return text
    }
    return {
      theme,
      lang,
      t,
      toggleTheme: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark')),
      setLang,
    }
  }, [theme, lang])

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>
}

export function usePreferences() {
  const value = useContext(PreferencesContext)
  if (!value) throw new Error('usePreferences must be used within PreferencesProvider')
  return value
}
