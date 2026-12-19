import { useEffect, useState } from 'react'
import { useToast } from '@/store/toast'
import css from './Toast.module.css'

export function Toast() {
  const { toast, dismiss } = useToast()
  const [held, setHeld] = useState(false)

  useEffect(() => {
    if (!toast || held) return
    const timer = setTimeout(dismiss, toast.action ? 7000 : 3500)
    return () => clearTimeout(timer)
  }, [toast, held, dismiss])

  return (
    <div className={css.region} role="status">
      {toast && (
        <div key={toast.id} className={css.toast} onPointerEnter={() => setHeld(true)} onPointerLeave={() => setHeld(false)}
          onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          <span>{toast.text}</span>
          {toast.action && (
            <button type="button" onClick={() => { toast.action?.run(); setHeld(false); dismiss() }}>{toast.action.label}</button>
          )}
        </div>
      )}
    </div>
  )
}
