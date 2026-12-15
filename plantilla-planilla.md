# Plantilla de la planilla

La planilla de Google Sheets tiene dos hojas. Los nombres de las hojas no afectan a la página (se
conecta por link), pero conviene llamarlas `productos` y `config`.

Los encabezados toleran mayúsculas, espacios y acentos (`Precio Frasco` y `precio_frasco` son lo
mismo), y el orden de las columnas no importa. Lo que no puede cambiar es la palabra.

## Hoja `productos`

Fila 1: encabezados. Una fila por perfume.

| Columna | Contenido | Obligatoria | Ejemplo |
|---|---|---|---|
| `pagina` | Página del catálogo original. Solo referencia, no se muestra | No | `37` |
| `marca` | Marca. Puede ir vacía | No | `Lattafa` |
| `nombre` | Nombre del perfume. Sin nombre, la fila se ignora | **Sí** | `Hawas` |
| `tamano` | Tamaño del frasco si no es el estándar. Vacío = 100 ml aprox. | No | `55 ml` |
| `precio_frasco` | Precio del frasco en pesos, entero. Vacío = "consultar precio" | No | `85000` |
| `notas` | Descriptores olfativos separados por coma | No | `cítrico, ámbar, vainilla` |
| `uso` | Texto libre: estación, momento, género. De acá salen los filtros | No | `Verano, día y noche, unisex` |
| `decant_3ml` | Precio del decant de 3 ml. Vacío = no se ofrece | No | `9500` |
| `decant_5ml` | Precio del decant de 5 ml. Vacío = no se ofrece | No | `14000` |
| `decant_10ml` | Precio del decant de 10 ml. Vacío = no se ofrece | No | `26000` |
| `frasco_disponible` | `si` o `no`. Vacío cuenta como `no` | No | `si` |
| `decants_disponibles` | `si` o `no`. Vacío cuenta como `no` | No | `si` |
| `revisar` | Marca interna de datos dudosos. No se muestra | No | `x` |
| `imagen` | Link a la foto (https), o una foto incluida en el sitio (`fotos/hawas.jpg`). Acepta links de compartir de Google Drive | No | `https://...` |
| `destacado` | `si` o `no`. Los destacados van primero | No | `si` |

Palabras que la página reconoce en `uso` (sin importar mayúsculas ni acentos):

- Estación: `primavera`, `verano`, `otoño`, `invierno`. `todo el año` marca las cuatro. `clima frío`
  sin estación nombrada cuenta como otoño e invierno.
- Momento: `día` o `diurno`, `noche` o `nocturno`. `día y noche` y `toda ocasión` marcan los dos.
  "Días" en plural ("días frescos de primavera") no cuenta como momento.
- Género: `masculino`, `femenino`, `unisex`.

Si no hay ninguna, el perfume se muestra igual y no entra en esos filtros.

## Hoja `config`

Dos columnas: `clave` y `valor`. Una fila por dato.

| Clave | Valor inicial | Qué hace |
|---|---|---|
| `nombre_tienda` | Senda Olfativa | Nombre en el encabezado y en la pestaña |
| `whatsapp` | 5491172368842 | Número que recibe los pedidos. Solo dígitos, con código de país |
| `costo_envio` | 6000 | Se suma al total. Vacío o 0 = "a coordinar" |
| `etiqueta_envio` | Envío a sucursal | Nombre del renglón de envío en el carrito y en el mensaje |
| `texto_envio` | Envío a todo el país a sucursal | Texto informativo |
| `texto_pago` | Transferencia o cripto | Texto informativo y recordatorio en el carrito |
| `texto_demora` | Los envíos tardan entre 1 y 15 días en salir | Texto informativo y recordatorio en el carrito |
| `aviso` | (vacío) | Si tiene texto, se muestra como banda arriba de todo |
| `horario_respuesta` | Suelo contestar después de las 15 hs | Texto informativo |
| `demo` | si | Muestra la etiqueta "Demo" en el pie y la barra "Estéticas" arriba. `no` quita las dos |

Claves opcionales de estética (si no están, se usa el valor por defecto):

| Clave | Valores | Por defecto | Qué hace |
|---|---|---|---|
| `tema` | `clasico`, `noche`, `esmeralda`, `rosa` | `clasico` | Colores del sitio |
| `vista` | `grilla`, `carrusel`, `lista` | `grilla` | Cómo se muestra el catálogo |
| `tipografia` | `clasica`, `moderna` | `clasica` | Letra de los títulos |
| `evento` | `navidad` o vacío | vacío | Edición especial: colores, banda arriba y nieve |
| `texto_evento` | texto libre | (genérico) | Texto de la banda del evento |

## Validaciones recomendadas en Google Sheets

Evitan los errores más comunes al editar desde el celular. Se configuran una sola vez, desde la
compu.

### Encabezados protegidos

1. Seleccionar la fila 1 de `productos`.
2. Datos > Proteger hojas y rangos > Agregar una hoja o un rango.
3. Elegir "Mostrar una advertencia al editar este rango" (alcanza, y no traba al dueño).
4. Repetir en `config` para la fila 1 y para toda la columna A (las claves).

También conviene fijar la fila 1: Ver > Inmovilizar > 1 fila.

### Desplegables si/no

1. Seleccionar las columnas `frasco_disponible`, `decants_disponibles` y `destacado` desde la fila 2
   hasta el final (por ejemplo `K2:L1000` y `O2:O1000`).
2. Datos > Validación de datos > Agregar regla.
3. Criterio: "Menú desplegable", con las opciones `si` y `no`.
4. Si los datos no son válidos: "Rechazar la entrada".

En `config`, se puede hacer lo mismo en la celda de valor de `demo`.

### Precios solo numéricos

1. Seleccionar `precio_frasco`, `decant_3ml`, `decant_5ml` y `decant_10ml` desde la fila 2.
2. Datos > Validación de datos > Agregar regla.
3. Criterio: "Es mayor que" `0` (acepta la celda vacía).
4. Si los datos no son válidos: "Rechazar la entrada".
5. Formato > Número > "Número" sin decimales, o "Texto sin formato". Evitar el formato moneda: no
   rompe nada (la página limpia `$` y puntos), pero es más fácil equivocarse al tipear.

Hacer lo mismo en la celda de valor de `costo_envio`.

### Link de imagen

1. Seleccionar la columna `imagen` desde la fila 2.
2. Datos > Validación de datos > criterio "El texto es una URL válida", con "Mostrar una
   advertencia".

### Nombre obligatorio (opcional)

Formato > Formato condicional sobre la columna `nombre`, con la fórmula personalizada
`=Y(CONTARA($A2:$O2)>0; $C2="")` y fondo rojo claro: resalta las filas con datos pero sin nombre,
que la página ignora.

## Publicar

Archivo > Compartir > Publicar en la web, una vez por hoja, formato CSV. Los dos links van en
`src/config.ts`. El paso a paso está en el [README](README.md#conectar-la-planilla).
