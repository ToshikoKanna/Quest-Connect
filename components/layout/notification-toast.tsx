'use client'
// components/layout/notification-toast.tsx

import { useEffect } from 'react'
import { useAppStore } from '@/hooks/use-app-store'

export function NotificationToast () {
  const { state, dispatch } = useAppStore()

  useEffect(() => {
    if (!state.notification) return
    const t = setTimeout(() => dispatch({ type: 'NOTIFY', payload: null }), 4000)
    return () => clearTimeout(t)
  }, [state.notification, dispatch])

  if (!state.notification) return null

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm animate-in slide-in-from-bottom-4 duration-300">
      <div className="rounded-xl border border-white/20 bg-white/10 backdrop-blur-xl px-5 py-3 text-sm text-white shadow-2xl">
        {state.notification}
      </div>
    </div>
  )
}
