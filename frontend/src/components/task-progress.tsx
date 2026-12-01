import { Progress } from '@/components/ui/progress'
import { donePercentage } from '@/lib/task-progress'

// Con el espacio fino inseparable antes del signo que pide el castellano.
const percentFormat = new Intl.NumberFormat('es', { style: 'percent' })

type TaskProgressProps = {
  /** Tareas del espacio en «Hecho». */
  done: number
  /** Tareas vivas del espacio, en cualquier estado. */
  total: number
}

/**
 * Cuánto de lo del equipo está hecho. Cuenta el espacio entero y no lo que se
 * ve: cada vista enseña o solo lo abierto o un único estado, y sobre eso el
 * número diría siempre 0 % o 100 %.
 *
 * La barra no va sola: el recuento y el porcentaje van escritos encima, así que
 * nada de lo que dice depende de distinguir un color. Por eso mismo la barra se
 * oculta a los lectores de pantalla: el `Progress` del catálogo usa `value`
 * para el ancho pero no se lo pasa a Radix, y se anunciaría como un progreso
 * indeterminado. Lo que se lee es el texto, que ya lo dice todo.
 *
 * Tampoco es una región `aria-live`: cambia por los clics de quien mira, y cada
 * botón de estado ya anuncia el suyo.
 */
export function TaskProgress({ done, total }: TaskProgressProps) {
  const percent = donePercentage(done, total)
  const percentText = percentFormat.format(percent / 100)
  // Concuerda con el total: «0 de 1 tarea hecha», «3 de 10 tareas hechas».
  const noun = total === 1 ? 'tarea hecha' : 'tareas hechas'

  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <p className="text-muted-foreground">
          <span className="text-foreground font-medium tabular-nums">
            {done}
          </span>{' '}
          de {total} {noun}
        </p>
        <span className="font-medium tabular-nums">{percentText}</span>
      </div>
      {/* Azul escrito a pelo a propósito, y solo en esta barra: el relleno del
          catálogo es `bg-primary`, y aquí se pidió este azul en su lugar. Se
          pinta desde fuera, sobre el hijo del `Progress`, para no tocar `ui/`. */}
      <Progress
        value={percent}
        aria-hidden="true"
        className="*:data-[slot=progress-indicator]:bg-blue-600"
      />
    </div>
  )
}
