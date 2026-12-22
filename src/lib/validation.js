const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const LIMITS = {
  name: 80,
  email: 120,
  subject: 140,
  message: 4000,
}

function stripControls(value) {
  return [...String(value ?? '')]
    .filter((char) => {
      const code = char.charCodeAt(0)
      return code === 9 || code === 10 || code === 13 || (code >= 32 && code !== 127)
    })
    .join('')
}

export function cleanText(value, max) {
  return stripControls(value).replace(/\s+/g, ' ').trim().slice(0, max)
}

export function cleanMultiline(value, max) {
  return stripControls(value).replace(/\r\n/g, '\n').trim().slice(0, max)
}

export function validateContact(input) {
  const name = cleanText(input.name, LIMITS.name)
  const email = cleanText(input.email, LIMITS.email).toLowerCase()
  const subject = cleanText(input.subject, LIMITS.subject)
  const message = cleanMultiline(input.message, LIMITS.message)
  const errors = {}

  if (name.length < 2) errors.name = 'nameError'
  if (!EMAIL_RE.test(email)) errors.email = 'emailError'
  if (subject.length < 3) errors.subject = 'subjectError'
  if (message.length < 20) errors.message = 'messageError'

  return { ok: Object.keys(errors).length === 0, errors, values: { name, email, subject, message } }
}

export function isSafeHttpUrl(value) {
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const IMAGE_MAX_BYTES = 2 * 1024 * 1024

export function validateImage(file) {
  if (!file) return 'Choose an image.'
  if (!IMAGE_TYPES.includes(file.type)) return 'Use a JPEG, PNG, or WebP image.'
  if (file.size > IMAGE_MAX_BYTES) return 'Images must be 2 MB or smaller.'
  return ''
}
