import { useEffect, useState } from 'react'
import { dashboardCounts } from '../services/admin.js'

export default function OverviewPage() {
  const [counts, setCounts] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    dashboardCounts()
      .then(setCounts)
      .catch((err) => setError(err.message))
  }, [])

  if (error) return <p role="alert" className="text-mist">{error}</p>
  if (!counts) return <p className="text-mist">Loading records…</p>

  const cards = [
    ['Projects', counts.projects],
    ['Published projects', counts.publishedProjects],
    ['Skills', counts.skills],
    ['Experience', counts.experiences],
    ['Education', counts.education],
    ['Messages', counts.contact_messages],
    ['Unread messages', counts.unreadMessages],
  ]

  return (
    <section>
      <h1 className="font-display text-4xl">Overview</h1>
      <p className="mt-2 text-sm text-mist">Counts come from the database. Nothing here is estimated.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value]) => (
          <article key={label} className="border border-line p-5">
            <p className="text-sm text-mist">{label}</p>
            <p className="mt-3 font-display text-4xl">{value}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
