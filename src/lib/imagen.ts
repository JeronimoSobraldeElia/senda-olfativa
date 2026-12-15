/**
 * Devuelve una URL de imagen usable en <img>, o '' si no sirve.
 * Los links de "compartir" de Google Drive no son imágenes directas:
 * se convierten al link de miniatura, que sí lo es.
 */
export function urlDeImagen(valor: unknown, base = ''): string {
  const t = String(valor ?? '').trim()
  // Foto incluida en el sitio: "fotos/hawas.jpg" (ruta relativa a la raíz del sitio).
  if (/^[\w-]+(\/[\w.-]+)*\.(jpe?g|png|webp|avif)$/i.test(t)) return `${base}${t}`
  if (!/^https?:\/\//i.test(t)) return ''
  const drive =
    t.match(/drive\.google\.com\/file\/d\/([\w-]+)/) ??
    t.match(/drive\.google\.com\/(?:open|uc|thumbnail)\?(?:.*&)?id=([\w-]+)/)
  if (drive) return `https://drive.google.com/thumbnail?id=${drive[1]}&sz=w800`
  return t
}
