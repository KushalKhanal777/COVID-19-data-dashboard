import { create } from 'zustand'

export type ToastVariant = 'default' | 'success' | 'error' | 'info' | 'warning'

export interface Toast {
  id: string
  title: string
  description?: string
  variant: ToastVariant
}

interface ToastState {
  toasts: Toast[]
  toast: (t: Omit<Toast, 'id' | 'variant'> & { variant?: ToastVariant }) => void
  dismiss: (id: string) => void
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  toast: ({ title, description, variant = 'default' }) => {
    const id = Math.random().toString(36).slice(2)
    set((state) => ({ toasts: [...state.toasts, { id, title, description, variant }] }))
    setTimeout(() => {
      set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
    }, 4200)
  },
  dismiss: (id) => set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) })),
}))

export function toast(title: string, opts?: { description?: string; variant?: ToastVariant }) {
  useToastStore.getState().toast({ title, ...opts })
}
