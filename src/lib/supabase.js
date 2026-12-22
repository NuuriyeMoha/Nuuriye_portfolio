import { createClient } from '@supabase/supabase-js'
import { env, isSupabaseConfigured } from './env.js'
import { assetUrl } from './paths.js'

export const supabase = isSupabaseConfigured()
  ? createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null

export function publicAssetUrl(bucket, path) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  if (path.startsWith('/portrait.png') || path.startsWith('portrait.png')) {
    const query = path.includes('?') ? path.slice(path.indexOf('?')) : ''
    return `${assetUrl('portrait.png')}${query}`
  }
  if (path.startsWith('/')) return path
  if (!supabase) return ''
  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return data?.publicUrl || ''
}
