import { useState } from 'react'
import { uploadImage } from '../services/admin.js'

export default function ImageUpload({ bucket, folder, value, onUploaded }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onChange(event) {
    const file = event.target.files?.[0]
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const path = await uploadImage(bucket, file, folder)
      onUploaded(path)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <label className="block text-sm">
      Image
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onChange} className="mt-2 block w-full text-sm" />
      {busy && <span className="mt-1 block text-mist">Uploading…</span>}
      {value && <span className="mt-1 block truncate text-mist">{value}</span>}
      {error && <span className="mt-1 block text-brass-soft">{error}</span>}
    </label>
  )
}
