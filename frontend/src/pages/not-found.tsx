import { motion } from 'framer-motion'
import { Compass, Home } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useDocumentTitle } from '@/hooks/use-hooks'

export function NotFoundPage() {
  useDocumentTitle('Page not found')
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 text-center">
      <div className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-primary/15 blur-[100px]" />
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}>
        <p className="font-display text-[120px] font-bold leading-none text-gradient">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold">This page drifted out of scope</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
          The page you’re looking for doesn’t exist or has moved. Let’s get you back to the data.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Button asChild><Link to="/"><Home /> Back to dashboard</Link></Button>
          <Button variant="outline" asChild><Link to="/map"><Compass /> Explore the map</Link></Button>
        </div>
      </motion.div>
    </div>
  )
}
