import fs from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { computeVersionManifest, transformHtmlWithVersion } from './scripts/versioning.mjs'

const __dirname = dirname(fileURLToPath(import.meta.url))
const VIRTUAL_VERSION_ID = 'virtual:site-version'
const RESOLVED_VIRTUAL_VERSION_ID = `\0${VIRTUAL_VERSION_ID}`

function siteVersioningPlugin(rootDir) {
  let isBuild = false
  let outDir = resolve(rootDir, 'dist')

  const getManifest = () => computeVersionManifest(rootDir)

  return {
    name: 'site-versioning',
    configResolved(config) {
      isBuild = config.command === 'build'
      outDir = resolve(rootDir, config.build.outDir || 'dist')
    },
    resolveId(id) {
      if (id === VIRTUAL_VERSION_ID) return RESOLVED_VIRTUAL_VERSION_ID
      return null
    },
    load(id) {
      if (id !== RESOLVED_VIRTUAL_VERSION_ID) return null
      const manifest = getManifest()
      return [
        `export const SITE_VERSION = ${JSON.stringify(manifest.version)};`,
        `export const ASSET_VERSIONS = ${JSON.stringify(manifest.assets)};`,
      ].join('\n')
    },
    transformIndexHtml(html) {
      return transformHtmlWithVersion(html, getManifest())
    },
    configureServer(server) {
      server.middlewares.use('/version.json', (_req, res) => {
        const manifest = getManifest()
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
        res.end(JSON.stringify({ ...manifest, builtAt: new Date().toISOString() }, null, 2))
      })
    },
    closeBundle() {
      if (!isBuild) return
      const manifest = getManifest()
      fs.mkdirSync(outDir, { recursive: true })
      fs.writeFileSync(
        resolve(outDir, 'version.json'),
        JSON.stringify({ ...manifest, builtAt: new Date().toISOString() }, null, 2),
        'utf-8'
      )
    },
  }
}

export default defineConfig({
  plugins: [react(), siteVersioningPlugin(__dirname)],
  base: '/',
  // Only these HTML entries (plus public/) go into dist/. docs/ stays in git only.
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        about: resolve(__dirname, 'about/index.html'),
        work: resolve(__dirname, 'work/index.html'),
        terms: resolve(__dirname, 'terms/index.html'),
        credits: resolve(__dirname, 'credits/index.html'),
        sitemap: resolve(__dirname, 'sitemap/index.html'),
      },
    },
  },
})
