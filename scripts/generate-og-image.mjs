// Generates public/og-image.svg (used as og:image fallback)
// For a real PNG, use a headless browser or design tool.
// This SVG is 1200x630 and works as og:image on most platforms that accept SVG.
import { writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const out = resolve(__dirname, '../public/og-image.svg')

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0f0f0f"/>
      <stop offset="100%" stop-color="#1a0a2e"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#7c3aed"/>
      <stop offset="100%" stop-color="#a855f7"/>
    </linearGradient>
  </defs>

  <!-- Background -->
  <rect width="1200" height="630" fill="url(#bg)"/>

  <!-- Subtle grid -->
  <g stroke="#ffffff08" stroke-width="1">
    <line x1="0" y1="105" x2="1200" y2="105"/>
    <line x1="0" y1="210" x2="1200" y2="210"/>
    <line x1="0" y1="315" x2="1200" y2="315"/>
    <line x1="0" y1="420" x2="1200" y2="420"/>
    <line x1="0" y1="525" x2="1200" y2="525"/>
    <line x1="200" y1="0" x2="200" y2="630"/>
    <line x1="400" y1="0" x2="400" y2="630"/>
    <line x1="600" y1="0" x2="600" y2="630"/>
    <line x1="800" y1="0" x2="800" y2="630"/>
    <line x1="1000" y1="0" x2="1000" y2="630"/>
  </g>

  <!-- Glow blob -->
  <ellipse cx="600" cy="315" rx="380" ry="220" fill="#7c3aed" opacity="0.12"/>

  <!-- Logo box -->
  <rect x="540" y="170" width="56" height="56" rx="14" fill="url(#accent)"/>
  <text x="568" y="208" font-family="system-ui,sans-serif" font-size="30" font-weight="700" fill="white" text-anchor="middle">⚡</text>

  <!-- Title -->
  <text x="600" y="290" font-family="system-ui,-apple-system,sans-serif" font-size="72" font-weight="800" fill="white" text-anchor="middle" letter-spacing="-2">OneGo</text>

  <!-- Tagline -->
  <text x="600" y="348" font-family="system-ui,-apple-system,sans-serif" font-size="26" fill="#a78bfa" text-anchor="middle">Everything you need. Right in your browser.</text>

  <!-- Pills -->
  <rect x="218" y="390" width="180" height="40" rx="20" fill="#ffffff10" stroke="#ffffff20" stroke-width="1"/>
  <text x="308" y="415" font-family="system-ui,sans-serif" font-size="16" fill="#e2e8f0" text-anchor="middle">88+ Tools</text>

  <rect x="418" y="390" width="180" height="40" rx="20" fill="#ffffff10" stroke="#ffffff20" stroke-width="1"/>
  <text x="508" y="415" font-family="system-ui,sans-serif" font-size="16" fill="#e2e8f0" text-anchor="middle">100% Local</text>

  <rect x="618" y="390" width="180" height="40" rx="20" fill="#ffffff10" stroke="#ffffff20" stroke-width="1"/>
  <text x="708" y="415" font-family="system-ui,sans-serif" font-size="16" fill="#e2e8f0" text-anchor="middle">No Uploads</text>

  <rect x="818" y="390" width="180" height="40" rx="20" fill="#ffffff10" stroke="#ffffff20" stroke-width="1"/>
  <text x="908" y="415" font-family="system-ui,sans-serif" font-size="16" fill="#e2e8f0" text-anchor="middle">Free Forever</text>

  <!-- URL -->
  <text x="600" y="570" font-family="system-ui,sans-serif" font-size="18" fill="#6b7280" text-anchor="middle">onego.pages.dev</text>
</svg>`

writeFileSync(out, svg)
console.log('✓ og-image.svg generated')
