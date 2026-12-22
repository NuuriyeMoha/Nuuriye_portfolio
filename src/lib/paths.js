export const baseUrl = import.meta.env.BASE_URL || '/'

export function assetUrl(path) {
  return `${baseUrl}${String(path).replace(/^\//, '')}`
}

export function homeHash(hash) {
  const clean = String(hash).replace(/^\/?#?/, '')
  return `${baseUrl}#${clean}`
}
