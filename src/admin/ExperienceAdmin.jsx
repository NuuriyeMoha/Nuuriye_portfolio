import { useEffect, useState } from 'react'
import { deleteRow, listTable, upsertRow } from '../services/admin.js'

const blank = {
  kind: 'professional',
  title: '',
  organization: '',
  location: '',
  start_date: '',
  end_date: '',
  is_current: false,
  description: '',
  is_public: true,
  sort_order: 0,
}

export default function ExperienceAdmin() {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')

  async function refresh() {
    setRows(await listTable('experiences'))
  }

  useEffect(() => {
    refresh().catch((err) => setError(err.message))
  }, [])

  async function save(event) {
    event.preventDefault()
    if (!form.title.trim()) {
      setError('Title is required.')
      return
    }
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        start_date: form.start_date || null,
        end_date: form.is_current ? null : form.end_date || null,
        sort_order: Number(form.sort_order) || 0,
      }
      if (!payload.id) delete payload.id
      await upsertRow('experiences', payload)
      setForm(blank)
      setError('')
      await refresh()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <h1 className="font-display text-4xl">Experience</h1>
      <form onSubmit={save} className="mt-8 grid gap-4 border border-line p-5 md:grid-cols-2">
        <label className="text-sm">
          Kind
          <select value={form.kind} onChange={(event) => setForm({ ...form, kind: event.target.value })} className="mt-2 w-full border border-line bg-panel px-3 py-2">
            <option value="professional">Professional</option>
            <option value="internship">Internship</option>
            <option value="freelance">Freelance</option>
            <option value="achievement">Achievement</option>
          </select>
        </label>
        <Field label="Title" value={form.title} onChange={(title) => setForm({ ...form, title })} />
        <Field label="Organization" value={form.organization || ''} onChange={(organization) => setForm({ ...form, organization })} />
        <Field label="Location" value={form.location || ''} onChange={(location) => setForm({ ...form, location })} />
        <Field label="Start date" type="date" value={form.start_date || ''} onChange={(start_date) => setForm({ ...form, start_date })} />
        <Field label="End date" type="date" value={form.end_date || ''} onChange={(end_date) => setForm({ ...form, end_date })} />
        <label className="text-sm md:col-span-2">
          Description
          <textarea value={form.description || ''} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-2 w-full border border-line bg-panel px-3 py-2" rows="4" />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.is_current} onChange={(event) => setForm({ ...form, is_current: event.target.checked })} />
          Current
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.is_public} onChange={(event) => setForm({ ...form, is_public: event.target.checked })} />
          Public
        </label>
        <button type="submit" className="bg-brass px-4 py-2 text-sm text-on-accent">Save experience</button>
      </form>
      {error && <p role="alert" className="mt-4 text-sm">{error}</p>}
      <ul className="mt-8 space-y-2">
        {rows.length === 0 && <li className="text-sm text-mist">No experience records yet.</li>}
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between border border-line px-4 py-3 text-sm">
            <span>{row.title}</span>
            <span className="flex gap-3">
              <button type="button" onClick={() => setForm({ ...row, start_date: row.start_date || '', end_date: row.end_date || '' })}>Edit</button>
              <button type="button" onClick={() => deleteRow('experiences', row.id).then(refresh).catch((err) => setError(err.message))}>Delete</button>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <label className="text-sm">
      {label}
      <input type={type} value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full border border-line bg-panel px-3 py-2" />
    </label>
  )
}
