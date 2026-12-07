import { FaArrowUpRightFromSquare, FaCircleQuestion } from 'react-icons/fa6'

export function Header({ onHelp }: { onHelp: () => void }) {
  return (
    <header className="relative z-10 flex items-center justify-between gap-3 px-5 py-4 sm:px-8">
      <span className="font-poster text-xl text-blood">PSY.FETCH</span>
      <span className="hidden items-center gap-2 font-tape text-xs text-bone/50 md:flex">
        <i className="size-2 animate-blink rounded-full bg-blood" /> REC
      </span>
      <nav className="flex items-center gap-4 text-sm font-bold tracking-[.2em]">
        <button onClick={onHelp} className="flex items-center gap-2 text-bone/70 transition hover:text-blood" aria-label="Abrir tutorial">
          <FaCircleQuestion /> <span className="hidden sm:inline">TUTORIAL</span>
        </button>
        <a href="https://psyflpi.vercel.app" target="_blank" rel="noopener noreferrer"
          className="flex items-center gap-2 border border-bone/70 px-3 pt-2 pb-1.5 transition hover:border-blood hover:bg-blood hover:text-void">
          PSY.FLPI <FaArrowUpRightFromSquare className="text-xs" />
        </a>
      </nav>
    </header>
  )
}
