import { motion } from 'framer-motion'
import { Activity, ArrowRight, Eye, EyeOff, LogIn, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card } from '@/components/ui/card'
import { post } from '@/lib/api'
import { useAuthStore } from '@/store/auth'
import { toast } from '@/store/toast'
import type { PublicUser } from '@/types'

interface AuthResponse {
  token: string
  user: PublicUser
}

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const isLogin = mode === 'login'
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState({ name: '', email: '', password: '' })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      const res = await post<AuthResponse>(isLogin ? '/auth/login' : '/auth/register', isLogin ? { email: form.email, password: form.password } : form)
      setAuth(res.token, res.user)
      toast(isLogin ? 'Welcome back!' : 'Account created', { description: `Signed in as ${res.user.name}`, variant: 'success' })
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4 py-12">
      <div className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-primary/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-32 right-1/4 h-96 w-96 rounded-full bg-cyan-400/20 blur-[120px]" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="relative w-full max-w-md">
        <div className="mb-6 flex flex-col items-center gap-3 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 shadow-glow">
            <Activity className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight">{isLogin ? 'Welcome back' : 'Create your account'}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {isLogin ? 'Sign in to sync favorites and preferences.' : 'Join Covidy to personalise your dashboard.'}
            </p>
          </div>
        </div>

        <Card className="p-6 sm:p-8">
          <form onSubmit={submit} className="space-y-4">
            {!isLogin ? (
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ada Lovelace" required minLength={2} autoComplete="name" />
              </div>
            ) : null}

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" required autoComplete="email" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input id="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={isLogin ? 'Your password' : 'At least 6 characters'} required minLength={6} autoComplete={isLogin ? 'current-password' : 'new-password'} />
                <button type="button" onClick={() => setShowPassword((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground" aria-label={showPassword ? 'Hide password' : 'Show password'}>
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {error ? <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive" role="alert">{error}</p> : null}

            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting ? 'Please wait…' : isLogin ? (<><LogIn /> Sign in</>) : (<><UserPlus /> Create account</>)}
            </Button>
          </form>

          <div className="mt-5 text-center text-sm text-muted-foreground">
            {isLogin ? (
              <span>No account? <Link to="/register" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">Create one <ArrowRight className="h-3.5 w-3.5" /></Link></span>
            ) : (
              <span>Already have an account? <Link to="/login" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">Sign in <ArrowRight className="h-3.5 w-3.5" /></Link></span>
            )}
          </div>
        </Card>

        <p className="mt-4 text-center text-xs text-muted-foreground">
          Demo mode note: accounts are stored locally unless PostgreSQL is configured.
        </p>
      </motion.div>
    </div>
  )
}
