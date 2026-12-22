import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Moon, Sun } from 'lucide-react'
import Seo from '../components/Seo.jsx'
import { useAuth } from '../hooks/useAuth.jsx'
import { usePreferences } from '../hooks/usePreferences.jsx'

function loginErrorMessage(err, fallback) {
  const message = err?.message || fallback
  if (/rate limit/i.test(message)) {
    return 'Too many verification emails were sent. Wait a while, then try again.'
  }
  return message
}

export default function LoginPage() {
  const { signIn, resendLoginCode, verifyLoginCode, signOut, session, isMember, isAdmin, configured } = useAuth()
  const { theme, toggleTheme, t } = usePreferences()
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(false)
  const [pendingEmail, setPendingEmail] = useState('')
  const [code, setCode] = useState('')

  const awaitingCode = Boolean(pendingEmail || (session && isMember && !isAdmin))
  const codeEmail = pendingEmail || session?.user?.email || ''

  useEffect(() => {
    if (awaitingCode) setCode('')
  }, [awaitingCode])

  if (session && isAdmin) return <Navigate to="/admin" replace />

  async function onPasswordSubmit(event) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') || '').trim()
    setLoading(true)
    setError('')
    setNotice('')
    try {
      await signIn(email, String(form.get('password') || ''))
      setPendingEmail(email)
      setNotice('A verification code was sent to your email.')
    } catch (err) {
      setError(loginErrorMessage(err, 'Sign in failed.'))
    } finally {
      setLoading(false)
    }
  }

  async function onCodeSubmit(event) {
    event.preventDefault()
    const token = code.replace(/\D/g, '')
    setLoading(true)
    setError('')
    setNotice('')
    try {
      await verifyLoginCode(token)
    } catch (err) {
      setError(loginErrorMessage(err, 'The verification code could not be confirmed.'))
    } finally {
      setLoading(false)
    }
  }

  async function onResend() {
    setLoading(true)
    setError('')
    setNotice('')
    try {
      await resendLoginCode()
      setNotice('A new verification code was sent to your email.')
    } catch (err) {
      setError(loginErrorMessage(err, 'The verification code could not be sent.'))
    } finally {
      setLoading(false)
    }
  }

  async function onBackToLogin() {
    setLoading(true)
    setError('')
    setNotice('')
    try {
      await signOut()
      setPendingEmail('')
      setCode('')
    } catch (err) {
      setError(loginErrorMessage(err, 'Could not return to login.'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="mx-auto max-w-md px-5 py-24">
      <Seo title="Admin sign in" description="Private dashboard sign in." path="/admin/login" />
      <div className="mb-6 flex justify-end">
        <button
          type="button"
          className="theme-toggle"
          aria-label={theme === 'dark' ? t('switchLight') : t('switchDark')}
          onClick={toggleTheme}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </div>
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-brass">Private</p>
      <h1 className="mt-3 font-display text-4xl">Admin sign in</h1>
      <p className="mt-3 text-sm text-mist">
        {awaitingCode
          ? 'Enter the 8-digit verification code from your email. The code is also in the email subject. If you do not have a code yet, send one.'
          : 'Public registration is disabled. Use the account created during setup.'}
      </p>
      {!configured && <p className="mt-6 text-sm text-mist">Supabase is not configured.</p>}

      {!awaitingCode ? (
        <form onSubmit={onPasswordSubmit} className="mt-8 space-y-4">
          <label className="block text-sm">
            Email
            <input name="email" type="email" required autoComplete="username" className="mt-2 w-full border border-line bg-panel px-3 py-3 text-paper" />
          </label>
          <label className="block text-sm">
            Password
            <input name="password" type="password" required autoComplete="current-password" className="mt-2 w-full border border-line bg-panel px-3 py-3 text-paper" />
          </label>
          <button type="submit" disabled={loading || !configured} className="bg-brass px-5 py-3 text-sm font-medium text-on-accent disabled:opacity-60">
            {loading ? 'Checking…' : 'Continue'}
          </button>
          {error && <p role="alert" className="text-sm text-brass-soft">{error}</p>}
        </form>
      ) : (
        <form onSubmit={onCodeSubmit} className="mt-8 space-y-4" autoComplete="off">
          <p className="text-sm text-mist">
            {notice ? `Code sent to ${codeEmail}` : `Signed in as ${codeEmail}. Send a verification code to continue.`}
          </p>
          <label className="block text-sm">
            Verification code
            <input
              name="one-time-code"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoCorrect="off"
              spellCheck={false}
              required
              minLength={8}
              maxLength={8}
              pattern="[0-9]{8}"
              placeholder="00000000"
              value={code}
              onChange={(event) => {
                const raw = event.target.value.replace(/\s+/g, '')
                if (/\D/.test(raw)) {
                  setCode('')
                  return
                }
                setCode(raw.slice(0, 8))
              }}
              className="mt-2 w-full border border-line bg-panel px-3 py-3 tracking-[0.3em] text-paper"
            />
          </label>
          <div className="flex flex-wrap gap-3">
            <button type="submit" disabled={loading || !configured} className="bg-brass px-5 py-3 text-sm font-medium text-on-accent disabled:opacity-60">
              {loading ? 'Verifying…' : 'Verify code'}
            </button>
            <button type="button" onClick={onResend} disabled={loading || !configured} className="border border-line px-5 py-3 text-sm text-paper disabled:opacity-60">
              Resend code
            </button>
          </div>
          <button type="button" onClick={onBackToLogin} disabled={loading} className="text-sm text-mist underline-offset-4 hover:text-paper hover:underline disabled:opacity-60">
            Back to login
          </button>
          {notice && <p className="text-sm text-mist">{notice}</p>}
          {error && <p role="alert" className="text-sm text-brass-soft">{error}</p>}
        </form>
      )}
      <Link to="/" className="mt-8 inline-block text-sm text-mist">Back to the site</Link>
    </main>
  )
}
