## 1. El estado de cada tarea del espacio

- [x] 1.1 Añadir a `tasks-page.tsx` el estado `spaceStatuses`, que vuelve a `null` al empezar cada carga, igual que `tasks`
- [x] 1.2 En el efecto de carga, pedir las abiertas y las hechas reaprovechando la petición de la lista según el filtro (tabla de la decisión 1), y llenar el mapa solo si llegan las dos
- [x] 1.3 Si alguna de las dos falla, dejar el mapa en `'unavailable'` sin mostrar ningún aviso y sin afectar a la carga ni a los finales de la lista
- [x] 1.4 Respetar `cancelled`: una respuesta de una carga anterior no puede escribir el mapa de la actual

## 2. Una sola consulta de hechas

- [x] 2.1 Quitar la consulta propia de `doneCount` y hacer que el tercer final lea el número de hechas de `spaceStatuses` (decisión 3)
- [x] 2.2 Conservar el comportamiento ante un fallo: si no hay datos de hechas, la vista por defecto vacía cae en el cuarto final, como hoy
- [x] 2.3 Conservar el spinner «Comprobando si hay tareas hechas…» mientras el mapa todavía no ha llegado en la vista por defecto vacía

## 3. Mantenerlo al día con lo que hace quien mira

- [x] 3.1 Al crear una tarea, añadirla al mapa con su estado
- [x] 3.2 Al cambiar de estado, escribir el estado nuevo en el pintado optimista, el de la respuesta al confirmarse y el anterior en la vuelta atrás: los mismos tres puntos en que se toca `tasks`
- [x] 3.3 Comprobar que, con el mapa en `null` o `'unavailable'`, crear o cambiar de estado no lo inicializa a medias

## 4. El indicador

- [x] 4.1 Traer `progress` al catálogo con `npx shadcn@latest add progress`, quitar la dependencia `cn` que añade el CLI y apuntar su `cn` a `@/lib/utils`, como el resto del catálogo (decisión 6)
- [x] 4.2 Escribir `donePercentage` en `src/lib/task-progress.ts` con la regla de la decisión 4 (redondeo recortado a `[1, 99]` salvo 0 y 100 exactos)
- [x] 4.3 Crear `src/components/task-progress.tsx` con `{ done, total }`: recuento y porcentaje escritos, con concordancia con el total y `Intl.NumberFormat('es', { style: 'percent' })`, y la barra del catálogo con el porcentaje redondeado como `value`. Solo tokens del tema, ningún color escrito a mano
- [x] 4.4 Ocultar la barra a los lectores de pantalla (`aria-hidden`), porque el `Progress` generado no expone su valor, y dejar el texto como lo que se lee
- [x] 4.5 Pintarlo justo encima del listado, después de los avisos, solo si el mapa está cargado y el total es mayor que 0
- [x] 4.6 Comprobar que no tiene `aria-live` ni ningún desglose por responsable

## 5. Verificación

- [x] 5.1 `npm run build`, `npm run lint` y `prettier --check src` en verde desde `frontend/`
- [x] 5.2 Contrastar el indicador con la base de desarrollo: 15 hechas de 40 vivas, ninguna en la papelera, y la pantalla dice «15 de 40 tareas hechas» y «38 %» en la vista por defecto, con cada uno de los tres filtros y con el inventado. El servidor `dbhub` no estaba conectado en la sesión, así que el recuento se sacó con un `SELECT` de solo lectura por `psql` dentro del contenedor `db`
- [x] 5.3 Recorrer en el navegador los escenarios del requisito: marcar como hecha (16 de 40, 40 %, y devuelta después a pendiente por la API); un cambio que falla (el `PATCH` se cortó en la página, sin parar el backend: sube a 16 de 40 y vuelve a 15 de 40 con el aviso); espacio vacío (sin barra, con la explicación del espacio vacío); primera tarea («0 de 1 tarea hecha», 0 %); y la consulta de hechas fallando (sin barra, con las 25 filas abiertas). Los tres últimos se simularon con respuestas falsas del `fetch` en la página, para no tocar los datos de desarrollo
- [x] 5.4 Comprobar los extremos del porcentaje ejecutando `donePercentage` con Node: 199 de 200 da 99, 1 de 300 da 1, 12 de 40 da 30, 2 de 3 da 67, y 0, 100 y el espacio vacío en sus extremos exactos
- [x] 5.5 Comprobar que el cambio no toca nada fuera de `frontend/` y de este change: en `backend/` solo aparece `.env.example`, que ya estaba modificado antes y no es de este change, así que ni OpenAPI ni README de capability
