import type { SVGProps } from 'react'

const base = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

type Props = SVGProps<SVGSVGElement>

export const IconoBolsa = (p: Props) => (
  <svg {...base} {...p}>
    <path d="M5 8h14l-1 12H6L5 8Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
)

export const IconoLupa = (p: Props) => (
  <svg {...base} {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m20 20-4.2-4.2" />
  </svg>
)

export const IconoCerrar = (p: Props) => (
  <svg {...base} {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
)

export const IconoFiltros = (p: Props) => (
  <svg {...base} {...p}>
    <path d="M4 7h16M7 12h10M10 17h4" />
  </svg>
)

export const IconoMenos = (p: Props) => (
  <svg {...base} {...p}>
    <path d="M6 12h12" />
  </svg>
)

export const IconoMas = (p: Props) => (
  <svg {...base} {...p}>
    <path d="M12 6v12M6 12h12" />
  </svg>
)

export const IconoWhatsApp = (p: Props) => (
  <svg {...base} width={20} height={20} strokeWidth={1.8} {...p}>
    <path d="M12 3.5a8.5 8.5 0 0 0-7.3 12.9L3.5 20.5l4.300-1.100A8.500 8.500 0 1 0 12 3.500Z" />
    <path d="M9 9.500c0 3 2.500 5.500 5.500 5.500" />
  </svg>
)
