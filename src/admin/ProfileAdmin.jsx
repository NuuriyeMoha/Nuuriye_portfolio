import { useEffect, useState } from 'react'
import { listTable, upsertRow } from '../services/admin.js'
import { isSafeHttpUrl } from '../lib/validation.js'
import ImageUpload from './ImageUpload.jsx'

export default function ProfileAdmin() {
  const [profile, setProfile] = useState(null)
  const [socials, setSocials] = useState([])
  const [link, setLink] = useState({ label: '', url: '' })
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  async function refresh() {
    const profiles = await listTable('profiles', 'created_at')
    setProfile(profiles[0] || {
      full_name: '',
      headline: '',
      bio: '',
      location: '',
      email_public: '',
      phone: '',
      avatar_path: '',
      is_public: true,
    })
    setSocials(await listTable('social_links'))
  }

  useEffect(() => {
    refresh().catch((err) => setError(err.message))
  }, [])

  async function saveProfile(event) {
    event.preventDefault()
    setError('')
    try {
      const saved = await upsertRow('profiles', profile)
      setProfile(saved)
      setNotice('Profile saved.')
    } catch (err) {
      setError(err.message)
    }
  }

  async function addLink(event) {
    event.preventDefault()
    if (!link.label.trim() || !isSafeHttpUrl(link.url) || !link.url) {
      setError('Enter a label and an http or https URL.')
      return
    }
    try {
      await upsertRow('social_links', { label: link.label.trim(), url: link.url.trim(), is_public: true, sort_order: socials.length })
      setLink({ label: '', url: '' })
      await refresh()
    } catch (err) {
      setError(err.message)
    }
  }

  if (!profile) return <p className="text-mist">Loading profile…</p>

  return (
    <section>
      <h1 className="font-display text-4xl">Profile</h1>
      <form onSubmit={saveProfile} className="mt-8 grid gap-4 border border-line p-5">
        <Field label="Full name" value={profile.full_name || ''} onChange={(full_name) => setProfile({ ...profile, full_name })} />
        <Field label="Headline" value={profile.headline || ''} onChange={(headline) => setProfile({ ...profile, headline })} />
        <Field label="Location" value={profile.location || ''} onChange={(location) => setProfile({ ...profile, location })} />
        <Field label="Public email" value={profile.email_public || ''} onChange={(email_public) => setProfile({ ...profile, email_public })} />
        <Field label="Phone" value={profile.phone || ''} onChange={(phone) => setProfile({ ...profile, phone })} />
        <label className="text-sm">
          Biography
          <textarea value={profile.bio || ''} onChange={(event) => setProfile({ ...profile, bio: event.target.value })} className="mt-2 w-full border border-line bg-panel px-3 py-2" rows="6" />
        </label>
        <ImageUpload bucket="profile-images" folder="avatars" value={profile.avatar_path} onUploaded={(avatar_path) => setProfile({ ...profile, avatar_path })} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={Boolean(profile.is_public)} onChange={(event) => setProfile({ ...profile, is_public: event.target.checked })} />
          Public profile
        </label>
        <button type="submit" className="w-fit bg-brass px-4 py-2 text-sm text-on-accent">Save profile</button>
      </form>

      <h2 className="mt-10 font-display text-3xl">Social links</h2>
      <form onSubmit={addLink} className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]">
        <input value={link.label} onChange={(event) => setLink({ ...link, label: event.target.value })} placeholder="Label" className="border border-line bg-panel px-3 py-2" />
        <input value={link.url} onChange={(event) => setLink({ ...link, url: event.target.value })} placeholder="https://" className="border border-line bg-panel px-3 py-2" />
        <button type="submit" className="border border-line px-4 py-2 text-sm">Add link</button>
      </form>
      <ul className="mt-4 space-y-2">
        {socials.map((item) => (
          <li key={item.id} className="flex justify-between border border-line px-4 py-3 text-sm">
            <span>{item.label}</span>
            <button
              type="button"
              onClick={() => import('../services/admin.js').then(({ deleteRow }) => deleteRow('social_links', item.id).then(refresh))}
            >
              Delete
            </button>
          </li>
        ))}
      </ul>
      {error && <p role="alert" className="mt-4 text-sm">{error}</p>}
      {notice && <p className="mt-4 text-sm text-mist">{notice}</p>}
    </section>
  )
}

function Field({ label, value, onChange }) {
  return (
    <label className="text-sm">
      {label}
      <input value={value} onChange={(event) => onChange(event.target.value)} className="mt-2 w-full border border-line bg-panel px-3 py-2" />
    </label>
  )
}
