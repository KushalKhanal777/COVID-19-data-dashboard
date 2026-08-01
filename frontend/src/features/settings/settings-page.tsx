import { useMutation } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Command, Database, Download, HardDrive, LogOut, Moon, Palette, Printer, Save, Sun, Trash2, UserRound, Wifi, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { Kbd } from '@/components/ui/kbd'
import { del, put } from '@/lib/api'
import { exportCsv, printPage } from '@/lib/export'
import { useOnline } from '@/hooks/use-hooks'
import { useDocumentTitle } from '@/hooks/use-hooks'
import { useAuthStore } from '@/store/auth'
import { useFavoritesStore } from '@/store/favorites'
import { useThemeStore, type ThemeMode } from '@/store/theme'
import { toast } from '@/store/toast'
import type { PublicUser, UserPreferences } from '@/types'

export function SettingsPage() {
  useDocumentTitle('Settings')
  const online = useOnline()
  const { user, token, logout, setUser } = useAuthStore()
  const theme = useThemeStore((s) => s.theme)
  const setTheme = useThemeStore((s) => s.setTheme)
  const { favorites, setAll } = useFavoritesStore()

  const [prefs, setPrefs] = useState<UserPreferences>(() => ({
    theme: user?.preferences.theme ?? theme,
    language: user?.preferences.language ?? 'en',
    units: user?.preferences.units ?? 'metric',
    refreshIntervalMinutes: user?.preferences.refreshIntervalMinutes ?? 10,
    notifications: user?.preferences.notifications ?? { dataUpdates: true, breakingNews: true, alerts: true },
  }))

  const [name, setName] = useState(user?.name ?? '')

  const syncPrefs = useMutation({
    mutationFn: (next: Partial<UserPreferences>) => (token ? put<{ user: PublicUser }>('/user/preferences', next, token) : Promise.resolve(null)),
    onSuccess: (res) => {
      if (res) setUser(res.user)
      toast(token ? 'Preferences saved' : 'Saved locally', { variant: 'success' })
    },
    onError: () => toast('Could not sync preferences', { variant: 'error', description: 'Changes were kept locally.' }),
  })

  const saveProfile = useMutation({
    mutationFn: (nextName: string) => (token ? put<{ user: PublicUser }>('/user/profile', { name: nextName }, token) : Promise.resolve(null)),
    onSuccess: (res) => {
      if (res) setUser(res.user)
      toast('Profile saved', { variant: 'success' })
    },
    onError: () => toast('Could not save profile', { variant: 'error' }),
  })

  const updatePrefs = (patch: Partial<UserPreferences>) => {
    const next = { ...prefs, ...patch }
    setPrefs(next)
    if (patch.theme) setTheme(patch.theme as ThemeMode)
    syncPrefs.mutate(next)
  }

  const signOut = () => {
    logout()
    toast('Signed out', { variant: 'info' })
  }

  const exportFavorites = () => {
    if (favorites.length === 0) {
      toast('No favorites', { description: 'Add favorite countries first.', variant: 'info' })
      return
    }
    exportCsv(`favorites-${new Date().toISOString().slice(0, 10)}.csv`, favorites.map((c) => ({ Country: c })))
    toast('Exported', { description: `${favorites.length} favorites exported`, variant: 'success' })
  }

  const clearFavorites = () => {
    const sync = async () => {
      if (token) await Promise.all(favorites.map((c) => del(`/user/favorites/${encodeURIComponent(c)}`, token).catch(() => null)))
      setAll([])
      toast('Favorites cleared', { variant: 'info' })
    }
    void sync()
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader eyebrow="Preferences" title="Settings" description="Manage your profile, appearance, data preferences and exports." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SettingsCard icon={UserRound} title="Profile">
          {user ? (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Avatar className="h-14 w-14">
                  <AvatarFallback className="text-lg">{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  <Badge variant="outline" className="mt-1">{user.role}</Badge>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Display name</Label>
                <div className="flex gap-2">
                  <Input
                    id="name"
                    value={name}
                    maxLength={60}
                    onChange={(e) => setName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !saveProfile.isPending && name.trim().length >= 2 && name.trim() !== user.name) saveProfile.mutate(name.trim())
                    }}
                  />
                  <Button
                    disabled={saveProfile.isPending || name.trim().length < 2 || name.trim() === user.name}
                    onClick={() => saveProfile.mutate(name.trim())}
                  >
                    <Save /> Save
                  </Button>
                </div>
                {!name.trim() || name.trim().length < 2 ? <p className="text-xs text-destructive">Name must be at least 2 characters.</p> : null}
              </div>
              <Button variant="ghost" className="text-destructive hover:text-destructive" onClick={signOut}>
                <LogOut /> Sign out
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <p className="text-sm text-muted-foreground">Sign in to sync favorites, preferences and recent searches across devices.</p>
              <Button asChild><Link to="/login">Sign in</Link></Button>
            </div>
          )}
        </SettingsCard>

        <SettingsCard icon={Palette} title="Appearance">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Theme</Label>
              <Select value={theme} onValueChange={(v) => updatePrefs({ theme: v as ThemeMode })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="light"><span className="flex items-center gap-2"><Sun className="h-3.5 w-3.5" /> Light</span></SelectItem>
                  <SelectItem value="dark"><span className="flex items-center gap-2"><Moon className="h-3.5 w-3.5" /> Dark</span></SelectItem>
                  <SelectItem value="system"><span className="flex items-center gap-2">System</span></SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Units</Label>
              <Select value={prefs.units} onValueChange={(v) => updatePrefs({ units: v as UserPreferences['units'] })}>
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="metric">Metric (k / M / B)</SelectItem>
                  <SelectItem value="imperial">Imperial</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>Refresh interval</Label>
                <span className="text-sm font-semibold tabular-nums">{prefs.refreshIntervalMinutes} min</span>
              </div>
              <Slider value={[prefs.refreshIntervalMinutes]} min={5} max={60} step={5} onValueChange={(v) => updatePrefs({ refreshIntervalMinutes: v[0] ?? 10 })} aria-label="Refresh interval" />
            </div>
          </div>
        </SettingsCard>

        <SettingsCard icon={Wifi} title="Notifications">
          <div className="space-y-3">
            <ToggleRow label="Data updates" description="Notify when the dataset refreshes" checked={prefs.notifications.dataUpdates} onChange={(v) => updatePrefs({ notifications: { ...prefs.notifications, dataUpdates: v } })} />
            <ToggleRow label="Breaking news" description="Alert me on major headlines" checked={prefs.notifications.breakingNews} onChange={(v) => updatePrefs({ notifications: { ...prefs.notifications, breakingNews: v } })} />
            <ToggleRow label="Alerts" description="Critical-case thresholds" checked={prefs.notifications.alerts} onChange={(v) => updatePrefs({ notifications: { ...prefs.notifications, alerts: v } })} />
            <p className="text-xs text-muted-foreground">You are currently {online ? 'online' : 'offline'} — notifications respect your connection state.</p>
          </div>
        </SettingsCard>

        <SettingsCard icon={Database} title="Data & export">
          <div className="space-y-3">
            <div className="rounded-xl border border-border/60 bg-muted/30 p-3 text-sm">
              <p className="flex items-center gap-2 font-medium"><HardDrive className="h-4 w-4 text-primary" /> Data source</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Live statistics are fetched from disease.sh and cached server-side for 8 minutes. The dashboard refreshes automatically every {prefs.refreshIntervalMinutes} minutes.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={printPage}><Printer /> Print dashboard</Button>
              <Button variant="outline" onClick={exportFavorites}><Download /> Favorites CSV</Button>
            </div>
          </div>
        </SettingsCard>

        <SettingsCard icon={Command} title="Keyboard shortcuts" className="lg:col-span-2">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <Shortcut keys={['⌘', 'K']} label="Open command palette" />
            <Shortcut keys={['⌘', '⇧', 'F']} label="Toggle fullscreen" />
            <Shortcut keys={['⌘', 'D']} label="Toggle dark / light" />
            <Shortcut keys={['Esc']} label="Close dialogs" />
          </div>
        </SettingsCard>
      </div>

      <Card className="border-destructive/30 p-5">
        <h3 className="font-display text-sm font-semibold text-destructive">Danger zone</h3>
        <Separator className="my-3" />
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={clearFavorites} disabled={favorites.length === 0}>
            <Trash2 /> Clear favorites ({favorites.length})
          </Button>
          <Button variant="outline" className="text-destructive hover:text-destructive" onClick={() => { localStorage.clear(); location.reload() }}>
            Reset local data
          </Button>
        </div>
      </Card>
    </div>
  )
}

function SettingsCard({ icon: Icon, title, children, className = '' }: { icon: LucideIcon; title: string; children: React.ReactNode; className?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <Card className={`h-full p-5 ${className}`}>
        <div className="mb-4 flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="h-4 w-4" />
          </div>
          <h3 className="font-display text-sm font-semibold">{title}</h3>
        </div>
        {children}
      </Card>
    </motion.div>
  )
}

function ToggleRow({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
    </div>
  )
}

function Shortcut({ keys, label }: { keys: string[]; label: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="flex items-center gap-1">{keys.map((k) => <Kbd key={k}>{k}</Kbd>)}</span>
    </div>
  )
}
