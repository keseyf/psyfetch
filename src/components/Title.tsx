import { useEffect, useState } from 'react'

const TEXT = 'PSY.FETCH'
const FONTS = ['Georgia, serif', '"Space Mono", monospace', 'Impact, sans-serif', '"Times New Roman", serif']
const POSTER = '"Archivo Black", sans-serif'

/** As letras caem trocando de fonte; passar o mouse troca de novo. */
export function Title() {
  const [tick, setTick] = useState(() => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 99 : 0))
  const [hover, setHover] = useState(-1)

  useEffect(() => {
    if (tick >= TEXT.length + 6) return
    const timer = setTimeout(() => setTick(tick + 1), 110)
    return () => clearTimeout(timer)
  }, [tick])

  return (
    <h1 aria-label={TEXT} className="glitch m-0 font-poster text-[clamp(3rem,13vw,10rem)] leading-none text-blood">
      {[...TEXT].map((letter, i) => (
        <span key={i} aria-hidden onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(-1)}
          className="inline-block animate-drop transition-transform duration-200 hover:-translate-y-2 hover:-skew-x-6"
          style={{ animationDelay: `${i * 70}ms`, fontFamily: hover === i || tick < i + 6 ? FONTS[(i + tick) % FONTS.length] : POSTER }}>
          {letter}
        </span>
      ))}
    </h1>
  )
}
