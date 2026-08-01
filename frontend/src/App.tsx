import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, isRouteErrorResponse, Link, RouterProvider, useRouteError } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { AppShell } from '@/components/layout/app-shell'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'

const DashboardPage = lazy(() => import('@/features/dashboard/dashboard-page').then((m) => ({ default: m.DashboardPage })))
const CountriesPage = lazy(() => import('@/features/countries/countries-page').then((m) => ({ default: m.CountriesPage })))
const CountryDetailPage = lazy(() => import('@/features/countries/country-detail-page').then((m) => ({ default: m.CountryDetailPage })))
const TrendsPage = lazy(() => import('@/features/trends/trends-page').then((m) => ({ default: m.TrendsPage })))
const MapPage = lazy(() => import('@/features/map/map-page').then((m) => ({ default: m.MapPage })))
const AnalyticsPage = lazy(() => import('@/features/analytics/analytics-page').then((m) => ({ default: m.AnalyticsPage })))
const VaccinationPage = lazy(() => import('@/features/vaccination/vaccination-page').then((m) => ({ default: m.VaccinationPage })))
const NewsPage = lazy(() => import('@/features/news/news-page').then((m) => ({ default: m.NewsPage })))
const SettingsPage = lazy(() => import('@/features/settings/settings-page').then((m) => ({ default: m.SettingsPage })))
const AuthPage = lazy(() => import('@/features/auth/auth-page').then((m) => ({ default: m.AuthPage })))
const NotFoundPage = lazy(() => import('@/pages/not-found').then((m) => ({ default: m.NotFoundPage })))

function PageFallback() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-64" />
        </div>
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-28 w-full" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Skeleton className="h-80 w-full xl:col-span-2" />
        <Skeleton className="h-80 w-full" />
      </div>
    </div>
  )
}

function withSuspense(node: ReactNode) {
  return <Suspense fallback={<PageFallback />}>{node}</Suspense>
}

function RouteError() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error) ? error.statusText : error instanceof Error ? error.message : 'Unknown error'
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <div>
        <h1 className="font-display text-xl font-bold">This page hit a snag</h1>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">{message || 'Something went wrong while loading this page.'}</p>
      </div>
      <div className="flex gap-2">
        <Button onClick={() => window.location.reload()}>Reload</Button>
        <Button variant="outline" asChild>
          <Link to="/">Back to dashboard</Link>
        </Button>
      </div>
    </div>
  )
}

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: withSuspense(<DashboardPage />) },
      { path: 'countries', element: withSuspense(<CountriesPage />) },
      { path: 'countries/:id', element: withSuspense(<CountryDetailPage />) },
      { path: 'trends', element: withSuspense(<TrendsPage />) },
      { path: 'map', element: withSuspense(<MapPage />) },
      { path: 'analytics', element: withSuspense(<AnalyticsPage />) },
      { path: 'vaccination', element: withSuspense(<VaccinationPage />) },
      { path: 'news', element: withSuspense(<NewsPage />) },
      { path: 'settings', element: withSuspense(<SettingsPage />) },
    ],
  },
  { path: '/login', element: withSuspense(<AuthPage mode="login" />) },
  { path: '/register', element: withSuspense(<AuthPage mode="register" />) },
  { path: '*', element: withSuspense(<NotFoundPage />) },
])

export function App() {
  return <RouterProvider router={router} />
}
