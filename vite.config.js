import { readFileSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The security headers (CSP etc.) live in vercel.json. `vite preview` serves
// the same ones, so a CSP violation shows up locally before a deploy. Not in
// dev: Vite's dev server needs inline scripts for hot reload.
const vercel = JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8'))
const securityHeaders = Object.fromEntries(
  vercel.headers.find((h) => h.source === '/(.*)').headers.map(({ key, value }) => [key, value])
)

// Writes the build's JS/CSS file list into dist/sw.js (placeholder
// `self.__ASSETS = []`). The service worker caches them all on install, so a
// lazily loaded chunk (root explorer) also works offline, and drops files of
// earlier deploys. The list also changes sw.js itself, so every deploy with new
// bundles installs a new service worker.
function serviceWorkerAssets() {
  let outDir
  let assets = []
  return {
    name: 'kalima-sw-assets',
    apply: 'build',
    configResolved(config) { outDir = config.build.outDir },
    generateBundle(_, bundle) {
      assets = Object.keys(bundle).filter((f) => /\.(js|css)$/.test(f)).map((f) => `/${f}`).sort()
    },
    closeBundle() {
      const file = `${outDir}/sw.js`
      const src = readFileSync(file, 'utf8')
      const out = src.replace('self.__ASSETS = []', `self.__ASSETS = ${JSON.stringify(assets)}`)
      if (out === src) throw new Error('sw.js: placeholder self.__ASSETS = [] not found')
      writeFileSync(file, out)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), serviceWorkerAssets()],
  preview: { headers: securityHeaders },
  build: {
    rolldownOptions: {
      output: {
        // Split by how often a part changes: libraries and vocabulary rarely,
        // app code often. After an update the service worker only downloads
        // the chunks whose hash changed.
        codeSplitting: {
          groups: [
            { name: 'vendor', test: /node_modules/ },
            { name: 'vocab', test: /src[\\/]data[\\/]vocab[\\/]/ },
          ],
        },
      },
    },
  },
})
