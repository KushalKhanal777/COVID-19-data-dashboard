import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from '@/components/ui/command'
import { get } from '@/lib/api'
import { NAV_ITEMS } from '@/components/layout/nav'
import { useUiStore } from '@/store/ui'
import { resolveTheme, useThemeStore } from '@/store/theme'
import type { CountryStats } from '@/types'

export function CommandPalette() {
  const open = useUiStore((s) => s.paletteOpen)
  const setOpen = useUiStore((s) => s.setPaletteOpen)
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  const { data: countries = [] } = useQuery({
    queryKey: ['countries'],
    queryFn: () => get<CountryStats[]>('/countries'),
    enabled: open,
    staleTime: 10 * 60 * 1000,
  })

  const setTheme = useThemeStore((s) => s.setTheme)
  const theme = useThemeStore((s) => s.theme)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setOpen(!open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setOpen])

  const matches = query
    ? countries
        .filter((c) => c.country.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 6)
    : countries.slice(0, 5)

  const go = (to: string) => {
    setOpen(false)
    setQuery('')
    navigate(to)
  }

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <CommandInput placeholder="Search countries, jump to a page…" aria-label="Search" value={query} onValueChange={setQuery} autoFocus />
      <CommandList>
        <CommandEmpty>No results found for “{query}”.</CommandEmpty>

        <CommandGroup heading="Navigation">
          {NAV_ITEMS.map((item) => (
            <CommandItem key={item.to} value={`nav:${item.label}`} onSelect={() => go(item.to)}>
              <item.icon className="h-4 w-4" />
              {item.label}
              <CommandShortcut>↩</CommandShortcut>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Actions">
          <CommandItem
            onSelect={() => {
              setTheme(resolveTheme(theme) === 'dark' ? 'light' : 'dark')
              setOpen(false)
            }}
          >
            {resolveTheme(theme) === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            Toggle theme
          </CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading={query ? 'Countries' : 'Top countries'}>
          {matches.map((c) => (
            <CommandItem key={c.country} value={`country:${c.country}`} onSelect={() => go(`/countries/${c.countryInfo.iso3 ?? c.country}`)}>
              <img src={c.countryInfo.flag} alt="" className="h-4 w-6 rounded-sm object-cover" loading="lazy" />
              {c.country}
              <span className="ml-auto text-xs text-muted-foreground">{c.cases.toLocaleString()} cases</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
