## Context

La pantalla de la lista (`frontend/src/pages/tasks-page.tsx`) guarda en `tasks` lo que devuelve `GET /api/v1/tasks` para el filtro de la URL, y pinta `visibleTasks`, que son esas tareas pasadas otra vez por `matchesFilter` para que un cambio de estado saque la fila al momento. Ninguna de las dos cosas es el espacio: sin filtro son las pendientes y en curso, y con filtro las de un único estado. Por eso «lo hecho de lo que se ve» saldría siempre 0 % o 100 %, y el indicador se calcula sobre el espacio entero.

La API no tiene un alcance que devuelva todo junto, y la spec viva lo prohíbe (*Una sola lista compartida del espacio*: ningún alcance mezcla las hechas con el resto). Pero los tres estados son fijos y la vista por defecto es exactamente `pending` + `in_progress`, así que **la lista sin acotar y la lista acotada por `done` son disjuntas y, juntas, son el espacio**. La papelera ya queda fuera de las dos por el modelo (*Lo borrado no sale por ningún otro camino*), así que no hay nada que restar a mano.

La pantalla ya hace hoy una segunda consulta por `done`, pero solo cuando la vista por defecto sale vacía, para distinguir «no hay nada» de «está todo hecho» (`doneCount`).

## Goals / Non-Goals

**Goals:**

- Mostrar «X de N tareas hechas» y «P %», con una barra de progreso, sobre el espacio entero y con los mismos números con cualquier filtro.
- Que el indicador siga a las acciones de quien mira (crear y cambiar de estado), con la misma vuelta atrás que la fila si falla.
- No añadir endpoints ni tocar el backend.
- Pintarlo con el sistema de diseño tal como está: tokens de `index.css`, sin colores escritos a mano.

**Non-Goals:**

- Desglose por responsable, histórico o evolución en el tiempo.
- Ver en vivo lo que cambian otras personas.
- Un endpoint de recuento: si el coste de contar descargando importa, es otro change.

## Decisions

### 1. El espacio se reconstruye con dos consultas que ya existen, y se reaprovecha la que ya se ha hecho

Para contar hacen falta las tareas abiertas (`listTasks(token)`) y las hechas (`listTasks(token, 'done')`). Una de las dos coincide casi siempre con la que la pantalla ya lanza para la lista:

| Filtro en la URL | Lista que ya se pide | Petición de más para el indicador |
|---|---|---|
| ninguno | abiertas | hechas |
| `done` | hechas | abiertas |
| `pending` / `in_progress` | un estado | abiertas y hechas |
| inválido (`422`) | ninguna válida | abiertas y hechas |

Se cargan en el mismo efecto que la lista (dependencias `[token, statusParam]`), en paralelo con ella. Recargar el indicador al cambiar de filtro no es necesario para que salgan los mismos números, pero da la misma frescura que la lista, que también se vuelve a pedir, y no añade otro ciclo de vida.

**Alternativa descartada:** cargar el espacio una sola vez y filtrar la lista en el cliente. Cambia cómo se obtiene la lista y se lleva por delante el `422` del filtro inventado, que tiene su propio final especificado. Es un rediseño, no este change.

### 2. Se guarda el estado de cada tarea del espacio, no dos contadores

El estado nuevo es `spaceStatuses: ReadonlyMap<number, TaskStatus> | 'unavailable' | null` (id → estado): `null` mientras se cuenta y `'unavailable'` si no se pudo. Los números se derivan: el total es `size` y las hechas son las entradas en `done`. Las mutaciones solo escriben si el mapa ya existe, así que nunca se empieza a contar a partir de una sola tarea. Las acciones lo tocan en los mismos puntos en que ya tocan `tasks`:

- **Crear:** `set(created.id, created.status)`.
- **Cambiar de estado:** `set(task.id, status)` en el pintado optimista, `set(updated.id, updated.status)` con la respuesta y `set(task.id, previousStatus)` en la vuelta atrás.

**Por qué no contadores con sumas y restas:** cada evento tendría que saber de qué estado viene para decidir si resta, y un evento repetido (dos clics, una respuesta que llega dos veces) los descuadra sin remedio. Escribir «esta tarea está en este estado» es idempotente: aplicarlo dos veces deja el mismo número.

### 3. La consulta de hechas de la vista vacía pasa a ser la del indicador

El tercer final (*No queda nada abierto, pero sí hay tareas hechas*) necesita el número de hechas, y ahora ese número ya está en `spaceStatuses`. Se quita la consulta propia de `doneCount` y el final lee del mapa. Hay que mantener su comportamiento ante un fallo: hoy, si la consulta de hechas falla, cuenta como cero (`.catch(() => [])`) y la pantalla cae en el cuarto final. Eso no cambia: `'unavailable'` cuenta como cero hechas para ese final. Lo que sí cambia es que el indicador no se muestra (decisión 5).

De paso se arregla un caso que antes se quedaba colgado: si en la vista por defecto se marcaba como hecha la última tarea abierta, la lista quedaba vacía con `doneCount` a `null` y el spinner «Comprobando si hay tareas hechas…» no se iba nunca, porque esa consulta solo se lanzaba al cargar. Ahora el mapa ya está y se actualiza con el clic.

### 4. El porcentaje se redondea, pero nunca hasta los extremos

`P = round(100 · hechas / total)`, recortado a `[1, 99]` salvo que no haya ninguna hecha (0 %) o estén todas (100 %). Redondear sin más daría 100 % con 199 de 200 y 0 % con 1 de 300, y en los dos casos el porcentaje contradice al recuento que va al lado. Se escribe con un espacio fino inseparable antes del signo, como pide la norma en castellano, usando `Intl.NumberFormat('es', { style: 'percent' })` sobre `P / 100`.

### 5. Visible solo con datos completos, y sin anunciarse

- Si `spaceStatuses` es `null` (cargando o fallo), el indicador no se pinta: ni un hueco reservado ni un spinner, que sería el segundo de la pantalla. Si una de las dos consultas falla, el mapa se queda en `null` en vez de quedarse con la mitad, porque medio espacio da números falsos.
- Si el total es 0, no se pinta (espacio vacío).
- Con el filtro inventado sí se pinta: cuenta el espacio, que sigue existiendo aunque el filtro no.
- No es una región `aria-live`. Sus cambios son consecuencia directa de los clics de quien mira, y cada botón de estado ya anuncia su `aria-pressed`. Anunciar también el porcentaje en cada clic sería ruido.

### 6. Texto y barra, con la barra del catálogo

`src/components/task-progress.tsx` recibe `{ done, total }` y pinta dos cosas:

- **Una línea de texto**, `text-sm`: a la izquierda el recuento («**15** de 40 tareas hechas», con el número en `text-foreground font-medium` y el resto en `text-muted-foreground`) y a la derecha el porcentaje en `font-medium`, los dos con `tabular-nums` para que no bailen al cambiar. El texto concuerda con el total: «0 de 1 tarea hecha», «3 de 10 tareas hechas».
- **La barra**, el `Progress` de shadcn traído al catálogo con `npx shadcn@latest add progress`: carril en `bg-primary/20` y relleno en `bg-primary`, el mismo color que los botones de estado activos y el de «Crear tarea». Su `value` es el porcentaje ya redondeado, para que la barra y el número no digan cosas distintas.

Va **justo encima del listado**, después de los avisos y con `mb-3`, menos separación que los `mb-6` del resto de bloques, para que se lea como parte de la lista y no como un bloque más.

Dos cosas del `progress.tsx` generado:

- **El CLI actual lo genera importando `cn` de un paquete nuevo, `cn`, y lo añade a `package.json`.** El resto del catálogo usa el `cn` de `@/lib/utils` (clsx + tailwind-merge). Se quitó la dependencia y se cambió esa importación a `@/lib/utils`: es el único retoque a mano del fichero, y lo deja igual que sus cinco vecinos.
- **No le pasa `value` a la raíz de Radix**: lo usa para el ancho del relleno y se lo queda. La barra sale bien, pero su `role="progressbar"` se anuncia como indeterminado (`aria-valuenow` vacío). En vez de volver a editar el catálogo, la barra va con `aria-hidden` y lo que leen los lectores de pantalla es el texto, que ya tiene el recuento y el porcentaje. Si algún día se corrige el componente, se le puede quitar el `aria-hidden` y darle `aria-labelledby` al texto.

## Risks / Trade-offs

- **Se descarga la lista de hechas solo para contarla.** La lista llega entera, sin paginar (*La lista llega entera*), y lo hecho es lo que más crece. Hoy, con decenas de tareas, no importa. Si llega a importar, la salida es un endpoint de recuento, que es backend y queda fuera de aquí.
- **Una petición más por carga de la lista**, y dos con los filtros «Pendiente» y «En curso». Se acepta a cambio de no tocar el backend.
- **Dos copias del estado de cada tarea visible** (`tasks` y `spaceStatuses`). Se escriben en los mismos tres puntos, y la tarea de implementación lo comprueba uno a uno. Unificarlas es la alternativa descartada de la decisión 1.
- **Lo que hacen otras personas no se ve hasta recargar**, igual que en las filas.
- **Una tarea creada mientras el recuento todavía está en vuelo** puede no entrar en él hasta la siguiente carga, porque las mutaciones no escriben sobre un mapa que no existe. La ventana es la de una petición, y la alternativa sería inventarse el resto del espacio.

## Open Questions

Ninguna que bloquee. Queda apuntado que el umbral de tamaño a partir del cual merezca la pena un endpoint de recuento no está fijado.
