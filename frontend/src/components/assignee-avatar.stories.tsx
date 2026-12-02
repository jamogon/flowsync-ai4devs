import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, within } from 'storybook/test'

import { AssigneeAvatar } from './assignee-avatar'

/**
 * El avatar del responsable de una tarea, en sus tres casos: con nombre, sin
 * nombre (la persona no lo rellenó al registrarse) y sin responsable. Son los
 * tres valores que puede traer `assignee`, y cada uno se anuncia distinto.
 *
 * El avatar es una imagen (`role="img"`) y su nombre accesible es lo que dice
 * quién es: el nombre completo, «Sin nombre» o «Sin asignar». Nunca el correo,
 * que la API ni siquiera manda. Dentro se ven las iniciales, salvo cuando no hay
 * responsable, que va un icono y ningún texto.
 *
 * Ninguno tiene interacción: las `play` solo comprueban lo que se anuncia y lo
 * que se lee dentro del círculo.
 */
const meta = {
  title: 'Componentes/AssigneeAvatar',
  component: AssigneeAvatar,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof AssigneeAvatar>

export default meta
type Story = StoryObj<typeof meta>

export const ConNombre: Story = {
  args: {
    assignee: { id: 1, fullName: 'Lucía Fernández', initials: 'LF' },
  },
  play: async ({ canvasElement }) => {
    const avatar = await within(canvasElement).findByRole('img', {
      name: 'Lucía Fernández',
    })

    await expect(await within(avatar).findByText('LF')).toBeVisible()
  },
}

/**
 * Sin `fullName` se anuncia «Sin nombre», pero las iniciales que trae
 * `assignee` siguen viéndose dentro del círculo.
 */
export const SinNombre: Story = {
  args: {
    assignee: { id: 2, fullName: null, initials: 'AL' },
  },
  play: async ({ canvasElement }) => {
    const avatar = await within(canvasElement).findByRole('img', {
      name: 'Sin nombre',
    })

    await expect(await within(avatar).findByText('AL')).toBeVisible()
  },
}

/**
 * Sin responsable el avatar no desaparece: lo dice. Dentro va solo un icono, y
 * se compara el `textContent` entero con la cadena vacía, porque
 * `toHaveTextContent('')` busca una subcadena y pasaría con cualquier texto.
 */
export const SinAsignar: Story = {
  args: {
    assignee: null,
  },
  play: async ({ canvasElement }) => {
    const avatar = await within(canvasElement).findByRole('img', {
      name: 'Sin asignar',
    })

    await expect(avatar.textContent).toBe('')
  },
}
