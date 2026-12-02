import { randomUUID } from 'node:crypto'
import { expect, test, type Page } from '@playwright/test'

import { donePercentage } from '../src/lib/task-progress.ts'

// «15 de 40 tareas hechas», «0 de 1 tarea hecha».
const PROGRESS = /^(\d+) de (\d+) tareas? hechas?$/

function progressLabel(done: number, total: number) {
  return `${done} de ${total} ${total === 1 ? 'tarea hecha' : 'tareas hechas'}`
}

async function readProgress(page: Page) {
  const label = page.getByText(PROGRESS)
  await expect(label).toBeVisible()
  const [, done, total] = (await label.textContent())!.match(PROGRESS)!
  return { done: Number(done), total: Number(total) }
}

// El porcentaje lleva un espacio fino inseparable antes del signo.
function percent(page: Page, done: number, total: number) {
  return page.getByText(new RegExp(`^${donePercentage(done, total)}\\s%$`))
}

/**
 * El recorrido de una persona nueva: se da de alta, apunta una tarea, la marca
 * como hecha y ve que la barra de lo hecho la cuenta, también al acotar la
 * lista y al recargar.
 *
 * Cada pasada usa su propia cuenta y su propia tarea, y los números se
 * comprueban en relativo: `db-test` conserva lo de las pasadas anteriores
 * hasta un `make db-down`.
 */
test('apuntar una tarea y darla por hecha mueve la barra de lo hecho', async ({
  page,
}) => {
  const run = randomUUID()
  const title = `Recorrido de navegador ${run}`

  await page.goto('/register')
  await page.getByLabel('Nombre completo').fill('Persona de pruebas')
  await page.getByLabel('Email').fill(`e2e-${run}@example.com`)
  await page.getByLabel('Contraseña', { exact: true }).fill('clave-de-pruebas')
  await page.getByLabel('Repite la contraseña').fill('clave-de-pruebas')
  await page.getByRole('button', { name: 'Crear cuenta' }).click()
  await expect(page).toHaveURL('/tasks')

  await page.getByLabel('Título de la tarea').fill(title)
  await page.getByRole('button', { name: 'Crear tarea' }).click()
  const row = page.getByRole('listitem').filter({ hasText: title })
  await expect(row).toBeVisible()

  const before = await readProgress(page)
  const after = { done: before.done + 1, total: before.total }

  await row.getByRole('button', { name: 'Hecho' }).click()
  await expect(page.getByText(PROGRESS)).toHaveText(
    progressLabel(after.done, after.total),
  )
  await expect(percent(page, after.done, after.total)).toBeVisible()
  // Hecha, sale de la vista por defecto.
  await expect(row).toHaveCount(0)

  // Acotar la lista no cambia los números: cuentan el espacio, no la vista.
  await page
    .getByRole('group', { name: 'Filtrar por estado' })
    .getByRole('button', { name: 'Hecho' })
    .click()
  await expect(page).toHaveURL('/tasks?status=done')
  await expect(row).toBeVisible()
  await expect(page.getByText(PROGRESS)).toHaveText(
    progressLabel(after.done, after.total),
  )

  // Y lo que se ve no es solo el pintado optimista: el servidor lo guardó.
  await page.reload()
  await expect(row).toBeVisible()
  expect(await readProgress(page)).toEqual(after)
})
