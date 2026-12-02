import type { Meta, StoryObj } from '@storybook/react-vite'
import { PlusIcon } from 'lucide-react'
import { fn } from 'storybook/test'

import { Button } from './button'

/**
 * Una historia por cada combinación de variante y tamaño que declara
 * `buttonVariants`: 6 variantes por 8 tamaños. Si `button.tsx` gana o pierde
 * una, este fichero tiene que seguirle.
 */
const meta = {
  title: 'Catálogo/Button',
  component: Button,
  parameters: { layout: 'centered' },
  args: { children: 'Crear tarea', onClick: fn() },
} satisfies Meta<typeof Button>

export default meta
type Story = StoryObj<typeof meta>

// Los tamaños `icon*` son cuadrados y llevan solo un icono: sin texto visible,
// el nombre accesible lo pone `aria-label`.
const icon = { children: <PlusIcon />, 'aria-label': 'Añadir' }

// default

export const Default: Story = { args: { variant: 'default', size: 'default' } }
export const DefaultXs: Story = { args: { variant: 'default', size: 'xs' } }
export const DefaultSm: Story = { args: { variant: 'default', size: 'sm' } }
export const DefaultLg: Story = { args: { variant: 'default', size: 'lg' } }
export const DefaultIcon: Story = {
  args: { variant: 'default', size: 'icon', ...icon },
}
export const DefaultIconXs: Story = {
  args: { variant: 'default', size: 'icon-xs', ...icon },
}
export const DefaultIconSm: Story = {
  args: { variant: 'default', size: 'icon-sm', ...icon },
}
export const DefaultIconLg: Story = {
  args: { variant: 'default', size: 'icon-lg', ...icon },
}

// destructive

export const Destructive: Story = {
  args: { variant: 'destructive', size: 'default' },
}
export const DestructiveXs: Story = {
  args: { variant: 'destructive', size: 'xs' },
}
export const DestructiveSm: Story = {
  args: { variant: 'destructive', size: 'sm' },
}
export const DestructiveLg: Story = {
  args: { variant: 'destructive', size: 'lg' },
}
export const DestructiveIcon: Story = {
  args: { variant: 'destructive', size: 'icon', ...icon },
}
export const DestructiveIconXs: Story = {
  args: { variant: 'destructive', size: 'icon-xs', ...icon },
}
export const DestructiveIconSm: Story = {
  args: { variant: 'destructive', size: 'icon-sm', ...icon },
}
export const DestructiveIconLg: Story = {
  args: { variant: 'destructive', size: 'icon-lg', ...icon },
}

// outline

export const Outline: Story = { args: { variant: 'outline', size: 'default' } }
export const OutlineXs: Story = { args: { variant: 'outline', size: 'xs' } }
export const OutlineSm: Story = { args: { variant: 'outline', size: 'sm' } }
export const OutlineLg: Story = { args: { variant: 'outline', size: 'lg' } }
export const OutlineIcon: Story = {
  args: { variant: 'outline', size: 'icon', ...icon },
}
export const OutlineIconXs: Story = {
  args: { variant: 'outline', size: 'icon-xs', ...icon },
}
export const OutlineIconSm: Story = {
  args: { variant: 'outline', size: 'icon-sm', ...icon },
}
export const OutlineIconLg: Story = {
  args: { variant: 'outline', size: 'icon-lg', ...icon },
}

// secondary

export const Secondary: Story = {
  args: { variant: 'secondary', size: 'default' },
}
export const SecondaryXs: Story = { args: { variant: 'secondary', size: 'xs' } }
export const SecondarySm: Story = { args: { variant: 'secondary', size: 'sm' } }
export const SecondaryLg: Story = { args: { variant: 'secondary', size: 'lg' } }
export const SecondaryIcon: Story = {
  args: { variant: 'secondary', size: 'icon', ...icon },
}
export const SecondaryIconXs: Story = {
  args: { variant: 'secondary', size: 'icon-xs', ...icon },
}
export const SecondaryIconSm: Story = {
  args: { variant: 'secondary', size: 'icon-sm', ...icon },
}
export const SecondaryIconLg: Story = {
  args: { variant: 'secondary', size: 'icon-lg', ...icon },
}

// ghost

export const Ghost: Story = { args: { variant: 'ghost', size: 'default' } }
export const GhostXs: Story = { args: { variant: 'ghost', size: 'xs' } }
export const GhostSm: Story = { args: { variant: 'ghost', size: 'sm' } }
export const GhostLg: Story = { args: { variant: 'ghost', size: 'lg' } }
export const GhostIcon: Story = {
  args: { variant: 'ghost', size: 'icon', ...icon },
}
export const GhostIconXs: Story = {
  args: { variant: 'ghost', size: 'icon-xs', ...icon },
}
export const GhostIconSm: Story = {
  args: { variant: 'ghost', size: 'icon-sm', ...icon },
}
export const GhostIconLg: Story = {
  args: { variant: 'ghost', size: 'icon-lg', ...icon },
}

// link

export const Link: Story = { args: { variant: 'link', size: 'default' } }
export const LinkXs: Story = { args: { variant: 'link', size: 'xs' } }
export const LinkSm: Story = { args: { variant: 'link', size: 'sm' } }
export const LinkLg: Story = { args: { variant: 'link', size: 'lg' } }
export const LinkIcon: Story = {
  args: { variant: 'link', size: 'icon', ...icon },
}
export const LinkIconXs: Story = {
  args: { variant: 'link', size: 'icon-xs', ...icon },
}
export const LinkIconSm: Story = {
  args: { variant: 'link', size: 'icon-sm', ...icon },
}
export const LinkIconLg: Story = {
  args: { variant: 'link', size: 'icon-lg', ...icon },
}
