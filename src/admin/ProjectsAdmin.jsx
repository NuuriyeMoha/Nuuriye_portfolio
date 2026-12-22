import { useEffect, useState } from 'react'
import { deleteRow, listTable, updateRow, upsertRow } from '../services/admin.js'
import { isSafeHttpUrl } from '../lib/validation.js'
import ImageUpload from './ImageUpload.jsx'

const blank = {
  title: '',
  slug: '',
  summary: '',
  description: '',
  cover_path: '',
  tech_stack: '',
  category: '',
  live_url: '',
  github_url: '',
  featured: false,
  status: 'draft',
  sort_order: 0,
}

export default function ProjectsAdmin() {
  const [rows, setRows] = useState([])
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function refresh() {
    setRows(await listTable('projects'))
  }

  useEffect(() => {
    refresh().catch((err) => setError(err.message))
  }, [])

  function edit(row) {
    setForm({ ...row, tech_stack: (row.tech_stack || []).join(', ') })
    setNotice('')
  }

  async function save(event) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!form.title.trim() || !form.slug.trim()) {
      setError('Title and slug are required.')
      return
    }
    if (!isSafeHttpUrl(form.live_url) || !isSafeHttpUrl(form.github_url)) {
      setError('Links must be http or https URLs.')
      return
    }
    const payload = {
      ...form,
      title: form.title.trim(),
      slug: form.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-'),
      tech_stack: form.tech_stack.split(',').map((item) => item.trim()).filter(Boolean),
      sort_order: Number(form.sort_order) || 0,
    }
    if (!payload.id) delete payload.id
    try {
      await upsertRow('projects', payload)
      setForm(blank)
      setNotice('Project saved.')
      await refresh()
    } catch (err) {
      setError(err.message)
    }
  }

  async function toggle(row) {
    try {
      await updateRow('projects', row.id, { status: row.status === 'published' ? 'draft' : 'published' })
      await refresh()
    } catch (err) {
      setError(err.message)
    }
  }

  async function remove(row) {
    if (!window.confirm(`Delete ${row.title}?`)) return
    try {
      await deleteRow('projects', row.id)
      await refresh()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section>
      <h1 className="font-display text-4xl">Projects</h1>
      <form onSubmit={save} className="mt-8 grid gap-4 border border-line p-5 md:grid-cols-2">
        <Input label="Title" value={form.title} onChange={(title) => setForm({ ...form, title })} />
        <Input label="Slug" value={form.slug} onChange={(slug) => setForm({ ...form, slug })} />
        <Input label="Category" value={form.category} onChange={(category) => setForm({ ...form, category })} />
        <Input label="Tech stack" value={form.tech_stack} onChange={(tech_stack) => setForm({ ...form, tech_stack })} />
        <Input label="Live URL" value={form.live_url || ''} onChange={(live_url) => setForm({ ...form, live_url })} />
        <Input label="GitHub URL" value={form.github_url || ''} onChange={(github_url) => setForm({ ...form, github_url })} />
        <label className="text-sm md:col-span-2">
          Summary
          <textarea value={form.summary || ''} onChange={(event) => setForm({ ...form, summary: event.target.value })} className="mt-2 w-full border border-line bg-panel px-3 py-2 text-paper" rows="3" />
        </label>
        <label className="text-sm md:col-span-2">
          Description
          <textarea value={form.description || ''} onChange={(event) => setForm({ ...form, description: event.target.value })} className="mt-2 w-full border border-line bg-panel px-3 py-2 text-paper" rows="5" />
        </label>
        <ImageUpload bucket="project-images" folder="covers" value={form.cover_path} onUploaded={(cover_path) => setForm({ ...form, cover_path })} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(form.featured)} onChange={(event) => setForm({ ...form, featured: event.target.checked })} />
          Featured
        </label>
        <div className="md:col-span-2">
          <button type="submit" className="bg-brass px-4 py-2 text-sm text-on-accent">Save project</button>
        </div>
      </form>
      {error && <p role="alert" className="mt-4 text-sm text-brass-soft">{error}</p>}
      {notice && <p className="mt-4 text-sm text-mist">{notice}</p>}
      <ul className="mt-8 space-y-3">
        {rows.length === 0 && <li className="text-sm text-mist">No projects yet.</li>}
        {rows.map((row) => (
          <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 border border-line p-4">
            <div>
              <p>{row.title}</p>
              <p className="text-xs text-mist">{row.status}{row.featured ? ' · featured' : ''}</p>
            </div>
            <div className="flex gap-3 text-sm">
              <button type="button" onClick={() => edit(row)}>Edit</button>
              <button type="button" onClick={() => toggle(row)}>{row.status === 'published' ? 'Unpublish' : 'Publish'}</button>
              <button type="button" onClick={() => remove(row)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Input({ label, value, onChange }) {
  return (
    <label className="text-sm">
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full border border-line bg-panel px-3 py-2 text-paper" />
    </label>
  )
}
