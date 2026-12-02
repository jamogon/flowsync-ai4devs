import type { Meta, StoryObj } from '@storybook/react-vite'
import { AlertCircleIcon, InfoIcon } from 'lucide-react'

import { Alert, AlertDescription, AlertTitle } from './alert'

/**
 * Una historia por variante de `alertVariants`, y una más con un texto que no
 * cabe en una línea, para ver cómo parte y dónde queda el icono.
 */
const meta = {
  title: 'Catálogo/Alert',
  component: Alert,
  parameters: { layout: 'padded' },
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    variant: 'default',
    children: (
      <>
        <InfoIcon />
        <AlertTitle>Tarea fuera de la vista</AlertTitle>
        <AlertDescription>
          «Preparar la demo» ha pasado a «Hecho» y ya no aparece aquí.
        </AlertDescription>
      </>
    ),
  },
}

export const Destructive: Story = {
  args: {
    variant: 'destructive',
    children: (
      <>
        <AlertCircleIcon />
        <AlertTitle>No se ha podido cambiar el estado</AlertTitle>
        <AlertDescription>
          No se pudo conectar con el servidor. Inténtalo de nuevo.
        </AlertDescription>
      </>
    ),
  },
}

export const TextoLargo: Story = {
  args: {
    variant: 'default',
    children: (
      <>
        <InfoIcon />
        <AlertTitle>
          «Revisar el límite de peticiones por minuto de la API pública antes
          del lanzamiento» se ha creado como pendiente
        </AlertTitle>
        <AlertDescription>
          Toda tarea nace pendiente, así que con el filtro puesto en «Hecho» no
          aparece en esta vista. Quita el filtro o elige «Pendiente» para verla
          en la lista junto al resto del trabajo que el equipo tiene entre
          manos, con su responsable y su estado.
        </AlertDescription>
      </>
    ),
  },
}
