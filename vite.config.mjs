import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import autoprefixer from 'autoprefixer'

const racine = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, racine, 'VITE_')

  // Connexion Microsoft : les deux identifiants vont ensemble. Un seul des deux
  // produirait une page de connexion qui ne mène nulle part : on s'arrête tout de suite.
  const tenant = Boolean(env.VITE_ENTRA_TENANT_ID)
  const client = Boolean(env.VITE_ENTRA_CLIENT_ID)
  if (command === 'build' && tenant !== client) {
    throw new Error(
      'VITE_ENTRA_TENANT_ID et VITE_ENTRA_CLIENT_ID se renseignent ensemble (voir .env.example).',
    )
  }

  return {
    base: '/',
    build: { outDir: 'build' },
    css: { postcss: { plugins: [autoprefixer({})] } },
    plugins: [react()],
    resolve: {
      alias: [{ find: 'src/', replacement: `${path.resolve(racine, 'src')}/` }],
    },
    server: {
      port: 3100,
      // Worker Cloudflare lancé à côté (npm run serveur) : /api/… lui est transmis
      proxy: { '/api': 'http://localhost:8787' },
    },
    preview: { port: 3100 },
  }
})
