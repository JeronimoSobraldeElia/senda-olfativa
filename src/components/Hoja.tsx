import { useEffect, useRef, type ReactNode } from 'react'
import { IconoCerrar } from './Iconos'

interface Props {
  titulo: string
  alCerrar: () => void
  children: ReactNode
  /** Zona fija al pie (totales, botón principal). */
  pie?: ReactNode
}

/**
 * Panel modal sobre <dialog> nativo: atrapa el foco, cierra con Esc
 * y con un toque afuera, y bloquea el scroll del fondo.
 */
export function Hoja({ titulo, alCerrar, children, pie }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialogo = ref.current
    if (dialogo && !dialogo.open) dialogo.showModal()
    document.documentElement.classList.add('sin-scroll')
    return () => {
      document.documentElement.classList.remove('sin-scroll')
      if (dialogo?.open) dialogo.close()
    }
  }, [])

  return (
    <dialog
      ref={ref}
      className="hoja"
      aria-label={titulo}
      onCancel={(e) => {
        e.preventDefault()
        alCerrar()
      }}
      onClick={(e) => {
        if (e.target === ref.current) alCerrar()
      }}
    >
      <header className="flex shrink-0 items-center justify-between gap-3 border-b border-borde px-5 py-3">
        <h2 className="font-titulo text-2xl font-semibold leading-tight">{titulo}</h2>
        <button
          type="button"
          onClick={alCerrar}
          aria-label="Cerrar"
          className="-mr-2 flex h-11 w-11 items-center justify-center rounded-full text-humo hover:bg-arena hover:text-tinta"
        >
          <IconoCerrar />
        </button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
      {pie && (
        <footer className="shrink-0 border-t border-borde bg-papel px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {pie}
        </footer>
      )}
    </dialog>
  )
}
