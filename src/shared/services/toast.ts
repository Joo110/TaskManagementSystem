import { create } from 'zustand'

export type ToastTone = 'success' | 'error' | 'info' | 'warning'

export interface ToastItem {
  id: number
  tone: ToastTone
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
}

interface ToastState {
  items: ToastItem[]
  push: (toast: Omit<ToastItem, 'id'>, durationMs?: number) => number
  dismiss: (id: number) => void
}

let nextId = 1

export const useToastStore = create<ToastState>((set, get) => ({
  items: [],
  push: (toast, durationMs = 5000) => {
    const id = nextId++
    set({ items: [...get().items.slice(-4), { ...toast, id }] })
    if (durationMs > 0) window.setTimeout(() => get().dismiss(id), durationMs)
    return id
  },
  dismiss: (id) => set({ items: get().items.filter((item) => item.id !== id) }),
}))

export const toast = {
  success: (title: string, description?: string) => useToastStore.getState().push({ tone: 'success', title, description }),
  error: (title: string, description?: string) => useToastStore.getState().push({ tone: 'error', title, description }, 8000),
  info: (title: string, description?: string, action?: ToastItem['action']) =>
    useToastStore.getState().push({ tone: 'info', title, description, action }, 7000),
  warning: (title: string, description?: string) => useToastStore.getState().push({ tone: 'warning', title, description }),
}
