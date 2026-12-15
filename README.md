# Senda Olfativa · catálogo con carrito a WhatsApp

Catálogo estático de perfumes y decants. El cliente arma su pedido y el sitio abre WhatsApp con el
mensaje ya escrito. Todo el contenido (perfumes, precios, stock, fotos, textos) vive en una planilla
de Google Sheets que la página lee cada vez que se abre: un cambio en una celda se ve al recargar,
sin build ni deploy.

No es un ecommerce: no hay pagos online, cuentas, backend ni base de datos.

## Correrlo

Hace falta Node 20 o superior.

```bash
npm install
npm run dev
```

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm test` | Tests unitarios (Vitest) |
| `npm run build` | Chequeo de tipos y build de producción en `dist/` |
| `npm run preview` | Sirve `dist/` para probar el build |

Stack: Vite, React, TypeScript y Tailwind. Sin otras dependencias en runtime (el parser de CSV es
propio y la tipografía va incluida en el build).

## De dónde salen los datos

1. La página intenta leer las dos hojas de la planilla publicadas como CSV.
2. Si una URL está vacía, no responde en 8 segundos, o devuelve algo que no es un CSV con productos,
   usa la copia local de `public/datos/`:
   - `catalogo-senda-olfativa.csv` (hoja `productos`)
   - `config.csv` (hoja `config`)

Por eso el sitio funciona apenas se clona, sin planilla. La hoja `config` de la planilla pisa a la
copia local clave por clave: si una clave falta en la planilla se usa la local.

Las columnas y claves están documentadas en [plantilla-planilla.md](plantilla-planilla.md).

## Conectar la planilla

1. Crear una planilla de Google Sheets con dos hojas: `productos` y `config`. Lo más rápido es
   importar los dos CSV de `public/datos/` (Archivo > Importar > Subir > "Insertar hojas nuevas") y
   renombrar las hojas.
2. Archivo > Compartir > **Publicar en la web**. Elegir la hoja `productos`, formato **Valores
   separados por comas (.csv)**, y tocar Publicar. Copiar el link.
3. Repetir para la hoja `config`. Son dos links distintos (cambia el `gid`).
4. Pegar los dos links en [src/config.ts](src/config.ts):

   ```ts
   export const FUENTES = {
     urlProductos: 'https://docs.google.com/spreadsheets/d/e/XXXX/pub?gid=0&single=true&output=csv',
     urlConfig: 'https://docs.google.com/spreadsheets/d/e/XXXX/pub?gid=123456&single=true&output=csv',
     ...
   }
   ```

5. Hacer build y deploy una sola vez. A partir de ahí todo se maneja desde la planilla.

A tener en cuenta:

- Publicar cada hoja por separado. Si se publica "Todo el documento", el link trae solo la primera
  hoja.
- Google tarda hasta unos 5 minutos en reflejar un cambio en el CSV publicado.
- "Publicar en la web" hace públicos los datos de esas hojas. No poner ahí nada privado.
- La columna `imagen` acepta un link `https://...` o una ruta a una foto incluida en el sitio
  (`fotos/hawas.jpg`, dentro de `public/fotos/`). Las fotos actuales salieron del catálogo original.
- Para confirmar que la página está leyendo la planilla, cambiar un valor (por ejemplo `aviso`) y
  recargar.

## Número de WhatsApp de prueba

Para no mandarle mensajes reales al vendedor mientras se desarrolla, crear `.env.local` (no se sube
al repo) a partir de `.env.example`:

```
VITE_WHATSAPP_PRUEBA=5491100000000
```

Mientras esa variable exista, todos los links `wa.me` usan ese número en vez del de la planilla, y
el pie lo avisa ("Modo prueba"). En producción no hay que definirla.

Alternativa sin tocar el entorno: cambiar la clave `whatsapp` en la hoja `config` (o en
`public/datos/config.csv`).

## Deploy

El build es una carpeta estática (`dist/`) con rutas relativas, así que sirve en cualquier hosting.

### Vercel

1. Subir el repo a GitHub.
2. En vercel.com: Add New > Project > importar el repo. Detecta Vite solo
   (build `npm run build`, salida `dist`).
3. Deploy. No definir `VITE_WHATSAPP_PRUEBA` en las variables de entorno.

Dominio propio: Project > Settings > Domains > agregar el dominio. Vercel muestra los registros DNS a
cargar donde se compró el dominio (un `A` para el dominio raíz y un `CNAME` para `www`). El
certificado HTTPS se emite solo.

### Netlify

1. Subir el repo a GitHub.
2. En app.netlify.com: Add new site > Import an existing project. Build command `npm run build`,
   publish directory `dist`.
3. Deploy.

Dominio propio: Domain management > Add a domain, y cargar los registros DNS que indica (o delegar
los DNS a Netlify). HTTPS automático.

### GitHub Pages

Funciona sin cambios porque el build usa rutas relativas: publicar el contenido de `dist/` (por
ejemplo con una GitHub Action que corra `npm ci && npm run build` y suba `dist`).

## Estructura

```
public/datos/        copia local de las dos hojas (respaldo y demo)
public/fotos/        fotos de los perfumes incluidas en el sitio (columna imagen: fotos/nombre.jpg)
src/config.ts        URLs de la planilla y WhatsApp de prueba (único archivo de configuración)
src/lib/             lógica pura, con tests
  csv.ts             parser CSV y normalización de encabezados
  precios.ts         limpieza y formato de precios
  uso.ts             texto libre de "uso" -> etiquetas de estación, momento y género
  productos.ts       fila de la planilla -> producto; reglas de stock
  filtros.ts         búsqueda, filtros y orden
  carrito.ts         ítems, renglones y totales
  whatsapp.ts        mensaje del pedido y link wa.me
  configTienda.ts    hoja config -> configuración
  datos.ts           carga desde la planilla con respaldo local
  imagen.ts          links de imagen (convierte los de Google Drive)
src/hooks/           carga de datos, carrito con localStorage, ruta por hash
src/components/      interfaz
tests/               tests unitarios
```

## Comportamiento ante datos rotos

- Fila sin nombre o ilegible: se omite, el resto carga.
- Precios con `$`, puntos, comas o espacios: se limpian. Vacío o ilegible cuenta como "sin precio".
- `si`, `Sí`, `SI`, `x`, `true`, `1` cuentan como sí. Cualquier otra cosa (o vacío) es no.
- Encabezados y claves: no importan mayúsculas, espacios ni acentos.
- Imagen que no carga: se muestra el frasco genérico.
- Un producto del carrito que se quedó sin stock o se quitó de la planilla: se avisa en el carrito y
  no se incluye en el pedido. Los precios del carrito son siempre los de la planilla en ese momento.
- `localStorage` no disponible: el carrito funciona en memoria.

## Estéticas y barra de demo

El sitio tiene cuatro temas de color, tres vistas del catálogo (grilla, carrusel por marca, lista),
dos tipografías y una edición especial de Navidad. Se fijan desde la hoja `config` con las claves
`tema`, `vista`, `tipografia`, `evento` y `texto_evento` (ver
[plantilla-planilla.md](plantilla-planilla.md)).

Mientras `demo` esté en `si`, arriba aparece una barra con el botón "Estéticas" para probarlas en
vivo. Lo que se elige ahí se guarda solo en ese navegador y no cambia la planilla.

## Quitar la etiqueta "Demo"

En la hoja `config`, poner `no` en la clave `demo` (o borrar la fila). Desaparecen la etiqueta del
pie y la barra de estéticas.
