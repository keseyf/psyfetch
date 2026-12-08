import { useEffect, useState } from 'react'
import { FaFilePdf, FaVideo } from 'react-icons/fa6'
import { Atmosphere } from './components/Atmosphere'
import { Dossier } from './components/Dossier'
import { Downloader } from './components/Downloader'
import { Footer } from './components/Footer'
import { Header } from './components/Header'
import { Title } from './components/Title'
import { Tutorial } from './components/Tutorial'

const SEEN = 'psyfetch:tutorial'

const TABS = [
  { id: 'video', label: 'VÍDEO', icon: FaVideo },
  { id: 'pdf', label: 'FOTO → PDF', icon: FaFilePdf },
] as const

type Tab = (typeof TABS)[number]['id']

const tabFromHash = (): Tab => (location.hash === '#pdf' ? 'pdf' : 'video')

function firstVisit() {
  try {
    return !localStorage.getItem(SEEN)
  } catch {
    return true
  }
}

export default function App() {
  const [tutorial, setTutorial] = useState(firstVisit)
  const [tab, setTab] = useState<Tab>(tabFromHash)

  useEffect(() => {
    const change = () => setTab(tabFromHash())
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])

  useEffect(() => {
    // Quem troca de aba recebe um recado.
    const title = document.title
    const visibility = () => { document.title = document.hidden ? 'volte… ainda estou aqui' : title }
    document.addEventListener('visibilitychange', visibility)
    return () => {
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [])

  function close() {
    try { localStorage.setItem(SEEN, '1') } catch { /* sem armazenamento */ }
    setTutorial(false)
  }

  return (
    <div className="relative flex min-h-dvh flex-col">
      <Atmosphere />

      <Header onHelp={() => setTutorial(true)} />

      <main className="relative z-10 flex flex-1 flex-col justify-center px-5 py-6">
        <nav aria-label="Ferramentas" className="mx-auto mb-8 grid w-full max-w-sm grid-cols-2 border border-bone/30 bg-black/60">
          {TABS.map(({ id, label, icon: Icon }) => (
            <a key={id} href={`#${id}`} aria-current={tab === id ? 'page' : undefined}
              className={`flex items-center justify-center gap-2 pt-3 pb-2.5 text-sm font-bold tracking-widest transition-all duration-300 ${tab === id ? 'bg-blood text-void' : 'text-bone/70 hover:tracking-[.2em] hover:text-blood'}`}>
              <Icon /> {label}
            </a>
          ))}
        </nav>

        <div key={tab} className="mb-8 animate-rise text-center">
          <p className="m-0 font-poster text-base text-blood uppercase sm:text-2xl">
            {tab === 'video' ? '“Todo link deixa um rastro.”' : '“Toda foto guarda um segredo.”'}
          </p>
          <p className="m-0 mt-6 flex justify-center gap-8 text-sm font-bold tracking-[.2em] sm:gap-32">
            {(tab === 'video' ? ['COLE', 'INVESTIGUE', 'BAIXE'] : ['JUNTE', 'ORDENE', 'ARQUIVE']).map((word, i) => (
              <span key={word} className="animate-rise" style={{ animationDelay: `${i * 150}ms` }}>{word}</span>
            ))}
          </p>
          <Title />
          {tab === 'video' ? (
            <>
              <p className="m-0 mt-3 text-sm font-bold tracking-[.2em]">VÍDEOS ARRANCADOS DO SUBMUNDO, SEM MARCA D’ÁGUA*</p>
              <p className="m-0 mt-1 text-xs text-bone/40">*no TikTok. Marcas gravadas no próprio vídeo continuam.</p>
            </>
          ) : (
            <p className="m-0 mt-3 text-sm font-bold tracking-[.2em]">SUAS FOTOS VIRAM UM DOSSIÊ EM PDF</p>
          )}
        </div>

        {/* os dois ficam montados: trocar de aba não perde o download nem as fotos */}
        <div hidden={tab !== 'video'} className="animate-rise"><Downloader /></div>
        <div hidden={tab !== 'pdf'} className="animate-rise"><Dossier /></div>
      </main>

      <div aria-hidden className="relative z-10 mt-6 -rotate-1 overflow-hidden bg-blood py-1 font-poster text-sm text-void">
        <div className="marquee">
          {[0, 1].map((n) => (
            <span key={n} className="whitespace-nowrap">{'NÃO OLHE PARA TRÁS ✦ A FITA CONTINUA RODANDO ✦ TODO ARQUIVO TEM UM DONO ✦ '.repeat(3)}</span>
          ))}
        </div>
      </div>


      <Footer />
      {tutorial && <Tutorial onClose={close} />}
    </div>
  )
}
