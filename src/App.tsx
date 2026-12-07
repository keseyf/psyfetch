import { useEffect, useState } from 'react'
import { Downloader } from './components/Downloader'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Tutorial } from './components/Tutorial'

const SEEN = 'psyfetch:tutorial'

function firstVisit() {
  try {
    return !localStorage.getItem(SEEN)
  } catch {
    return true
  }
}

export default function App() {
  const [tutorial, setTutorial] = useState(firstVisit)

  useEffect(() => {
    const move = (e: PointerEvent) => {
      document.documentElement.style.setProperty('--x', `${e.clientX}px`)
      document.documentElement.style.setProperty('--y', `${e.clientY}px`)
    }
    // Quem troca de aba recebe um recado.
    const title = document.title
    const visibility = () => { document.title = document.hidden ? 'volte… ainda estou aqui' : title }
    window.addEventListener('pointermove', move)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      window.removeEventListener('pointermove', move)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])

  function close() {
    try { localStorage.setItem(SEEN, '1') } catch { /* sem armazenamento */ }
    setTutorial(false)
  }

  return (
    <div className="relative flex min-h-dvh flex-col">
      <div aria-hidden className="pointer-events-none fixed inset-y-0 left-1/2 w-40 -translate-x-1/2 animate-beam bg-blood/20 blur-3xl" />
      <div aria-hidden className="flashlight" />
      <div aria-hidden className="grain" />

      <Header onHelp={() => setTutorial(true)} />

      <main className="relative z-10 flex flex-1 flex-col justify-center px-5 py-8">
        <div className="mb-8 animate-rise text-center">
          <p className="m-0 font-poster text-base text-blood uppercase sm:text-2xl">“Todo link deixa um rastro.”</p>
          <p className="m-0 mt-6 flex justify-center gap-8 text-sm font-bold tracking-[.2em] sm:gap-32">
            <span>COLE</span><span>INVESTIGUE</span><span>BAIXE</span>
          </p>
          <h1 className="glitch m-0 font-poster text-[clamp(3rem,13vw,10rem)] leading-none text-blood">
            PSY.<span className="inline-block translate-y-1 -skew-x-6">F</span>ETCH
          </h1>
          <p className="m-0 mt-3 text-sm font-bold tracking-[.2em]">VÍDEOS ARRANCADOS DO OUTRO LADO, SEM MARCA D’ÁGUA*</p>
          <p className="m-0 mt-1 text-xs text-bone/40">*no TikTok. Marcas gravadas no próprio vídeo continuam.</p>
        </div>
        <Downloader />
      </main>

      <Footer />
      {tutorial && <Tutorial onClose={close} />}
    </div>
  )
}
