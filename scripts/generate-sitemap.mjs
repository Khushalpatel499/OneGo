// scripts/generate-sitemap.mjs — run after build: node scripts/generate-sitemap.mjs
import { writeFileSync, readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const BASE_URL = 'https://one-go-khushal.vercel.app'
const NOW = new Date().toISOString().split('T')[0]

// Auto-extract tool routes from registry source (no need to maintain a separate list)
const registrySource = readFileSync(resolve(__dirname, '../src/registry/tool-registry.ts'), 'utf-8')
const toolRoutes = [...registrySource.matchAll(/route:\s*'(\/tools\/[^']+)'/g)].map(m => m[1])

const staticPages = ['/', '/tools', '/about', '/privacy', '/dashboard', '/collections', '/changelog']
const categoryRoutes = [
  '/category/images', '/category/pdf', '/category/developer',
  '/category/data', '/category/files', '/category/text',
  '/category/math', '/category/security', '/category/network', '/category/finance',
]

const allUrls = [...staticPages, ...categoryRoutes, ...toolRoutes]

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allUrls.map(url => `  <url>
    <loc>${BASE_URL}${url}</loc>
    <lastmod>${NOW}</lastmod>
    <changefreq>${url === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${url === '/' ? '1.0' : url.startsWith('/tools/') ? '0.8' : '0.6'}</priority>
  </url>`).join('\n')}
</urlset>`

const outPath = resolve(__dirname, '../dist/sitemap.xml')
writeFileSync(outPath, xml, 'utf-8')
console.log(`Sitemap generated: ${allUrls.length} URLs -> dist/sitemap.xml`)
