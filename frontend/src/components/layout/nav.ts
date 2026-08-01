import { Activity, BarChart3, Globe2, LayoutDashboard, Map as MapIcon, Newspaper, Settings, Syringe, TrendingUp, type LucideIcon } from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  section?: string
}

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard, section: 'Overview' },
  { label: 'Countries', to: '/countries', icon: Globe2, section: 'Overview' },
  { label: 'Trends', to: '/trends', icon: TrendingUp, section: 'Overview' },
  { label: 'Map', to: '/map', icon: MapIcon, section: 'Overview' },
  { label: 'Analytics', to: '/analytics', icon: BarChart3, section: 'Analysis' },
  { label: 'Vaccination', to: '/vaccination', icon: Syringe, section: 'Analysis' },
  { label: 'News', to: '/news', icon: Newspaper, section: 'Analysis' },
  { label: 'Settings', to: '/settings', icon: Settings, section: 'System' },
]

export const APP_META = {
  name: 'Covidy',
  tagline: 'COVID-19 Analytics',
  version: '1.0.0',
}

export { Activity }
