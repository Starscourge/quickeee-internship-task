import { create } from 'zustand'

export interface ToastMessage {
  id: number
  text: string
  action?: { label: string; run: () => void }
}

interface ToastState {
  toast: ToastMessage | null
  show: (text: string, action?: ToastMessage['action']) => void
  dismiss: () => void
}

let nextId = 1
export const useToast = create<ToastState>()((set) => ({
  toast: null,
  show: (text, action) => set({ toast: { id: nextId++, text, action } }),
  dismiss: () => set({ toast: null }),
}))
