import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { isSupabaseConfigured } from '../lib/env.js'

const AuthContext = createContext(null)

async function readRpcFlag(name) {
  if (!supabase) return false
  const { data, error } = await supabase.rpc(name)
  if (error) return false
  return Boolean(data)
}

async function readAdminState(session) {
  if (!session) return { isMember: false, isAdmin: false }
  const [isMember, isAdmin] = await Promise.all([
    readRpcFlag('current_user_is_admin_member'),
    readRpcFlag('current_user_is_admin'),
  ])
  return { isMember, isAdmin }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [isMember, setIsMember] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(() => isSupabaseConfigured())

  useEffect(() => {
    if (!isSupabaseConfigured() || !supabase) {
      return undefined
    }

    let active = true

    supabase.auth.getSession().then(async ({ data }) => {
      if (!active) return
      const next = await readAdminState(data.session)
      if (!active) return
      setSession(data.session)
      setIsMember(next.isMember)
      setIsAdmin(next.isAdmin)
      setLoading(false)
    })

    const { data: subscription } = supabase.auth.onAuthStateChange(async (_event, nextSession) => {
      const next = await readAdminState(nextSession)
      setSession(nextSession)
      setIsMember(next.isMember)
      setIsAdmin(next.isAdmin)
      setLoading(false)
    })

    return () => {
      active = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      isMember,
      isAdmin,
      loading,
      configured: isSupabaseConfigured(),
      async signIn(email, password) {
        if (!supabase) throw new Error('Supabase is not configured.')
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        const member = await readRpcFlag('current_user_is_admin_member')
        if (!member) {
          await supabase.auth.signOut()
          throw new Error('This account is not authorized for the dashboard.')
        }
        const { error: otpError } = await supabase.auth.reauthenticate()
        if (otpError) throw otpError
        return { needsCode: true, email }
      },
      async resendLoginCode() {
        if (!supabase) throw new Error('Supabase is not configured.')
        const { error } = await supabase.auth.reauthenticate()
        if (error) throw error
      },
      async verifyLoginCode(token) {
        if (!supabase) throw new Error('Supabase is not configured.')
        const { data, error } = await supabase.functions.invoke('admin-login-code', {
          body: { code: token },
        })
        if (error) {
          let message = data?.error
          if (!message && error.context && typeof error.context.json === 'function') {
            const body = await error.context.json().catch(() => ({}))
            message = body.error
          }
          throw new Error(message || 'The verification code could not be confirmed.')
        }
        if (data?.error) throw new Error(data.error)
        const admin = await readRpcFlag('current_user_is_admin')
        if (!admin) {
          throw new Error('The verification code is invalid or expired.')
        }
        setIsAdmin(true)
      },
      async signOut() {
        if (supabase) await supabase.auth.signOut()
      },
    }),
    [session, isMember, isAdmin, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
