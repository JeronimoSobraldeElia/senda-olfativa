# Guía rápida: cómo manejar tu catálogo

Todo se cambia desde tu planilla de Google Sheets, desde el celular (app "Hojas de cálculo de
Google") o la compu. No hay que tocar nada más.

**Regla de oro:** cambiás una celda, esperás unos minutos, recargás la página y ya está.
Google puede tardar hasta 5 minutos en mostrar el cambio.

La planilla tiene dos hojas: **productos** (un perfume por fila) y **config** (los textos y datos
generales). **No cambies los nombres de la primera fila** de ninguna de las dos.

## Agregar un perfume

1. En la hoja **productos**, andá a la primera fila vacía de abajo.
2. Completá **nombre** (es lo único obligatorio).
3. Completá lo que tengas: marca, notas (separadas por coma), uso, precios.
4. Poné **si** en `frasco_disponible` y/o en `decants_disponibles`. Si las dejás vacías, el perfume
   aparece como "Sin stock".

Para sacar un perfume del catálogo, borrá la fila entera.

## Cambiar un precio

Buscá el perfume y escribí el número nuevo en la columna que corresponda: `precio_frasco`,
`decant_3ml`, `decant_5ml` o `decant_10ml`. Solo el número, por ejemplo `14000`.

- Si dejás vacío un tamaño de decant, ese tamaño no se ofrece.
- Si dejás vacío `precio_frasco`, el frasco aparece como "consultar precio".

## Marcar sin stock

- No tenés más el **frasco**: poné **no** en `frasco_disponible`.
- No tenés más para **decants**: poné **no** en `decants_disponibles`.
- Con las dos en **no**, el perfume queda al final, en gris, con el cartel "Sin stock", y nadie lo
  puede pedir.

Cuando vuelva a entrar, poné **si** otra vez.

## Poner una foto

1. Subí la foto a internet y copiá el **link de la imagen**. Dos formas fáciles:
   - **Google Drive:** subí la foto, tocá Compartir, elegí "Cualquier persona con el enlace" y copiá
     el enlace.
   - **postimages.org** o **imgbb.com:** subí la foto y copiá el "enlace directo".
2. Pegá el link en la columna `imagen` de ese perfume.

Los perfumes que ya tienen foto dicen algo como `fotos/hawas.jpg`: dejalo así. Para cambiarla, reemplazalo
por el link nuevo.

Si el link no anda, no pasa nada: se ve el dibujo de un frasco.

## Destacar un perfume

Poné **si** en la columna `destacado`. Los destacados aparecen primero.

## Cambiar el costo de envío

En la hoja **config**, buscá la fila `costo_envio` y cambiá el número de la columna **valor**
(por ejemplo `7500`). El total de los pedidos se actualiza solo.

## Otros textos (hoja config)

| Fila | Para qué sirve |
|---|---|
| `aviso` | Si escribís algo, aparece en una franja arriba de todo (ej. "Estoy de vacaciones hasta el 15"). Vacío = no se muestra. |
| `texto_envio` | A dónde enviás |
| `texto_pago` | Formas de pago |
| `texto_demora` | Cuánto tardan los envíos |
| `horario_respuesta` | Cuándo solés contestar |
| `whatsapp` | El número que recibe los pedidos. Solo números, con 549 adelante |
| `nombre_tienda` | El nombre que se ve arriba |

## Si algo sale mal

- **Un perfume no aparece:** fijate que tenga el nombre escrito.
- **Aparece "Sin stock" y sí tenés:** fijate que diga **si** en las columnas de disponible.
- **No veo el cambio:** esperá 5 minutos y recargá la página.
- **Se rompió algo en la planilla:** Archivo > Historial de versiones te deja volver a como estaba
  antes.
