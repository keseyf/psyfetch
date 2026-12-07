import { useEffect, useRef } from 'react'
import { FaCopy, FaDownload, FaMagnifyingGlass, FaXmark } from 'react-icons/fa6'

const STEPS = [
  { icon: FaCopy, title: 'COPIE O LINK', text: 'No TikTok, YouTube, Instagram ou X, toque em compartilhar e copie.' },
  { icon: FaMagnifyingGlass, title: 'INVESTIGUE', text: 'Cole aqui. A gente mostra o vídeo antes de baixar.' },
  { icon: FaDownload, title: 'EXTRAIA', text: 'Escolha a qualidade e salve o MP4. Não feche a aba.' },
]

export function Tutorial({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = dialog.current!
    element.showModal() // foco preso e Esc de graça
    return () => element.close()
  }, [])

  return (
    <dialog ref={dialog} onCancel={onClose} aria-labelledby="tutorial-title"
      className="m-auto w-[min(92vw,30rem)] animate-rise border-2 border-blood bg-void p-6 text-bone backdrop:bg-black/85">
      <div className="flex items-start justify-between">
        <div>
          <p className="m-0 font-tape text-xs text-blood">FITA Nº 01 — ASSISTA ANTES</p>
          <h2 id="tutorial-title" className="m-0 mt-2 font-poster text-2xl">COMO SOBREVIVER</h2>
        </div>
        <button onClick={onClose} aria-label="Fechar" className="p-1 text-xl hover:text-blood"><FaXmark /></button>
      </div>
      <ol className="my-5 list-none space-y-4 p-0">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <li key={title} className="flex animate-rise gap-4" style={{ animationDelay: `${150 + i * 150}ms` }}>
            <span className="grid size-11 shrink-0 place-items-center border border-blood text-blood"><Icon /></span>
            <div>
              <h3 className="m-0 text-sm font-bold tracking-[.2em]">{i + 1}. {title}</h3>
              <p className="m-0 mt-1 text-bone/70">{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="font-tape text-xs text-bone/50">Regra da casa: 10 pedidos em 1 minuto e a porta tranca por 60 segundos.</p>
      <button onClick={onClose} className="w-full bg-blood pt-3 pb-2.5 font-poster text-void transition hover:bg-bone">ENTRAR</button>
    </dialog>
  )
}
