import { useEffect, useState } from 'react'
import { listTable, upsertRow } from '../services/admin.js'

export default function SettingsAdmin() {
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    listTable('site_settings', 'key')
      .then(setRows)
      .catch((err) => setError(err.message))
  }, [])

  async function save(row) {
    try {
      await upsertRow('site_settings', row)
      setNotice('Setting saved.')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <h1 className="font-display text-4xl">Settings</h1>
      <p className="mt-2 text-sm text-mist">Public settings can be read by the site. Private settings stay admin-only.</p>
      {error && <p role="alert" className="mt-4 text-sm">{error}</p>}
      {notice && <p className="mt-4 text-sm text-mist">{notice}</p>}
      <ul className="mt-8 space-y-4">
        {rows.length === 0 && <li className="text-sm text-mist">No settings rows yet. Apply the seed migration.</li>}
        {rows.map((row, index) => (
          <li key={row.id} className="border border-line p-4">
            <p className="font-mono text-xs text-brass">{row.key}</p>
            <textarea
              value={typeof row.value === 'string' ? row.value : JSON.stringify(row.value)}
              onChange={(event) => {
                const next = [...rows]
                next[index] = { ...row, value: event.target.value }
                setRows(next)
              }}
              className="mt-3 w-full border border-line bg-panel px-3 py-2 text-sm"
              rows="3"
            />
            <label className="mt-3 flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(row.is_public)}
                onChange={(event) => {
                  const next = [...rows]
                  next[index] = { ...row, is_public: event.target.checked }
                  setRows(next)
                }}
              />
              Public
            </label>
            <button type="button" onClick={() => save(rows[index])} className="mt-3 bg-brass px-4 py-2 text-sm text-on-accent">
              Save
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
