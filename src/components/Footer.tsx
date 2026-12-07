export function Footer() {
  return (
    <footer className="relative z-10 flex flex-col items-center gap-4 px-5 py-8 text-center">
      <div className="flex border-2 border-bone text-left">
        <div className="grid place-items-center border-r-2 border-bone px-3 py-1">
          <span className="text-[9px] font-bold">RATED</span>
          <span className="font-poster text-xl text-blood">Ψ</span>
        </div>
        <p className="m-0 px-3 py-2 text-[11px] font-bold leading-snug">
          BAIXE APENAS O QUE VOCÊ TEM DIREITO DE USAR.<br />OS CRÉDITOS SÃO DE QUEM CRIOU.
        </p>
      </div>
      <p className="m-0 text-xs tracking-[.2em] text-bone/50">© 2026 PSY.COMPANY</p>
    </footer>
  )
}
