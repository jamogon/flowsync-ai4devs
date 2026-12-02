import { randomUUID } from 'node:crypto'
import { expect, test } from '@playwright/test'

/**
 * El único recorrido de punta a punta: alguien sin cuenta se registra, llega a
 * la lista y apunta su primera tarea. Los estados de cada pantalla (filtros,
 * cambios de estado, la barra de lo hecho) no se comprueban aquí.
 *
 * El correo y el título cambian en cada pase: `db-test` guarda lo de los pases
 * anteriores hasta un `make db-down`, y el registro no admite un correo
 * repetido.
 */
test('una persona sin cuenta se registra y apunta su primera tarea', async ({
  page,
}) => {
  const run = randomUUID()
  const title = `Primera tarea ${run}`

  await page.goto('/register')
  await page.getByLabel('Nombre completo').fill('Persona de pruebas')
  await page.getByLabel('Email').fill(`e2e-${run}@example.com`)
  await page.getByLabel('Contraseña', { exact: true }).fill('clave-de-pruebas')
  await page.getByLabel('Repite la contraseña').fill('clave-de-pruebas')
  await page.getByRole('button', { name: 'Crear cuenta' }).click()

  await expect(
    page.getByRole('heading', { name: 'Tareas del equipo' }),
  ).toBeVisible()

  await page.getByLabel('Título de la tarea').fill(title)
  await page.getByRole('button', { name: 'Crear tarea' }).click()

  await expect(
    page.getByRole('listitem').filter({ hasText: title }),
  ).toBeVisible()
})
