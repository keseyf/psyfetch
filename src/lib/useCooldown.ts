import { useCallback, useEffect, useState } from 'react'

const KEY = 'psyfetch:cooldown'
const MAX = 10
const WINDOW = 60_000
const GAP = 3 // segundos de pausa depois de cada download

function read(): { hits: number[]; until: number } {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '')
    if (Array.isArray(data.hits)) return data
  } catch { /* primeira visita ou armazenamento bloqueado */ }
  return { hits: [], until: 0 }
}

/** Freio na interface (sobrevive a F5). A proteção real fica no back. */
export function useCooldown() {
  const [until, setUntil] = useState(() => read().until)
  const [now, setNow] = useState(Date.now)
  const left = Math.max(0, Math.ceil((until - now) / 1000))

  useEffect(() => {
    if (until <= Date.now()) return
    const timer = setInterval(() => {
      setNow(Date.now())
      if (Date.now() >= until) clearInterval(timer)
    }, 250)
    return () => clearInterval(timer)
  }, [until])

  const block = useCallback((seconds: number, hits: number[] = []) => {
    const next = Date.now() + seconds * 1000
    try {
      localStorage.setItem(KEY, JSON.stringify({ hits, until: next }))
    } catch { /* sem armazenamento */ }
    setNow(Date.now())
    setUntil(next)
  }, [])

  const register = useCallback((gap: boolean) => {
    const hits = [...read().hits.filter((t) => Date.now() - t < WINDOW), Date.now()]
    if (hits.length >= MAX) block(60)
    else block(gap ? GAP : 0, hits)
  }, [block])

  return { left, register, block }
}
