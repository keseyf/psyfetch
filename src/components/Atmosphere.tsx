import { useEffect, useRef } from 'react'

const DUST = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: -((i * 13) % 17),
  duration: 12 + ((i * 7) % 11),
  size: 1 + (i % 3),
}))

/** Fundo: feixe, riscos de película, poeira, lanterna e a mira no cursor. */
export function Atmosphere() {
  const cross = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      document.documentElement.style.setProperty('--x', `${e.clientX}px`)
      document.documentElement.style.setProperty('--y', `${e.clientY}px`)
      if (cross.current) {
        cross.current.style.opacity = '1'
        cross.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`
      }
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  return (
    <div aria-hidden>
      <div className="pointer-events-none fixed inset-y-0 left-1/2 w-24 -translate-x-1/2 animate-beam bg-blood/15 blur-3xl" />
      <div className="scratch" style={{ left: '37%' }} />
      <div className="scratch [animation-delay:-4s]" style={{ left: '86%' }} />
      {DUST.map((d, i) => (
        <i key={i} className="dust" style={{ left: `${d.left}%`, width: d.size, height: d.size, animationDelay: `${d.delay}s`, animationDuration: `${d.duration}s` }} />
      ))}
      <div className="flashlight" />
      <div className="vignette" />
      <div className="grain" />
      <div ref={cross} className="cross" />
    </div>
  )
}
