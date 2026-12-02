import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase.js'

// Signing in and out, for real, with Supabase.
//
// The provider remembers who is signed in. useUser() gives:
//   undefined  while we are still checking
//   null       when nobody is signed in
//   { email }  the signed-in person

const UserContext = createContext(undefined)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => subscription.unsubscribe()
  }, [])

  return <UserContext.Provider value={user}>{children}</UserContext.Provider>
}

export function useUser() {
  return useContext(UserContext)
}

export async function signUp(email, password) {
  const { data, error } = await supabase.auth.signUp({ email, password })
  if (error) throw error
  return data
}

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw error
  return data
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) throw error
}

// Supabase's error messages are written for programmers. Turn the common ones
// into plain words the student can act on.
export function friendlyAuthError(error) {
  const message = error?.message ?? ''

  if (message.includes('Invalid login credentials')) {
    return 'That email and password do not match. Check them and try again.'
  }
  if (message.includes('already registered')) {
    return 'That email already has an account. Try signing in instead.'
  }
  if (message.includes('at least 6 characters') || message.includes('Password should be')) {
    return 'Your password needs at least 6 characters.'
  }
  if (message.includes('not confirmed')) {
    return 'Check your email and click the confirmation link, then sign in.'
  }
  if (message.includes('rate limit')) {
    return 'Too many tries just now. Wait a minute and try again.'
  }
  return 'Something went wrong. Check your internet connection and try again.'
}
