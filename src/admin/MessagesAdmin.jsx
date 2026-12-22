import { useEffect, useState } from 'react'
import { deleteRow, listTable, updateRow } from '../services/admin.js'

export default function MessagesAdmin() {
  const [rows, setRows] = useState([])
  const [error, setError] = useState('')
  const [openId, setOpenId] = useState(null)

  async function refresh() {
    setRows(await listTable('contact_messages', 'created_at', false))
  }

  useEffect(() => {
    refresh().catch((err) => setError(err.message))
  }, [])

  async function mark(row, status) {
    try {
      await updateRow('contact_messages', row.id, { status })
      await refresh()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <h1 className="font-display text-4xl">Messages</h1>
      <p className="mt-2 text-sm text-mist">Flagged messages stay here for review. Nothing is published from this inbox.</p>
      {error && <p role="alert" className="mt-4 text-sm">{error}</p>}
      <ul className="mt-8 space-y-3">
        {rows.length === 0 && <li className="text-sm text-mist">No messages yet.</li>}
        {rows.map((row) => (
          <li key={row.id} className="border border-line p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p>{row.subject}</p>
                <p className="text-sm text-mist">{row.name} · {row.email} · {row.status}</p>
                {row.flagged && <p className="mt-1 text-sm text-brass">Flagged: {row.flag_reason}</p>}
              </div>
              <div className="flex gap-3 text-sm">
                <button type="button" onClick={() => setOpenId(openId === row.id ? null : row.id)}>
                  {openId === row.id ? 'Hide' : 'Read'}
                </button>
                <button type="button" onClick={() => mark(row, 'read')}>Mark read</button>
                <button type="button" onClick={() => mark(row, 'archived')}>Archive</button>
                <button type="button" onClick={() => deleteRow('contact_messages', row.id).then(refresh).catch((err) => setError(err.message))}>Delete</button>
              </div>
            </div>
            {openId === row.id && <p className="mt-4 whitespace-pre-line text-sm text-mist">{row.message}</p>}
          </li>
        ))}
      </ul>
    </section>
  )
}
