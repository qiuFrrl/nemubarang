import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

const AuthContext = createContext(null)

// provider global untuk menyimpan status login dan profil user yang sedang aktif
export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  // ambil data profil user dari tabel profiles berdasarkan id
  const fetchProfile = async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    if (!error) setProfile(data)
  }

  // cek sesi login saat pertama kali buka web dan pantau kalau login/logout
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      if (data.session) fetchProfile(data.session.user.id)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
      if (newSession) fetchProfile(newSession.user.id)
      else setProfile(null)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  // daftar akun baru beserta metadata nama, nomor hp, dan link foto KPM/KTP
  const signUp = ({ email, password, fullName, phone, identityPhotoUrl }) =>
    supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
          identity_photo_url: identityPhotoUrl,
        },
      },
    })

  // login pakai email dan password
  const signIn = ({ email, password }) =>
    supabase.auth.signInWithPassword({ email, password })

  // logout dari akun
  const signOut = () => supabase.auth.signOut()

  // kirim email link untuk reset password
  const resetPassword = (email) =>
    supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })

  // simpan password baru ke akun user
  const updatePassword = (newPassword) =>
    supabase.auth.updateUser({ password: newPassword })

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    userRole: profile?.role ?? null,
    isAdmin: profile?.role === 'admin',
    loading,
    fetchProfile,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}
