import { useEffect, useState } from 'react'

const TONOS = ['#efe7da', '#e9e4dc', '#ece3d8', '#e6e3da', '#f0e6dc']

function tonoPara(texto: string): string {
  let suma = 0
  for (let i = 0; i < texto.length; i++) suma = (suma + texto.charCodeAt(i)) % 997
  return TONOS[suma % TONOS.length]
}

/** Frasco genérico dibujado en línea, sobre un tono suave que varía por perfume. */
function Placeholder({ semilla }: { semilla: string }) {
  return (
    <div
      className="flex h-full w-full items-center justify-center"
      style={{ background: tonoPara(semilla) }}
      aria-hidden
    >
      <svg
        viewBox="0 0 64 96"
        className="h-[52%] w-auto text-bronce/60"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      >
        <rect x="25" y="6" width="14" height="12" rx="2" />
        <path d="M28 18v8h8v-8" />
        <rect x="12" y="26" width="40" height="62" rx="7" />
        <path d="M20 48h24M20 56h14" strokeLinecap="round" opacity="0.6" />
      </svg>
    </div>
  )
}

interface Props {
  src: string
  /** Texto para generar el tono del placeholder (nombre del perfume). */
  semilla: string
  className?: string
}

/** Foto del producto con carga diferida. Si no hay o falla, muestra el placeholder. */
export function Imagen({ src, semilla, className = '' }: Props) {
  const [fallo, setFallo] = useState(false)
  useEffect(() => setFallo(false), [src])

  return (
    <div className={`overflow-hidden bg-arena ${className}`}>
      {src && !fallo ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setFallo(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <Placeholder semilla={semilla} />
      )}
    </div>
  )
}
