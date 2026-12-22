import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { usePreferences } from './hooks/usePreferences.jsx'
import ScrollProgress from './components/ScrollProgress.jsx'
import HomePage from './pages/HomePage.jsx'
import ProjectPage from './pages/ProjectPage.jsx'
import NotFound from './pages/NotFound.jsx'

const LoginPage = lazy(() => import('./admin/LoginPage.jsx'))
const AdminLayout = lazy(() => import('./admin/AdminLayout.jsx'))
const OverviewPage = lazy(() => import('./admin/OverviewPage.jsx'))
const ProjectsAdmin = lazy(() => import('./admin/ProjectsAdmin.jsx'))
const SkillsAdmin = lazy(() => import('./admin/SkillsAdmin.jsx'))
const ExperienceAdmin = lazy(() => import('./admin/ExperienceAdmin.jsx'))
const EducationAdmin = lazy(() => import('./admin/EducationAdmin.jsx'))
const MessagesAdmin = lazy(() => import('./admin/MessagesAdmin.jsx'))
const ProfileAdmin = lazy(() => import('./admin/ProfileAdmin.jsx'))
const SettingsAdmin = lazy(() => import('./admin/SettingsAdmin.jsx'))
const ProtectedRoute = lazy(() => import('./admin/ProtectedRoute.jsx'))

export default function App() {
  const { t } = usePreferences()
  const { pathname } = useLocation()
  const showProgress = !pathname.startsWith('/admin')
  return (
    <Suspense fallback={<p className="px-5 py-16 text-mist">{t('loading')}</p>}>
      {showProgress && <ScrollProgress />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects/:slug" element={<ProjectPage />} />
        <Route path="/admin/login" element={<LoginPage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="projects" element={<ProjectsAdmin />} />
          <Route path="skills" element={<SkillsAdmin />} />
          <Route path="experience" element={<ExperienceAdmin />} />
          <Route path="education" element={<EducationAdmin />} />
          <Route path="messages" element={<MessagesAdmin />} />
          <Route path="profile" element={<ProfileAdmin />} />
          <Route path="settings" element={<SettingsAdmin />} />
        </Route>
        <Route path="/admin/*" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
