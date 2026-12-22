import { supabase } from '../lib/supabase.js'
import { validateImage } from '../lib/validation.js'

function requireClient() {
  if (!supabase) throw new Error('Supabase is not configured.')
  return supabase
}

export async function listTable(table, order = 'sort_order', ascending = true) {
  const client = requireClient()
  let query = client.from(table).select('*')
  if (order) query = query.order(order, { ascending })
  const { data, error } = await query
  if (error) throw error
  return data || []
}

export async function upsertRow(table, row) {
  const client = requireClient()
  const { data, error } = await client.from(table).upsert(row).select().single()
  if (error) throw error
  return data
}

export async function deleteRow(table, id) {
  const client = requireClient()
  const { error } = await client.from(table).delete().eq('id', id)
  if (error) throw error
}

export async function updateRow(table, id, patch) {
  const client = requireClient()
  const { data, error } = await client.from(table).update(patch).eq('id', id).select().single()
  if (error) throw error
  return data
}

export async function dashboardCounts() {
  const client = requireClient()
  const tables = ['projects', 'skills', 'experiences', 'education', 'contact_messages']
  const counts = {}
  for (const table of tables) {
    const { count, error } = await client.from(table).select('id', { count: 'exact', head: true })
    if (error) throw error
    counts[table] = count || 0
  }
  const { count: published, error: publishedError } = await client
    .from('projects')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'published')
  if (publishedError) throw publishedError
  counts.publishedProjects = published || 0
  const { count: unread, error: unreadError } = await client
    .from('contact_messages')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'new')
  if (unreadError) throw unreadError
  counts.unreadMessages = unread || 0
  return counts
}

export async function uploadImage(bucket, file, folder) {
  const problem = validateImage(file)
  if (problem) throw new Error(problem)
  const client = requireClient()
  const extension = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${folder}/${crypto.randomUUID()}.${extension}`
  const { error } = await client.storage.from(bucket).upload(path, file, {
    cacheControl: '3600',
    upsert: false,
    contentType: file.type,
  })
  if (error) throw error
  return path
}

export async function removeImage(bucket, path) {
  if (!path || /^https?:\/\//i.test(path)) return
  const client = requireClient()
  const { error } = await client.storage.from(bucket).remove([path])
  if (error) throw error
}
