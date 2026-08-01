import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { Outlet, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { useMediaQuery } from '@/hooks/use-hooks'
import { useUiStore } from '@/store/ui'
import { CommandPalette } from './command-palette'
import { SidebarContent } from './sidebar'
import { TopBar } from './topbar'

export function AppShell() {
  const mobileNavOpen = useUiStore((s) => s.mobileNavOpen)
  const setMobileNavOpen = useUiStore((s) => s.setMobileNavOpen)
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const location = useLocation()

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {isDesktop ? (
        <aside className="hidden w-64 shrink-0 border-r border-border/60 bg-card/40 lg:block" aria-label="Sidebar">
          <SidebarContent />
        </aside>
      ) : (
        <Dialog open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <DialogContent side="left" className="h-full w-72 max-w-[80vw] rounded-none p-0">
            <DialogTitle className="sr-only">Navigation menu</DialogTitle>
            <div className="relative flex h-full flex-col">
              <Button variant="ghost" size="icon" className="absolute right-3 top-3 z-10 text-muted-foreground" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation">
                <X />
              </Button>
              <SidebarContent onNavigate={() => setMobileNavOpen(false)} />
            </div>
          </DialogContent>
        </Dialog>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="relative z-0 mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: 'easeOut' }}
              >
                <Outlet />
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      <CommandPalette />
    </div>
  )
}
