import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

function resolveSiteOrigin() {
  if (process.env.SITE_URL) {
    return process.env.SITE_URL.replace(/\/+$/, '')
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`
  }
  return ''
}

function ogSiteOriginPlugin() {
  const origin = resolveSiteOrigin()
  return {
    name: 'og-site-origin',
    transformIndexHtml(html) {
      return html.replaceAll('__SITE_ORIGIN__', origin)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), ogSiteOriginPlugin()],
  base: '/',
})
