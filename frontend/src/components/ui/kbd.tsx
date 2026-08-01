import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

export function Kbd({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return (
    <kbd
      className={cn(
        'inline-flex h-5 items-center justify-center rounded border border-border bg-muted px-1.5 font-sans text-[11px] font-medium text-muted-foreground',
        className,
      )}
      {...props}
    />
  )
}

export function ShortcutHint({ className, ...props }: HTMLAttributes<HTMLElement>) {
  return <span className={cn('hidden items-center gap-1 md:inline-flex', className)} {...props} />
}
