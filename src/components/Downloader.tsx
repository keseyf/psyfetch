import { useEffect, useRef, useState, type FormEvent } from 'react'
import { FaDownload, FaLock, FaMagnifyingGlass, FaPaste, FaSkull, FaXmark } from 'react-icons/fa6'
import { ApiError, downloadVideo, getInfo, type MediaInfo } from '../lib/api'
import { detectPlatform, PLATFORMS } from '../lib/platform'
import { useCooldown } from '../lib/useCooldown'

type Busy = 'info' | 'download' | null

const WHISPERS = ['Seguindo o rastro…', 'Rebobinando a fita…', 'Descendo ao porão…', 'Não olhe para trás…', 'Tem algo nesse link…']

function Loading({ progress }: { progress: number | null }) {
  const [line, setLine] = useState(0)
  useEffect(() => {
    const timer = setInterval(() => setLine((n) => (n + 1) % WHISPERS.length), 2200)
    return () => clearInterval(timer)
  }, [])
  return (
    <div className="mt-5 animate-rise" role="status">
      <div className="h-2 overflow-hidden border border-blood/60">
        {progress === null
          ? <div className="h-full w-1/4 animate-scan bg-blood" />
          : <div className="h-full bg-blood transition-[width]" style={{ width: `${progress}%` }} />}
      </div>
      <p className="font-tape text-xs text-bone/70">{progress === null ? WHISPERS[line] : `Arrancando do outro lado… ${progress}%`}</p>
    </div>
  )
}

export function Downloader() {
  const [url, setUrl] = useState('')
  const [info, setInfo] = useState<MediaInfo | null>(null)
  const [quality, setQuality] = useState(720)
  const [busy, setBusy] = useState<Busy>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const controller = useRef<AbortController | null>(null)
  const lock = useRef(false) // barra clique duplo antes do React re-renderizar
  const { left, register, block } = useCooldown()
  const platform = detectPlatform(url)
  const blocked = busy !== null || left > 0

  useEffect(() => () => controller.current?.abort(), [])
  useEffect(() => {
    if (busy !== 'download') return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [busy])

  function change(value: string) {
    setUrl(value)
    setInfo(null)
    setError('')
    setDone(false)
  }

  async function run(kind: Exclude<Busy, null>, task: (signal: AbortSignal) => Promise<void>) {
    if (lock.current || left > 0) return
    lock.current = true
    controller.current = new AbortController()
    setBusy(kind)
    setError('')
    setDone(false)
    register(kind === 'download')
    try {
      await task(controller.current.signal)
    } catch (e) {
      if (!controller.current.signal.aborted) {
        if (e instanceof ApiError && e.retryAfter) block(e.retryAfter)
        setError(e instanceof ApiError ? e.message : 'A conexão se perdeu. Tente de novo.')
      }
    } finally {
      lock.current = false
      setBusy(null)
    }
  }

  function investigate(event: FormEvent) {
    event.preventDefault()
    if (!platform) return setError('Esse link não é do TikTok, YouTube, Instagram ou X.')
    run('info', async (signal) => setInfo(await getInfo(url.trim(), signal)))
  }

  const extract = () => run('download', async (signal) => {
    await downloadVideo(url.trim(), quality, setProgress, signal)
    setDone(true)
  })

  async function paste() {
    try {
      change((await navigator.clipboard.readText()).trim())
    } catch {
      setError('O navegador não deixou colar. Use Ctrl+V.')
    }
  }

  return (
    <section className="mx-auto w-full max-w-2xl animate-rise [animation-delay:300ms]">
      <ul className="m-0 mb-4 flex list-none justify-center gap-6 p-0 text-2xl">
        {PLATFORMS.map(({ id, name, icon: Icon }) => (
          <li key={id} title={name} className={`transition duration-300 ${platform?.id === id ? 'scale-150 text-blood drop-shadow-[0_0_10px_var(--color-blood)]' : 'text-bone/40'}`}>
            <Icon aria-label={name} />
          </li>
        ))}
      </ul>

      <form onSubmit={investigate} className={`flex flex-col gap-3 sm:flex-row ${error ? 'animate-shake' : ''}`}>
        <div className="flex flex-1 items-center border-2 border-blood bg-black/50 transition focus-within:shadow-[0_0_30px_rgb(238_38_27/.35)]">
          <input type="url" value={url} onChange={(e) => change(e.target.value)} disabled={busy !== null}
            maxLength={2048} placeholder="cole o link aqui…" aria-label="Link do vídeo" autoComplete="off" spellCheck={false}
            className="min-w-0 flex-1 bg-transparent px-4 py-4 font-tape text-sm text-bone outline-none placeholder:text-bone/35" />
          <button type="button" onClick={url ? () => change('') : paste} disabled={busy !== null}
            className="flex items-center gap-2 px-4 py-4 text-sm font-bold tracking-widest hover:text-blood">
            {url ? <><FaXmark aria-hidden /> LIMPAR</> : <><FaPaste aria-hidden /> COLAR</>}
          </button>
        </div>
        <button disabled={blocked || !url || info !== null}
          className="flex items-center justify-center gap-3 bg-blood px-6 py-4 font-poster text-void transition enabled:hover:scale-105 enabled:hover:bg-bone disabled:opacity-40">
          {left > 0 ? <><FaLock /> {left}s</> : <><FaMagnifyingGlass /> PROUCURAR</>}
        </button>
      </form>

      {error && <p role="alert" className="flex items-center gap-2 font-tape text-sm text-blood"><FaSkull className="shrink-0" /> {error}</p>}
      {busy === 'info' && <Loading progress={null} />}

      {info && (
        <article className="mt-6 grid animate-rise gap-4 border border-bone/30 bg-black/60 p-4 sm:grid-cols-[11rem_1fr]">
          <div className="relative grid h-44 place-items-center overflow-hidden bg-dried/40">
            <FaSkull className="text-4xl text-blood/60" />
            {info.thumbnail && (
              <img src={info.thumbnail} alt="" referrerPolicy="no-referrer" onError={(e) => (e.currentTarget.hidden = true)}
                className="absolute inset-0 size-full object-cover" />
            )}
          </div>
          <div className="min-w-0">
            <p className="m-0 font-tape text-xs text-blood">FITA ENCONTRADA</p>
            <h2 className="m-0 mt-1 line-clamp-2 text-lg font-bold break-words">{info.title}</h2>
            <p className="m-0 text-sm text-bone/60">
              {info.author ?? 'autor desconhecido'}
              {info.duration ? ` · ${Math.floor(info.duration / 60)}:${String(Math.round(info.duration) % 60).padStart(2, '0')}` : ''}
            </p>
            <fieldset className="mt-3 flex flex-wrap gap-2 border-0 p-0" disabled={busy !== null}>
              <legend className="mb-1 text-xs font-bold tracking-[.2em]">QUALIDADE MÁXIMA</legend>
              {[360, 480, 720, 1080].map((q) => (
                <button key={q} type="button" onClick={() => setQuality(q)} aria-pressed={quality === q}
                  className={`border px-3 py-1 font-tape text-xs transition ${quality === q ? 'border-blood bg-blood text-void' : 'border-bone/40 hover:border-blood'}`}>
                  {q}p
                </button>
              ))}
            </fieldset>
            <button onClick={extract} disabled={blocked}
              className="mt-4 flex w-full items-center justify-center gap-3 border-2 border-blood py-3 font-poster text-blood transition enabled:hover:bg-blood enabled:hover:text-void disabled:opacity-40">
              {left > 0 ? <><FaLock /> AGUARDE {left}s</> : <><FaDownload /> EXTRAIR VÍDEO</>}
            </button>
          </div>
        </article>
      )}

      {busy === 'download' && <Loading progress={progress} />}
      {busy && (
        <button onClick={() => controller.current?.abort()} className="mx-auto block font-tape text-xs text-bone/60 underline hover:text-blood">
          cancelar
        </button>
      )}
      {done && <p role="status" className="animate-rise text-center font-poster text-xl">VOCÊ PEGOU A FITA. <span className="text-blood">VÍDEO SALVO NO INVENTARIO.</span></p>}
    </section>
  )
}
