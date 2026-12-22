import { Link } from 'react-router-dom'
import Seo from '../components/Seo.jsx'
import { usePreferences } from '../hooks/usePreferences.jsx'

export default function NotFound() {
  const { t } = usePreferences()
  return (
    <main className="site-shell mx-auto max-w-3xl px-5 py-24">
      <Seo title={t('notFoundTitle')} description={t('notFoundSeo')} path="/404" />
      <h1 className="display text-5xl font-bold">{t('notFoundTitle')}</h1>
      <p className="mt-4 text-mist">{t('notFoundBody')}</p>
      <Link to="/" className="mt-8 inline-block text-brass">{t('returnHome')}</Link>
    </main>
  )
}
