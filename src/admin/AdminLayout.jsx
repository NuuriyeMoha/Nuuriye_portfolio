import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Moon, Sun } from 'lucide-react'
import { useAuth } from '../hooks/useAuth.jsx'
import { usePreferences } from '../hooks/usePreferences.jsx'
import Seo from '../components/Seo.jsx'

const links = [
  ['Overview', '/admin'],
  ['Projects', '/admin/projects'],
  ['Skills', '/admin/skills'],
  ['Experience', '/admin/experience'],
  ['Education', '/admin/education'],
  ['Messages', '/admin/messages'],
  ['Profile', '/admin/profile'],
  ['Settings', '/admin/settings'],
]

export default function AdminLayout() {
  const { signOut, user } = useAuth()
  const { theme, toggleTheme, t } = usePreferences()
  const navigate = useNavigate()

  async function logout() {
    await signOut()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen bg-ink text-paper md:grid md:grid-cols-[220px_1fr]">
      <Seo title="Dashboard" description="Private portfolio dashboard." path="/admin" />
      <aside className="border-b border-line p-5 md:border-b-0 md:border-r">
        <div className="flex items-center justify-between gap-3">
          <p className="font-display text-2xl">Dashboard</p>
          <button
            type="button"
            className="theme-toggle"
            aria-label={theme === 'dark' ? t('switchLight') : t('switchDark')}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
        <p className="mt-2 truncate text-xs text-mist">{user?.email}</p>
        <nav className="mt-8 flex flex-col gap-2" aria-label="Dashboard">
          {links.map(([label, to]) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/admin'}
              className={({ isActive }) => `px-2 py-2 text-sm ${isActive ? 'bg-panel text-paper' : 'text-mist'}`}
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <button type="button" onClick={logout} className="mt-8 text-sm text-brass">
          Logout
        </button>
      </aside>
      <div className="p-5 md:p-8">
        <Outlet />
      </div>
    </div>
  )
}
