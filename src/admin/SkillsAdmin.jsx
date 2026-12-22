import { useEffect, useState } from 'react'
import { deleteRow, listTable, upsertRow } from '../services/admin.js'

const blank = { name: '', category: 'frontend', sort_order: 0, is_public: true }

export default function SkillsAdmin() {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')

  async function refresh() {
    setRows(await listTable('skills'))
  }

  useEffect(() => {
    refresh().catch((err) => setError(err.message))
  }, [])

  async function save(event) {
    event.preventDefault()
    if (!form.name.trim()) {
      setError('Skill name is required.')
      return
    }
    try {
      const payload = { ...form, name: form.name.trim(), sort_order: Number(form.sort_order) || 0 }
      if (!payload.id) delete payload.id
      await upsertRow('skills', payload)
      setForm(blank)
      setError('')
      await refresh()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <h1 className="font-display text-4xl">Skills</h1>
      <form onSubmit={save} className="mt-8 grid gap-4 border border-line p-5 md:grid-cols-2">
        <label className="text-sm">
          Name
          <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="mt-2 w-full border border-line bg-panel px-3 py-2" />
        </label>
        <label className="text-sm">
          Category
          <select value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })} className="mt-2 w-full border border-line bg-panel px-3 py-2">
            <option value="frontend">Frontend</option>
            <option value="backend">Backend</option>
            <option value="database">Database</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.is_public} onChange={(event) => setForm({ ...form, is_public: event.target.checked })} />
          Public
        </label>
        <button type="submit" className="bg-brass px-4 py-2 text-sm text-on-accent">Save skill</button>
      </form>
      {error && <p role="alert" className="mt-4 text-sm">{error}</p>}
      <ul className="mt-8 space-y-2">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between border border-line px-4 py-3 text-sm">
            <span>{row.name} · {row.category}{row.is_public ? '' : ' · hidden'}</span>
            <span className="flex gap-3">
              <button type="button" onClick={() => setForm(row)}>Edit</button>
              <button type="button" onClick={() => deleteRow('skills', row.id).then(refresh).catch((err) => setError(err.message))}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
