'use client'
// hooks/use-on-device-readiness.ts

import { useState, useEffect } from 'react'
import { checkOnDeviceReadiness, type OnDeviceReadiness } from '@/lib/hybrid-ai'

export function useOnDeviceReadiness () {
  const [readiness, setReadiness] = useState<OnDeviceReadiness | null>(null)
  const [checking, setChecking]   = useState(true)

  useEffect(() => {
    checkOnDeviceReadiness().then(r => {
      setReadiness(r)
      setChecking(false)
    })
  }, [])

  const recheck = () => {
    setChecking(true)
    checkOnDeviceReadiness().then(r => {
      setReadiness(r)
      setChecking(false)
    })
  }

  return { readiness, checking, recheck }
}
