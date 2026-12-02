import type { Meta, StoryObj } from '@storybook/react-vite'

import { Input } from './input'

/**
 * Los tres estados del campo: normal, deshabilitado e inválido. Inválido es
 * `aria-invalid`, que es lo que pinta el borde y el anillo de error, y lo
 * mismo que usan los formularios de la app.
 */
const meta = {
  title: 'Catálogo/Input',
  component: Input,
  parameters: { layout: 'padded' },
  // Sin `Label` al lado, el nombre accesible lo pone `aria-label`.
  args: {
    'aria-label': 'Título de la tarea',
    placeholder: '¿Qué hay que hacer?',
  },
} satisfies Meta<typeof Input>

export default meta
type Story = StoryObj<typeof meta>

export const Normal: Story = {}

export const Deshabilitado: Story = {
  args: { disabled: true, defaultValue: 'Preparar la demo del viernes' },
}

export const Invalido: Story = {
  args: { 'aria-invalid': true, defaultValue: '   ' },
}
