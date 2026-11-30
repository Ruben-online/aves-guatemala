import process from 'node:process'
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

          rewrite: (path) => {
            const url = new URL(path, 'http://localhost')

            const requestedPage = Number(
              url.searchParams.get('page') || 1
            )

            const page =
              Number.isInteger(requestedPage) &&
              requestedPage > 0
                ? requestedPage
                : 1

            const params = new URLSearchParams({
              query: 'cnt:guatemala grp:birds',
              key: env.XENO_CANTO_API_KEY,
              page: String(page),
            })

            return `/api/3/recordings?${params.toString()}`
          },
        },
      },
    },
  }
})