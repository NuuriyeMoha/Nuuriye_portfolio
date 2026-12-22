import { env, isSupabaseConfigured } from '../lib/env.js'

export async function submitContact(payload) {
  if (!isSupabaseConfigured()) {
    throw new Error('Contact is unavailable until Supabase is configured.')
  }

  const response = await fetch(`${env.supabaseUrl}/functions/v1/submit-contact`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: env.supabaseAnonKey,
      ...(env.supabaseAnonKey.startsWith('eyJ')
        ? { Authorization: `Bearer ${env.supabaseAnonKey}` }
        : {}),
    },
    body: JSON.stringify(payload),
  })

  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(body.error || 'The message could not be sent.')
  }
  return body
}
