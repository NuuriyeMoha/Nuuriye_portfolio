import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const token = process.env.SUPABASE_ACCESS_TOKEN
const projectRef = process.env.SUPABASE_PROJECT_REF

if (!token || !projectRef) {
  console.error('Set SUPABASE_ACCESS_TOKEN and SUPABASE_PROJECT_REF before running this script.')
  process.exit(1)
}

const files = [
  'supabase/migrations/202612210001_init.sql',
  'supabase/migrations/202612210002_seed.sql',
]

for (const file of files) {
  const query = readFileSync(resolve(file), 'utf8')
  const response = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/database/query`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ query }),
  })
  const body = await response.text()
  if (!response.ok) {
    console.error(`Failed to apply ${file}`)
    console.error(body)
    process.exit(1)
  }
  console.log(`Applied ${file}`)
}
