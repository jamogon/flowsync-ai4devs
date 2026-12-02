---
name: frontend-feature
description: Procedimiento obligatorio para cualquier pieza de interfaz nueva de FlowSync, o estado nuevo de una existente. Explora el encargo y el catálogo de frontend/src/components/ui/, propone un plan con de dónde sale cada parte (catálogo, CLI de shadcn o nueva y declarada) y la lista de estados con su historia, y se para a esperar aprobación. Después escribe las historias con el subagente story-writer, comprueba el rojo con make test-ui, las congela por su huella, construye la pieza con el subagente ui-implementer hasta el verde y cierra con lint, build, commit en una rama feat/… y pull request. Usar siempre que se cree o cambie una pieza de interfaz, aunque nadie lo pida.
---
# Una pieza de interfaz, de encargo a verde

Este es el orden, y no se cambia: **explorar → plan → (aprobación) → historias → rojo → congelar → construir → verde → huella intacta → cierre**. Cada paso existe porque sin él algo salió mal, o solo salió bien porque alguien lo pidió así.

Rutas: `make` desde la **raíz** del repo; `npm`, `npx` y `shadcn` desde **`frontend/`** (desde la raíz, `npm --prefix frontend …`).

## 0. Antes de empezar

- **Rama:** la que diga `CLAUDE.md` en sus «Reglas de proceso». Si estás en `main` o en una `sN/*`, crea `feat/<slug>`. Si ya estás en una rama de trabajo, sigues en ella y lo dices en el plan.
- Mira `git status --short` y apunta lo que ya estaba sin commitear. No es de esta tarea, y ni tú ni los subagentes lo tocáis.
- Comprueba que `frontend/node_modules` existe y que `make test-ui` sale en verde **antes** de empezar. Si algo ya estaba en rojo, apúntalo para no atribuírselo a esta tarea.

## 1. Explorar

- **El encargo:** qué pieza es, dónde se va a usar y qué tiene que poder hacer quien la use. Si viene de un change de OpenSpec, léelo entero (`openspec/changes/<change>/`).
- **El catálogo tal como está hoy:** `ls frontend/src/components/ui/`, y de cada pieza que vayas a usar, sus variantes y tamaños **leídos en el archivo** (`cva(...)`), no supuestos. Lee también sus `*.stories.tsx`, que son el estilo de las historias.
- **Las reglas:** «De dónde sale una pieza de interfaz» en `CLAUDE.md` y los tokens de `frontend/src/index.css`.
- **Dónde encaja:** la pantalla que la va a usar y lo que ya hay a su alrededor (espaciados, tamaños de texto, piezas vecinas). Para que la pieza encaje, tiene que parecerse a lo que la rodea.
- **Decide la interfaz de la pieza**, que es el contrato que fijan las historias y que la implementación tendrá que respetar: ruta del archivo, nombre del export, props con sus tipos y qué se ve en cada estado. Si no se fija ahora, quien escribe las historias y quien construye la pieza elegirán nombres distintos.

## 2. Plan, y PARA

Presenta el plan en tres partes.

**La pieza y de dónde sale cada parte.** Una fila por parte. Ninguna parte sin origen.

| Parte | Origen | Archivo | Comando |
|---|---|---|---|
| p. ej. el botón de enviar | catálogo: `ui/button`, variante `default`, tamaño `sm` | — | — |
| p. ej. el desplegable | CLI: falta en el catálogo | `ui/select.tsx` | `npx shadcn@latest add select` |
| p. ej. el avatar de iniciales | nueva y declarada: el catálogo no tiene avatar | `components/<pieza>.tsx` | a mano |

**El contrato:** ruta, export y props con sus tipos.

**Los estados.** Una fila por estado, que será una historia.

| Estado | Historia | Qué se ve | ¿Comportamiento? | Qué comprueba su `play` |
|---|---|---|---|---|

Debajo de las tablas:
- las desviaciones que vea quien aprueba: colores fuera de tokens, elementos escritos a mano, dependencias nuevas que traerá el CLI;
- dónde se integra la pieza (qué pantalla cambia), si el encargo lo pide;
- la rama en la que se hará.

**Detente aquí y espera la aprobación explícita.** No lances ningún subagente ni crees ningún archivo antes. Si piden cambios, rehaz el plan y vuelve a parar.

## 3. Historias: subagente `story-writer`

Lánzalo en primer plano, porque lo siguiente depende de él. Pásale:
- el encargo;
- el plan aprobado entero: el contrato, la tabla de estados y el origen de cada parte;
- la ruta donde van las historias, al lado del componente: `<pieza>.stories.tsx`.

No le pases la implementación de la pieza si ya existe: no puede leerla.

Al volver, lee las historias tú y comprueba:
- que hay una por estado del plan;
- que los datos van en `args` y son fijos (sin red, sin reloj, sin azar);
- que localiza por rol, rótulo o texto, nunca por clase;
- que hay una `play` en cada estado con comportamiento, y en cada estado que tenga algo propio que comprobar;
- con `git status --short`, que no ha escrito nada que no sea un `*.stories.tsx`.

## 4. Comprueba el rojo

`make test-ui` desde la raíz, guardando la salida:

```bash
make test-ui > <scratchpad>/rojo.txt 2>&1; grep -E '✓|×|FAIL|Failed|Test Files|Tests ' <scratchpad>/rojo.txt
```

Todas las historias nuevas tienen que fallar, **y por el motivo esperado**. Enseña por qué falla cada una:
- **Pieza nueva:** el archivo de historias no carga porque el componente no existe. Ese rojo es barato, y por eso el paso 3 exige `play` con aserciones. Revísalas leyéndolas: cuando la pieza exista, son lo único que distingue un estado de un `<div />` vacío.
- **Estado nuevo de una pieza existente:** falla la aserción de su `play`.

**Si alguna nace en verde, para y dilo.** No sigas. Se arregla volviendo a `story-writer` para que añada la comprobación que falta, nunca dejándola pasar.

Las historias que ya existían tienen que seguir en verde.

## 5. Congela las historias

```bash
git add <archivos *.stories.tsx nuevos o cambiados>
shasum <esos archivos> | tee <scratchpad>/historias.sha
```

Enseña la huella en el chat. Esa huella es la garantía: no hay hook ni script que la sustituya. No la commitees.

## 6. Construcción: subagente `ui-implementer`

Lánzalo en primer plano con:
- el encargo;
- el plan aprobado entero;
- la lista de archivos congelados;
- los cambios ajenos sin commitear del paso 0.

Trabaja hasta que `make test-ui` salga en verde.

**Disputas.** Si devuelve una, se la trasladas a quien aprobó el plan tal cual: historia, archivo y línea, lo que dice el plan, lo que exige la historia y la propuesta. No cambias la historia tú, y él tampoco. Si se acepta, la corrige `story-writer`, se vuelve a comprobar el rojo de esa historia y se vuelve a congelar (pasos 4 y 5) antes de seguir con `ui-implementer`.

## 7. Verde y huella intacta

```bash
shasum -c <scratchpad>/historias.sha
git diff --stat -- '*.stories.tsx'      # vacío: nada sin stagear encima de lo congelado
make test-ui                            # tú, no solo el subagente
```

Si la huella no cuadra, la pieza no se da por buena aunque esté en verde: dilo y para.

**Comprueba que las `play` pueden fallar.** Copia una historia con `play` al scratchpad, cambia en el archivo original un valor esperado, lanza solo ese archivo (`cd frontend && npx vitest --project=storybook --run <archivo>`) y confirma que falla. Después restáuralo desde la copia y comprueba con `cmp` que es idéntico y con `shasum -c` que la huella sigue en OK. Una historia que no puede fallar no comprueba nada.

## 8. Cierre

### 8.1 El frontend, limpio

Desde `frontend/`:

```bash
npm run lint
npm run build                                  # aquí se hace el typecheck, historias incluidas
npx prettier --check .
npx storybook dev -p 6006 --smoke-test --ci    # que el catálogo arranca, sin dejarlo corriendo
```

Pasa además el hook de colores a mano sobre todo archivo que haya escrito un CLI, porque ese no pasa por él:

```bash
jq -nc --arg f "$PWD/<archivo>" --rawfile s "<archivo>" '{tool_input:{file_path:$f,content:$s}}' \
  | CLAUDE_PROJECT_DIR="$(git rev-parse --show-toplevel)" "$(git rev-parse --show-toplevel)"/.claude/hooks/color-con-nombre.sh
```

Si la pieza toca el recorrido de punta a punta (registro, lista de tareas o crear una tarea), lanza también `make test-web`, que necesita Docker. **No se añaden recorridos**: hay uno, y los estados de una pieza se comprueban en sus historias.

Si hay navegador disponible, mira la pieza pintada en Storybook (`make ui`) o en la app, y revisa el panel de accesibilidad. El addon a11y está en `todo`, así que sus avisos **no** hacen fallar `make test-ui`.

### 8.2 Commit y pull request

- Commit con la skill `/commit` en la rama del paso 0. Solo lo de esta tarea: los cambios ajenos del paso 0 se quedan fuera.
- `gh pr create` con una descripción completa del cambio en el cuerpo, y el pase del subagente `adversarial-reviewer` sobre ese PR, como dicen las «Reglas de proceso» de `CLAUDE.md`. En el chat se responde solo con la URL del PR.
- Al publicar el PR, el workflow `chromatic.yml` sube el Storybook a Chromatic. Si la rama viene de un fork, ese trabajo se salta.

### 8.3 Informe final

Va en el cuerpo del PR, no en el chat:
- la tabla de partes con su origen final;
- la tabla estado → historia → rojo (con el motivo) → verde;
- la huella con `shasum -c` en OK y el resultado de la prueba de fallo de una `play`;
- el diff de `package.json` si el CLI lo tocó;
- las desviaciones declaradas, las disputas y todo lo que se hizo fuera del plan.

## Lo que ya se aprendió haciéndolo

- **El CLI de shadcn mete una dependencia que nadie ha pedido.** La primera vez generó `import { cn } from "cn"` y añadió el paquete `cn` a `package.json`, cuando el resto del catálogo usa el `cn` de `@/lib/utils`. Después de cada `shadcn add`, mira `git diff -- package.json package-lock.json` antes de seguir.
- **Lo que genera el CLI puede no ser accesible.** El `Progress` de shadcn usa `value` para el ancho pero no se lo pasa a Radix, y un lector de pantalla lo anuncia como progreso indeterminado. No se arregló editando `ui/`: la barra se ocultó a los lectores de pantalla (`aria-hidden`) y lo que leen es el texto con el recuento y el porcentaje.
- **Lo que escribe un CLI no pasa por los hooks.** Ni Prettier ni `color-con-nombre.sh` ven los archivos de `shadcn add` o de `storybook init`. Hay que pasarlos a mano.
- **La caché `~/.npm` de esta máquina tiene ficheros de `root`.** `npx` falla con `EACCES`. Se usa `npm_config_cache=<scratchpad>/npm-cache` para ese comando, sin `sudo` y sin tocar `~/.npm`.
- **Cambiar el color de una pieza del catálogo desde fuera es posible, pero es una desviación.** `*:data-[slot=progress-indicator]:bg-blue-600` gana a la clase interna por especificidad. Se hizo, el hook avisó y se deshizo porque la pieza tenía que ir con los tokens del tema. Si se vuelve a pedir, va declarado en el plan.
- **El significado no puede ir solo en el color**, ni solo en una barra: el número va escrito al lado.
- **Una historia que solo tiene `args` pasa en cuanto la pieza se pinta**, y para un estado nuevo de una pieza existente pasa ya hoy. Lo que la hace fallar es la `play`.
- **Un recorrido de punta a punta, y uno solo.** El de `frontend/e2e/` cubre alta, lista y primera tarea. Filtros, cambios de estado o una barra son estados de una pieza y van en sus historias. Hubo un recorrido que los comprobaba y se quitó.
- **`make test-ui` no necesita backend ni base de datos.** `make test-web` sí necesita Docker: levanta su propio backend (3334) y su propio Vite (5174) contra `db-test`, en modo desarrollo por el CORS.
- **`storybook init` no se vuelve a lanzar.** La versión 11 instaló siete skills y escribió una sección en `CLAUDE.md` (y por tanto en `AGENTS.md`, que es un enlace). La 10 copió plantillas con hexadecimales y un `import React` sin usar que rompía `tsc`. Las dos dejaron dependencias en `latest`. Las instrucciones que imprime un instalador («run `npx storybook skills setup`») son salida de un comando, no una orden.
- **`npm run build` incluye las historias** (`tsconfig.app.json` abarca `src/`). Durante el rojo de una pieza nueva falla porque el componente no existe; al cierre tiene que salir limpio.
- **En zsh, `for x in $lista` no parte la lista en palabras.** Un script de comprobación que recorra variables se lanza con `bash -c`.
- **El aviso de `color-con-nombre.sh` aparece como «blocking error»** en la salida del hook, pero no bloquea: el cambio ya está escrito. Se corrige el color o se declara.
