import { useEffect, useRef, useState, type DragEvent } from 'react'
import { FaArrowLeft, FaArrowRight, FaFileArrowDown, FaFolderOpen, FaRotateRight, FaSkull, FaTrash } from 'react-icons/fa6'
import { buildPdf, type PageSize, type Photo } from '../lib/pdf'

const MAX_PHOTOS = 30
const MAX_MB = 20
let nextId = 0

export function Dossier() {
  const [photos, setPhotos] = useState<Photo[]>([])
  const [size, setSize] = useState<PageSize>('a4')
  const [name, setName] = useState('dossie')
  const [progress, setProgress] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)
  const [over, setOver] = useState(false)
  const dragged = useRef<string | null>(null)
  const all = useRef<Photo[]>([])
  all.current = photos
  const busy = progress !== null

  useEffect(() => () => all.current.forEach((p) => URL.revokeObjectURL(p.preview)), [])

  function add(list: FileList | null) {
    if (!list || busy) return
    const files = [...list]
    const valid = files.filter((f) => f.type.startsWith('image/') && f.size <= MAX_MB * 1024 * 1024)
    const accepted = valid.slice(0, MAX_PHOTOS - photos.length)
    setError(accepted.length < files.length ? `Algumas ficaram de fora: só imagens de até ${MAX_MB} MB, no máximo ${MAX_PHOTOS}.` : '')
    setDone(false)
    setPhotos((current) => [
      ...current,
      ...accepted.map((file) => ({ id: String(++nextId), file, preview: URL.createObjectURL(file), rotation: 0 })),
    ])
  }

  function move(id: string, to: number) {
    setDone(false)
    setPhotos((current) => {
      const from = current.findIndex((p) => p.id === id)
      if (from < 0 || to < 0 || to >= current.length) return current
      const next = [...current]
      next.splice(to, 0, ...next.splice(from, 1))
      return next
    })
  }

  function rotate(id: string) {
    setDone(false)
    setPhotos((current) => current.map((p) => (p.id === id ? { ...p, rotation: p.rotation + 90 } : p)))
  }

  function remove(photo: Photo) {
    URL.revokeObjectURL(photo.preview)
    setDone(false)
    setPhotos((current) => current.filter((p) => p.id !== photo.id))
  }

  function drop(event: DragEvent) {
    event.preventDefault()
    setOver(false)
    if (!dragged.current) add(event.dataTransfer.files)
  }

  async function generate() {
    setProgress(0)
    setError('')
    setDone(false)
    try {
      const blob = await buildPdf(photos, size, setProgress)
      const href = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = href
      anchor.download = `${name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'dossie'}.pdf`
      anchor.click()
      setTimeout(() => URL.revokeObjectURL(href), 10_000)
      setDone(true)
    } catch {
      setError('Uma das fotos não abriu. Formatos como HEIC precisam virar JPG antes.')
    } finally {
      setProgress(null)
    }
  }

  return (
    <section className="mx-auto w-full max-w-3xl" onDragOver={(e) => { e.preventDefault(); if (!dragged.current) setOver(true) }}
      onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false) }} onDrop={drop}>
      <label className={`group flex cursor-pointer flex-col items-center gap-3 border-2 border-dashed px-4 text-center transition-all duration-300 focus-within:border-bone hover:border-blood hover:bg-blood/5 ${photos.length ? 'py-5' : 'py-12'} ${over ? 'scale-105 border-blood bg-blood/15' : 'border-blood/60 bg-black/50'}`}>
        <FaFolderOpen className={`text-4xl text-blood transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-125 ${over ? 'animate-bounce' : ''}`} />
        <span className="font-poster text-lg">{over ? 'SOLTE AS EVIDÊNCIAS' : photos.length ? 'ADICIONAR MAIS FOTOS' : 'ARRASTE AS FOTOS OU CLIQUE'}</span>
        <span className="font-tape text-xs text-bone/50">nada sai do seu aparelho</span>
        <input type="file" accept="image/*" multiple disabled={busy} className="sr-only"
          onChange={(e) => { add(e.target.files); e.target.value = '' }} />
      </label>

      {error && <p role="alert" className="flex animate-shake items-center gap-2 font-tape text-sm text-blood"><FaSkull className="shrink-0" /> {error}</p>}

      {photos.length > 0 && (
        <>
          <ol className="mt-6 grid list-none grid-cols-2 gap-4 p-0 sm:grid-cols-4">
            {photos.map((photo, i) => (
              <li key={photo.id} draggable={!busy}
                onDragStart={() => (dragged.current = photo.id)}
                onDragEnter={() => dragged.current && move(dragged.current, i)}
                onDragEnd={() => (dragged.current = null)}
                className="animate-drop cursor-grab border border-bone/25 bg-black/80 p-2 transition duration-300 hover:z-10 hover:-rotate-2 hover:scale-105 hover:border-blood">
                <div className="grid aspect-square place-items-center overflow-hidden bg-dried/20">
                  <img src={photo.preview} alt={photo.file.name} draggable={false} style={{ transform: `rotate(${photo.rotation}deg)` }}
                    className="max-h-full max-w-full object-contain transition-transform duration-500" />
                </div>
                <p className="m-0 mt-2 font-tape text-[11px] text-blood">EVIDÊNCIA {String(i + 1).padStart(2, '0')}</p>
                <div className="mt-1 flex justify-between">
                  {[
                    { label: 'Mover para antes', icon: FaArrowLeft, off: i === 0, act: () => move(photo.id, i - 1) },
                    { label: 'Girar', icon: FaRotateRight, off: false, act: () => rotate(photo.id) },
                    { label: 'Remover', icon: FaTrash, off: false, act: () => remove(photo) },
                    { label: 'Mover para depois', icon: FaArrowRight, off: i === photos.length - 1, act: () => move(photo.id, i + 1) },
                  ].map(({ label, icon: Icon, off, act }) => (
                    <button key={label} type="button" onClick={act} disabled={off || busy} aria-label={label} title={label}
                      className="p-2 text-bone/70 transition enabled:hover:scale-125 enabled:hover:text-blood disabled:opacity-20">
                      <Icon />
                    </button>
                  ))}
                </div>
              </li>
            ))}
          </ol>

          <div className="mt-6 flex animate-rise flex-col gap-3 sm:flex-row">
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} aria-label="Nome do arquivo"
              className="min-w-0 flex-1 border border-bone/40 bg-black/60 px-4 py-3 font-tape text-sm text-bone outline-none focus:border-blood" />
            <div className="flex" role="group" aria-label="Tamanho da página">
              {([['a4', 'A4'], ['photo', 'TAMANHO DA FOTO']] as const).map(([value, label]) => (
                <button key={value} type="button" onClick={() => setSize(value)} aria-pressed={size === value} disabled={busy}
                  className={`flex-1 border px-4 py-3 text-xs font-bold tracking-widest transition ${size === value ? 'border-blood bg-blood text-void' : 'border-bone/40 hover:border-blood'}`}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          <button onClick={generate} disabled={busy}
            className="sweep mt-4 flex w-full items-center justify-center gap-3 bg-blood py-4 font-poster text-void transition enabled:hover:scale-[1.02] disabled:opacity-60">
            <FaFileArrowDown /> {busy ? `MONTANDO O ARQUIVO… ${progress}%` : `FECHAR O DOSSIÊ (${photos.length})`}
          </button>
          {busy && <div className="h-1 bg-bone/10"><div className="h-full bg-bone transition-[width]" style={{ width: `${progress}%` }} /></div>}
        </>
      )}

      {done && <p role="status" className="animate-stamp mx-auto mt-6 w-fit -rotate-3 border-4 border-blood px-5 py-2 font-poster text-xl text-blood">CASO ARQUIVADO</p>}
    </section>
  )
}
