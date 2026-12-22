import { Navigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.jsx'

export default function ProtectedRoute({ children }) {
  const { loading, session, isAdmin, configured } = useAuth()

  if (!configured) {
    return (
      <main className="mx-auto max-w-xl px-5 py-24">
        <h1 className="font-display text-4xl">Dashboard unavailable</h1>
        <p className="mt-4 text-mist">Add the Supabase environment variables before signing in.</p>
      </main>
    )
  }

  if (loading) return <p className="px-5 py-16 text-mist">Checking session…</p>
  if (!session || !isAdmin) return <Navigate to="/admin/login" replace />
  return children
}
