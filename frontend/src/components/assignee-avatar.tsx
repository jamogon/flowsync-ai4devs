import { UserRoundXIcon } from 'lucide-react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import type { TaskAssignee } from '@/lib/types'

type AssigneeAvatarProps = {
  /** `null` cuando la tarea no tiene responsable. */
  assignee: TaskAssignee | null
}

/**
 * El avatar del responsable de una tarea: sus iniciales en un círculo, con el
 * nombre completo como etiqueta accesible.
 *
 * Es una imagen (`role="img"`) y su nombre accesible dice quién es: el
 * `fullName`, «Sin nombre» si la persona no lo rellenó (nunca el correo, que la
 * API ni siquiera manda con la tarea) o «Sin asignar» si no hay responsable. En
 * ese último caso no desaparece: dentro va un icono y ningún texto.
 *
 * Las iniciales van en `text-xs font-medium`, no en el `text-sm` del
 * `AvatarFallback` del catálogo, para que la fila se vea como antes.
 */
export function AssigneeAvatar({ assignee }: AssigneeAvatarProps) {
  const label =
    assignee === null ? 'Sin asignar' : (assignee.fullName ?? 'Sin nombre')

  return (
    <Avatar role="img" aria-label={label} title={label}>
      <AvatarFallback className="text-xs font-medium">
        {assignee === null ? (
          <UserRoundXIcon className="size-4" aria-hidden="true" />
        ) : (
          assignee.initials
        )}
      </AvatarFallback>
    </Avatar>
  )
}
