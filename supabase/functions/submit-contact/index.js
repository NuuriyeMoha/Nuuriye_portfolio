import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const LIMITS = { name: 80, email: 120, subject: 140, message: 4000 }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
}

function cleanText(value, max) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
}

function cleanMultiline(value, max) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n/g, '\n')
    .trim()
    .slice(0, max)
}

async function sha256(value) {
  const bytes = new TextEncoder().encode(value)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

function looksRepetitive(message) {
  const compact = message.replace(/\s+/g, '')
  if (compact.length < 20) return false
  const unique = new Set(compact.toLowerCase()).size
  return unique <= 3
}

function serviceKey() {
  const legacy = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')
  if (legacy) return legacy
  const raw = Deno.env.get('SUPABASE_SECRET_KEYS')
  if (!raw) return ''
  try {
    const parsed = JSON.parse(raw)
    return parsed.default || Object.values(parsed)[0] || ''
  } catch {
    return ''
  }
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const privilegedKey = serviceKey()
  const limit = Number(Deno.env.get('CONTACT_RATE_LIMIT') || 5)
  const windowSeconds = Number(Deno.env.get('CONTACT_RATE_WINDOW_SECONDS') || 600)

  if (!supabaseUrl || !privilegedKey) {
    return json({ error: 'Contact service is not configured.' }, 503)
  }

  let payload
  try {
    payload = await request.json()
  } catch {
    return json({ error: 'Invalid request body.' }, 400)
  }

  const name = cleanText(payload.name, LIMITS.name)
  const email = cleanText(payload.email, LIMITS.email).toLowerCase()
  const subject = cleanText(payload.subject, LIMITS.subject)
  const message = cleanMultiline(payload.message, LIMITS.message)

  if (name.length < 2 || !EMAIL_RE.test(email) || subject.length < 3 || message.length < 20) {
    return json({ error: 'Please check the form fields.' }, 400)
  }

  const ip = request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for') || 'unknown'

  const admin = createClient(supabaseUrl, privilegedKey, { auth: { persistSession: false } })
  const ipHash = await sha256(`${ip}|${Deno.env.get('RATE_LIMIT_SALT') || 'portfolio'}`)
  const contentHash = await sha256(`${email}|${message.toLowerCase()}`)
  const windowStart = new Date(Date.now() - windowSeconds * 1000).toISOString()

  const { count: recentFromIp, error: ipError } = await admin
    .from('contact_messages')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .gte('created_at', windowStart)
  if (ipError) return json({ error: 'Could not check the request limit.' }, 500)
  if ((recentFromIp || 0) >= limit) return json({ error: 'Too many messages. Try again later.' }, 429)

  const { data: duplicate } = await admin
    .from('contact_messages')
    .select('id')
    .eq('content_hash', contentHash)
    .gte('created_at', windowStart)
    .limit(1)
  if (duplicate?.length) return json({ error: 'This message was already received.' }, 409)

  const flagged = looksRepetitive(message)
  const { error: insertError } = await admin.from('contact_messages').insert({
    name,
    email,
    subject,
    message,
    ip_hash: ipHash,
    content_hash: contentHash,
    flagged,
    flag_reason: flagged ? 'Repetitive content queued for review.' : null,
    status: 'new',
  })
  if (insertError) return json({ error: 'The message could not be stored.' }, 500)

  return json({ ok: true })
})
