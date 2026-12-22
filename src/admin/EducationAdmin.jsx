import { useEffect, useState } from 'react'
import { deleteRow, listTable, upsertRow } from '../services/admin.js'
import ImageUpload from './ImageUpload.jsx'

const blank = {
  institution: '',
  degree: '',
  field: '',
  start_date: '',
  end_date: '',
  description: '',
  certificate_path: '',
  is_public: true,
  sort_order: 0,
}

export default function EducationAdmin() {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')

  async function refresh() {
    setRows(await listTable('education'))
  }

  useEffect(() => {
    refresh().catch((err) => setError(err.message))
  }, [])

  async function save(event) {
    event.preventDefault()
    if (!form.institution.trim()) {
      setError('Institution is required.')
      return
    }
    try {
      const payload = {
        ...form,
        institution: form.institution.trim(),
        start_date: form.start_date || null,
        end_date: form.end_date || null,
        sort_order: Number(form.sort_order) || 0,
      }
      if (!payload.id) delete payload.id
      await upsertRow('education', payload)
      setForm(blank)
      setError('')
      await refresh()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <h1 className="font-display text-4xl">Education</h1>
      <form onSubmit={save} className="mt-8 grid gap-4 border border-line p-5 md:grid-cols-2">
        <Field label="Institution" value={form.institution} onChange={(institution) => setForm({ ...form, institution })} />
        <Field label="Degree" value={form.degree || ''} onChange={(degree) => setForm({ ...form, degree })} />
        <Field label="Field of study" value={form.field || ''} onChange={(field) => setForm({ ...form, field })} />
        <Field label="Start date" type="date" value={form.start_date || ''} onChange={(start_date) => setForm({ ...form, start_date })} />
        <Field label="End date" type="date" value={form.end_date || ''} onChange={(end_date) => setForm({ ...form, end_date })} />
        <ImageUpload bucket="certificates" folder="education" value={form.certificate_path} onUploaded={(certificate_path) => setForm({ ...form, certificate_path })} />
        <label className="text-sm md:col-span-2">
          Description
          <textarea value={form.description || ''} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-2 w-full border border-line bg-panel px-3 py-2" rows="4" />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.is_public} onChange={(event) => setForm({ ...form, is_public: event.target.checked })} />
          Public
        </label>
        <button type="submit" className="bg-brass px-4 py-2 text-sm text-on-accent">Save education</button>
      </form>
      {error && <p role="alert" className="mt-4 text-sm">{error}</p>}
      <ul className="mt-8 space-y-2">
        {rows.length === 0 && <li className="text-sm text-mist">No education records yet.</li>}
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between border border-line px-4 py-3 text-sm">
            <span>{row.institution}</span>
            <span className="flex gap-3">
              <button type="button" onClick={() => setForm({ ...row, start_date: row.start_date || '', end_date: row.end_date || '' })}>Edit</button>
              <button type="button" onClick={() => deleteRow('education', row.id).then(refresh).catch((err) => setError(err.message))}>Delete</button>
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
