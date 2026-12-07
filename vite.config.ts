import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  // Sem prefixo VITE_, a chave fica só no servidor do Vite e não vai para o bundle.
  const env = loadEnv(mode, process.cwd(), '')
  const route = (name: string) => ({
    target: env.API_URL || 'http://localhost:4444',
    changeOrigin: true,
    rewrite: () => `/v1/${name}`,
    headers: { 'x-api-key': env.API_KEY || '' },
  })

  return {
    plugins: [react(), tailwindcss()],
    // Só para desenvolvimento. Em produção quem faz isso é a pasta api/.
    server: { proxy: { '/api/info': route('info'), '/api/link': route('link') } },
  }
})
