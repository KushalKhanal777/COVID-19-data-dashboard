import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PublicUser } from '@/types'
import { getToken, setToken as persistToken } from '@/lib/api'
import { useFavoritesStore } from '@/store/favorites'

interface AuthState {
  user: PublicUser | null
  token: string | null
  status: 'idle' | 'loading' | 'authenticated' | 'guest'
  setAuth: (token: string, user: PublicUser) => void
  setUser: (user: PublicUser) => void
  setStatus: (status: AuthState['status']) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: getToken(),
      status: 'idle',
      setAuth: (token, user) => {
        persistToken(token)
        set({ token, user, status: 'authenticated' })
      },
      setUser: (user) => set({ user }),
      setStatus: (status) => set({ status }),
      logout: () => {
        persistToken(null)
        useFavoritesStore.getState().setAll([])
        set({ user: null, token: null, status: 'guest' })
      },
    }),
    {
      name: 'covidy-auth',
      partialize: (state) => ({ user: state.user, token: state.token }),
      onRehydrateStorage: () => (state) => {
        state?.setStatus(state.user ? 'authenticated' : 'guest')
      },
    },
  ),
)
