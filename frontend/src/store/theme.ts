import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserPreferences } from '@/types'

export type ThemeMode = UserPreferences['theme']

interface ThemeState {
  theme: ThemeMode
  setTheme: (theme: ThemeMode) => void
  toggle: () => void
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      theme: 'system',
      setTheme: (theme) => set({ theme }),
      toggle: () => {
        const resolved = resolveTheme(get().theme)
        set({ theme: resolved === 'dark' ? 'light' : 'dark' })
      },
    }),
    { name: 'covidy-theme' },
  ),
)

export function resolveTheme(theme: ThemeMode): 'light' | 'dark' {
  if (theme !== 'system') return theme
  if (typeof window === 'undefined') return 'light'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}
