## Why

La lista del equipo responde bien a «¿en qué anda cada uno?», pero no a «¿cuánto llevamos?». Desde que la vista por defecto deja fuera lo hecho, lo terminado no ocupa sitio, y por eso mismo tampoco se ve: el equipo puede llevar la mayor parte del trabajo cerrado y la pantalla solo le enseña lo que falta. Un recuento de lo hecho, con su porcentaje, encima de la lista devuelve esa lectura sin volver a mezclar lo hecho con el resto.

## What Changes

- **Un indicador justo encima de la lista** con cuántas tareas del espacio están en «Hecho», sobre cuántas hay en total, y el porcentaje que eso supone, escritos y acompañados de una barra de progreso: por ejemplo, «12 de 40 tareas hechas» y «30 %» sobre una barra llena al 30 %.
- **El conjunto es el espacio entero, no la vista.** Las tareas que se ven dependen del filtro, y cada vista enseña o solo lo abierto o un único estado: calculado sobre lo que se ve, el indicador diría siempre 0 % o 100 %. Se cuenta sobre todas las tareas vivas del espacio (pendientes, en curso y hechas; lo que está en la papelera no cuenta), y los números son los mismos con cualquier filtro puesto.
- **No aparece cuando el espacio no tiene ninguna tarea**: un «0 de 0» no informa de nada y compite con la explicación del espacio vacío.
- **Se mantiene al día con lo que hace quien mira**: crear una tarea suma al total, y marcar o desmarcar una como hecha mueve el recuento al momento, con la misma vuelta atrás que la fila si el cambio no llega a aplicarse.
- **Solo frontend.** Los números salen de lo que `GET /api/v1/tasks` ya devuelve: la lista sin acotar (pendientes y en curso) más la lista acotada por `done`, que juntas son exactamente el espacio. Ni endpoints nuevos ni cambios en el contrato.

### Fuera de alcance, y a propósito

- **Ningún desglose por persona.** El indicador es del equipo; repartirlo por responsable sería la «actividad por persona» que la spec viva prohíbe en *Una sola vista de tareas, sin señales de presencia*.
- **Ningún gráfico más allá de la barra.** Ni histórico, ni evolución en el tiempo, ni reparto por estado.
- **Ningún endpoint de recuento.** Contar descargando la lista de hechas tiene un coste que se apunta en el diseño; si llega a importar, el endpoint es otro change, de backend.
- **Nada de tiempo real.** Lo que cambien otras personas se ve al volver a cargar la lista, igual que las filas.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `tasks`: se añade el requisito del indicador de lo hecho en la pantalla de la lista. Ningún requisito vivo cambia de texto.

## Impact

- **Frontend:** `src/pages/tasks-page.tsx` (carga y mantenimiento de los estados del espacio), `src/components/task-progress.tsx` (el indicador), `src/lib/task-progress.ts` (el redondeo del porcentaje) y una pieza nueva en el catálogo, `src/components/ui/progress.tsx`, traída con `npx shadcn add progress`. Sin colores escritos a mano y sin dependencias nuevas.
- **Peticiones:** una petición más al entrar o al cambiar de filtro: la de `?status=done` en la vista por defecto, la de la lista sin acotar con el filtro «Hecho», y las dos con los filtros «Pendiente» y «En curso». La consulta de hechas que hoy se lanza solo cuando la vista por defecto sale vacía pasa a ser esta misma, así que en ese caso no hay ninguna petición de más.
- **Backend, OpenAPI y Postman:** sin cambios.
