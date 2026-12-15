/**
 * ÚNICO archivo de configuración técnica del sitio.
 *
 * Pegá acá las URLs que da Google Sheets en
 * Archivo > Compartir > Publicar en la web (formato CSV), una por hoja.
 * Si alguna queda vacía o no responde, el sitio usa la copia local
 * que está en public/datos/.
 */
export const FUENTES = {
  /** Hoja "productos" publicada como CSV. */
  urlProductos:
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vQ62k97H8I6BOHnnyoOMOXma_PjwcwqseJuLOJG_Xjs7G4I35bO7vURELKl4Dc2FyePtKDhJquAHgZw/pub?gid=0&single=true&output=csv',
  /** Hoja "config" publicada como CSV. */
  urlConfig:
    'https://docs.google.com/spreadsheets/d/e/2PACX-1vQ62k97H8I6BOHnnyoOMOXma_PjwcwqseJuLOJG_Xjs7G4I35bO7vURELKl4Dc2FyePtKDhJquAHgZw/pub?gid=985682457&single=true&output=csv',

  /** Copias locales (relativas a la raíz del sitio). */
  localProductos: 'datos/catalogo-senda-olfativa.csv',
  localConfig: 'datos/config.csv',

  /** Cuánto esperar a la planilla antes de usar la copia local (ms). */
  tiempoMaximoMs: 8000,
}

/**
 * Número de WhatsApp de prueba. Si está definido, reemplaza al de la planilla
 * para no mandarle mensajes reales al vendedor mientras se desarrolla.
 * Se define en .env.local (VITE_WHATSAPP_PRUEBA) y no se sube al repo.
 * En producción no se define y se usa el número de la hoja "config".
 */
export const WHATSAPP_PRUEBA: string = (import.meta.env?.VITE_WHATSAPP_PRUEBA ?? '').trim()
