import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react()],

    server: {
      proxy: {
        '/api/birds': {
          target: 'https://xeno-canto.org',
          changeOrigin: true,
          secure: true,

          rewrite: () => {
            const params = new URLSearchParams({
              query: 'cnt:guatemala grp:birds',
              key: env.XENO_CANTO_API_KEY,
            })

            return `/api/3/recordings?${params.toString()}`
          },
        },
      },
    },
  }
})