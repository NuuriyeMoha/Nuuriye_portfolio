import { usePreferences } from '../hooks/usePreferences.jsx'

export default function StatusBanner({ configured, error }) {
  const { t } = usePreferences()
  if (configured && !error) return null
  return (
    <div className="border-b border-line bg-panel px-5 py-3 text-sm text-mist" role="status">
      {error ? error : t('supabaseMissing')}
    </div>
  )
}
