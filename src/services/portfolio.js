import { supabase } from '../lib/supabase.js'
import { isSupabaseConfigured } from '../lib/env.js'
import { publishedProjects, unconfiguredPortfolio } from '../lib/fallback.js'

export async function fetchPublicPortfolio() {
  if (!isSupabaseConfigured() || !supabase) {
    return unconfiguredPortfolio
  }

  const [profile, skills, projects, experiences, education, socials, settings] = await Promise.all([
    supabase.from('profiles').select('*').eq('is_public', true).maybeSingle(),
    supabase.from('skills').select('*').eq('is_public', true).order('sort_order'),
    supabase
      .from('projects')
      .select('*')
      .eq('status', 'published')
      .order('featured', { ascending: false })
      .order('sort_order'),
    supabase.from('experiences').select('*').eq('is_public', true).order('sort_order'),
    supabase.from('education').select('*').eq('is_public', true).order('sort_order'),
    supabase.from('social_links').select('*').eq('is_public', true).order('sort_order'),
    supabase.from('site_settings').select('key, value').eq('is_public', true),
  ])

  const failed = [profile, skills, projects, experiences, education, socials, settings].find((result) => result.error)
  if (failed) throw failed.error

  const settingsMap = Object.fromEntries((settings.data || []).map((row) => [row.key, row.value]))

  return {
    configured: true,
    profile: profile.data,
    skills: skills.data || [],
    projects: projects.data || [],
    experiences: experiences.data || [],
    education: education.data || [],
    socials: socials.data || [],
    settings: settingsMap,
  }
}

export async function fetchPublishedProject(slug) {
  if (!isSupabaseConfigured() || !supabase) {
    return publishedProjects.find((project) => project.slug === slug) || null
  }
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .maybeSingle()
  if (error) throw error
  return data
}
