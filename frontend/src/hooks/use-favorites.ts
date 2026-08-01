import { useCallback, useEffect } from 'react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/store/auth'
import { useFavoritesStore } from '@/store/favorites'
import { del, post } from '@/lib/api'

/**
 * Favorites work offline via localStorage and sync to the backend
 * when a user is authenticated.
 */
export function useFavorites() {
  const { favorites, toggle, has, setAll } = useFavoritesStore()
  const token = useAuthStore((s) => s.token)

  const sync = useMutation({
    mutationFn: async ({ country, action }: { country: string; action: 'add' | 'remove' }) =>
      action === 'add' ? post<{ favorites: string[] }>(`/user/favorites/${encodeURIComponent(country)}`, undefined, token) : del<{ favorites: string[] }>(`/user/favorites/${encodeURIComponent(country)}`, token),
    onSuccess: (data) => setAll(data.favorites),
  })

  useEffect(() => {
    if (token) {
      import('@/lib/api').then(({ get }) =>
        get<{ favorites: string[] }>('/user/favorites').then((d) => setAll(d.favorites)).catch(() => undefined),
      )
    }
  }, [token, setAll])

  const toggleFavorite = useCallback(
    (country: string) => {
      const willAdd = !has(country)
      toggle(country)
      if (token) sync.mutate({ country, action: willAdd ? 'add' : 'remove' })
    },
    [has, toggle, token, sync],
  )

  return { favorites, toggleFavorite, has }
}
