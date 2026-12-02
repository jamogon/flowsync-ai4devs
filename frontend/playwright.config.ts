import { defineConfig, devices } from '@playwright/test'

// El recorrido levanta su propia pareja de servidores, en puertos que no son
// los de `make start`: así no reutiliza por accidente un backend conectado a la
// base de desarrollo, y puede correr con la app de siempre arrancada al lado.
const API_PORT = 3334
const WEB_PORT = 5174

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  forbidOnly: Boolean(process.env.CI),
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      // En modo desarrollo, porque el CORS solo deja pasar a otro origen con
      // `app.inDev`; pero contra `db-test`, que es efímera, y no contra la base
      // de desarrollo. Adonis da prioridad a lo que ya trae el entorno sobre lo
      // que lee de `.env`, y `db-test` usa las mismas credenciales que `db`.
      command: 'node ace serve',
      cwd: '../backend',
      env: {
        NODE_ENV: 'development',
        PORT: String(API_PORT),
        DB_PORT: '54411',
        DB_DATABASE: 'flowsync_test',
        SESSION_DRIVER: 'memory',
      },
      // Sin sesión, el perfil responde 401: para Playwright eso ya es «arrancado».
      url: `http://localhost:${API_PORT}/api/v1/account/profile`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
    {
      command: `npx vite --port ${WEB_PORT} --strictPort`,
      env: { VITE_API_URL: `http://localhost:${API_PORT}` },
      url: `http://localhost:${WEB_PORT}`,
      reuseExistingServer: false,
      timeout: 60_000,
    },
  ],
})
