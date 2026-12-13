import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const ENTRY_HTML_FILES = [
  'index.html',
  'about/index.html',
  'work/index.html',
  'terms/index.html',
  'credits/index.html',
  'sitemap/index.html',
]

const ROOT_CONFIG_FILES = [
  'package.json',
  'vite.config.js',
  'scripts/prerender.mjs',
  'scripts/versioning.mjs',
]

function walkFiles(dir) {
  if (!fs.existsSync(dir)) return []
  const entries = fs.readdirSync(dir, { withFileTypes: true })
  const files = []
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...walkFiles(fullPath))
    } else if (entry.isFile()) {
      files.push(fullPath)
    }
  }
  return files.sort()
}

function sha256Short(filePath, length = 8) {
  const buf = fs.readFileSync(filePath)
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, length)
}

export function computeVersionManifest(rootDir) {
  const publicDir = path.join(rootDir, 'public')
  const srcDir = path.join(rootDir, 'src')

  const assetVersions = {}
  const publicFiles = walkFiles(publicDir)

  for (const absPath of publicFiles) {
    const rel = path.relative(publicDir, absPath).split(path.sep).join('/')
    if (rel === '.htaccess' || rel === '404.html' || rel === 'version.json') {
      continue
    }
    assetVersions[`/${rel}`] = sha256Short(absPath, 8)
  }

  const siteHasher = crypto.createHash('sha256')
  const inputs = [
    ...ROOT_CONFIG_FILES.map((f) => path.join(rootDir, f)),
    ...ENTRY_HTML_FILES.map((f) => path.join(rootDir, f)),
    ...walkFiles(srcDir),
    ...publicFiles,
  ]

  for (const absPath of inputs) {
    if (!fs.existsSync(absPath)) continue
    const rel = path.relative(rootDir, absPath).split(path.sep).join('/')
    siteHasher.update(rel)
    siteHasher.update('\0')
    siteHasher.update(fs.readFileSync(absPath))
    siteHasher.update('\0')
  }

  const siteHash = siteHasher.digest('hex').slice(0, 10)
  return {
    version: `v-${siteHash}`,
    assets: assetVersions,
  }
}

export function versionAssetUrl(rawUrl, assetVersions = {}, fallbackVersion = '') {
  if (!rawUrl || typeof rawUrl !== 'string') return rawUrl
  if (/^(data:|mailto:|tel:|javascript:)/i.test(rawUrl)) return rawUrl

  const [beforeHash, hashPart] = rawUrl.split('#')
  const [pathname, queryPart] = beforeHash.split('?')

  // Leave external URLs outside our own domain untouched
  let lookupKey = pathname
  if (/^https?:\/\//i.test(pathname)) {
    try {
      const parsed = new URL(pathname)
      if (parsed.hostname !== 'akashnalawade.com') return rawUrl
      lookupKey = parsed.pathname
    } catch {
      return rawUrl
    }
  }

  const normalizedPath = lookupKey.startsWith('/') ? lookupKey : `/${lookupKey}`
  const ver = assetVersions[normalizedPath] || fallbackVersion
  if (!ver) return rawUrl

  const params = new URLSearchParams(queryPart || '')
  params.set('v', ver)
  const rebuilt = `${pathname}?${params.toString()}`
  return hashPart !== undefined ? `${rebuilt}#${hashPart}` : rebuilt
}

export function transformHtmlWithVersion(html, manifest) {
  let out = html
  const { version, assets } = manifest

  // Stamp page version meta tag
  if (!/<meta\s+name=["']site-version["']/i.test(out)) {
    out = out.replace(
      /(<meta\s+name=["']viewport["'][^>]*>\s*)/i,
      `$1<meta name="site-version" content="${version}" />\n    `
    )
  }

  // Version favicon link
  out = out.replace(
    /(<link\s+[^>]*rel=["']icon["'][^>]*href=["'])(\/favicon\.svg)(["'][^>]*>)/i,
    (_, prefix, href, suffix) => `${prefix}${versionAssetUrl(href, assets, version)}${suffix}`
  )

  // Version og:image and twitter:image meta tags so social crawlers fetch fresh previews
  out = out.replace(
    /(<meta\s+(?:property=["']og:image["']|name=["']twitter:image["'])\s+content=["'])(https:\/\/akashnalawade\.com\/images\/og\.jpg)(["'][^>]*>)/gi,
    (_, prefix, url, suffix) => `${prefix}${versionAssetUrl(url, assets, version)}${suffix}`
  )

  return out
}
