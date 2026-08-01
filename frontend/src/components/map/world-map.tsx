import L from 'leaflet'
import { useEffect } from 'react'
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from 'react-leaflet'
import { useNavigate } from 'react-router-dom'
import { useThemeStore } from '@/store/theme'
import { resolveTheme } from '@/store/theme'
import { formatFullNumber, formatPercent } from '@/lib/utils'
import type { CountryStats } from '@/types'
import { radiusFor, SEVERITY_LEGEND, severityColor } from './severity'

interface WorldMapProps {
  countries: CountryStats[]
  metric?: 'casesPerHundredThousand' | 'deathsPerHundredThousand'
  maxMetric?: number
  onCountryClick?: (country: CountryStats) => void
}

function MapResize() {
  const map = useMap()
  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 120)
    return () => clearTimeout(timer)
  }, [map])
  return null
}

export function WorldMap({ countries, metric = 'casesPerHundredThousand', maxMetric = 300, onCountryClick }: WorldMapProps) {
  const navigate = useNavigate()
  const theme = useThemeStore((s) => s.theme)
  const isDark = resolveTheme(theme) === 'dark'
  const maxCases = Math.max(...countries.map((c) => c.cases), 1)

  const tiles =
    isDark
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png'

  return (
    <MapContainer center={[20, 0]} zoom={2} minZoom={2} maxZoom={8} className="z-0 h-[520px] w-full rounded-xl" scrollWheelZoom attributionControl>
      <MapResize />
      <TileLayer url={tiles} attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>' />
      {countries.map((c) => {
        const lat = c.countryInfo.lat
        const lng = c.countryInfo.long
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
        const severity = severityColor(c[metric] ?? 0, maxMetric)
        return (
          <CircleMarker
            key={c.country}
            center={[lat, lng]}
            radius={radiusFor(c.cases, maxCases)}
            pathOptions={{
              color: severity,
              fillColor: severity,
              fillOpacity: 0.55,
              weight: 1,
              opacity: 0.9,
            }}
            eventHandlers={{
              click: () => {
                if (onCountryClick) onCountryClick(c)
                else navigate(`/countries/${c.countryInfo.iso3 ?? c.country}`)
              },
              mouseover: (e) => {
                e.target.openTooltip()
                e.target.setStyle({ fillOpacity: 0.85, weight: 2 })
              },
              mouseout: (e) => {
                e.target.closeTooltip()
                e.target.setStyle({ fillOpacity: 0.55, weight: 1 })
              },
            }}
            aria-label={c.country}
          >
            <Tooltip direction="top" offset={L.point(0, -8)} opacity={1} className="rounded-xl shadow-soft">
              <div className="min-w-[190px] space-y-1 p-0.5 text-[12px]">
                <p className="mb-1 flex items-center gap-2 font-semibold">
                  <img src={c.countryInfo.flag} alt="" className="h-3 w-5 rounded-sm object-cover" loading="lazy" />
                  {c.country}
                </p>
                <Row label="Cases" value={formatFullNumber(c.cases)} />
                <Row label="Deaths" value={formatFullNumber(c.deaths)} />
                <Row label="Recovered" value={formatFullNumber(c.recovered)} />
                <Row label="Population" value={formatFullNumber(c.population)} />
                <Row label="Vaccination" value={c.vaccinationRate === null ? '—' : formatPercent(c.vaccinationRate)} />
                <p className="pt-1 text-[11px] text-muted-foreground">Click to open country →</p>
              </div>
            </Tooltip>
          </CircleMarker>
        )
      })}

      <div className="pointer-events-none absolute bottom-6 left-6 z-[1000] rounded-xl border border-border bg-background/90 p-3 shadow-soft backdrop-blur">
        <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Severity</p>
        <div className="flex flex-col gap-1">
          {SEVERITY_LEGEND.map((item) => (
            <div key={item.label} className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: item.color }} />
              {item.label}
            </div>
          ))}
        </div>
      </div>
    </MapContainer>
  )
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  )
}
