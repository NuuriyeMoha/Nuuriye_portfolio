import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, 'Content-Type': 'application/json' },
  })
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

function anonKey() {
  const legacy = Deno.env.get('SUPABASE_ANON_KEY')
  if (legacy) return legacy
  const raw = Deno.env.get('SUPABASE_PUBLISHABLE_KEYS')
  if (!raw) return ''
  try {
    const parsed = JSON.parse(raw)
    return parsed.default || Object.values(parsed)[0] || ''
  } catch {
    return ''
  }
}

function sessionIdFromJwt(token) {
  try {
    const payload = token.split('.')[1]
    const normalized = payload.replace(/-/g, '+').replace(/_/g, '/')
    const decoded = JSON.parse(atob(normalized))
    return decoded.session_id || ''
  } catch {
    return ''
  }
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405)

  const supabaseUrl = Deno.env.get('SUPABASE_URL')
  const privilegedKey = serviceKey()
  const publicKey = anonKey()
  const authHeader = request.headers.get('Authorization') || ''
  const accessToken = authHeader.replace(/^Bearer\s+/i, '')

  if (!supabaseUrl || !privilegedKey || !publicKey) {
    return json({ error: 'Verification is not configured.' }, 503)
  }
  if (!accessToken) return json({ error: 'Sign in with your password first.' }, 401)

  let payload
  try {
    payload = await request.json()
  } catch {
    return json({ error: 'Invalid request body.' }, 400)
  }

  const code = String(payload.code || '').replace(/\s+/g, '')
  if (!/^[0-9]{6,8}$/.test(code)) {
    return json({ error: 'Enter the verification code from your email.' }, 400)
  }

  const userClient = createClient(supabaseUrl, publicKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  })
  const { data: userData, error: userError } = await userClient.auth.getUser(accessToken)
  if (userError || !userData.user) return json({ error: 'Sign in with your password first.' }, 401)

  const sessionId = sessionIdFromJwt(accessToken)
  if (!sessionId) return json({ error: 'Sign in with your password first.' }, 401)

  const admin = createClient(supabaseUrl, privilegedKey, { auth: { persistSession: false } })
  const { data: verified, error } = await admin.rpc('verify_admin_email_code', {
    p_user_id: userData.user.id,
    p_session_id: sessionId,
    p_code: code,
  })
  if (error) return json({ error: 'The verification code could not be checked.' }, 500)
  if (!verified) return json({ error: 'The verification code is invalid or expired.' }, 401)

  return json({ ok: true })
})
