import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface FavoritesState {
  favorites: string[]
  toggle: (country: string) => void
  has: (country: string) => boolean
  setAll: (countries: string[]) => void
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: [],
      toggle: (country) =>
        set((state) => ({
          favorites: state.favorites.includes(country)
            ? state.favorites.filter((c) => c !== country)
            : [country, ...state.favorites],
        })),
      has: (country) => get().favorites.includes(country),
      setAll: (countries) => set({ favorites: countries }),
    }),
    { name: 'covidy-favorites' },
  ),
)
