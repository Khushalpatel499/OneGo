import { writeFileSync, readFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const out = resolve(__dirname, '../public/og-image.svg')

// Read tool count from registry
let toolCount = '142'
try {
  const registry = readFileSync(resolve(__dirname, '../src/registry/tool-registry.ts'), 'utf8')
  const matches = registry.match(/id:/g)
  if (matches) toolCount = String(matches.length)
} catch { /* use default */ }

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#0a0a12"/>
      <stop offset="60%" stop-color="#0f0820"/>
      <stop offset="100%" stop-color="#130a28"/>
    </linearGradient>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#7c3aed"/>
      <stop offset="100%" stop-color="#a855f7"/>
    </linearGradient>
    <linearGradient id="accentH" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#7c3aed"/>
      <stop offset="100%" stop-color="#a855f7"/>
    </linearGradient>
    <linearGradient id="titleGrad" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="100%" stop-color="#e9d5ff"/>
    </linearGradient>
    <filter id="glow">
      <feGaussianBlur stdDeviation="32" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
    <filter id="softglow">
      <feGaussianBlur stdDeviation="8" result="blur"/>
      <feComposite in="SourceGraphic" in2="blur" operator="over"/>
    </filter>
    <clipPath id="card">
      <rect width="1200" height="630" rx="0"/>
    </clipPath>
  </defs>

  <g clip-path="url(#card)">
    <!-- Background -->
    <rect width="1200" height="630" fill="url(#bg)"/>

    <!-- Dot grid -->
    <pattern id="dots" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
      <circle cx="1" cy="1" r="1" fill="#ffffff" opacity="0.04"/>
    </pattern>
    <rect width="1200" height="630" fill="url(#dots)"/>

    <!-- Glow blobs -->
    <ellipse cx="600" cy="280" rx="420" ry="260" fill="#7c3aed" opacity="0.10" filter="url(#glow)"/>
    <ellipse cx="200" cy="500" rx="200" ry="150" fill="#6d28d9" opacity="0.08" filter="url(#glow)"/>
    <ellipse cx="1000" cy="150" rx="180" ry="130" fill="#a855f7" opacity="0.07" filter="url(#glow)"/>

    <!-- Top accent line -->
    <rect x="0" y="0" width="1200" height="3" fill="url(#accentH)"/>

    <!-- Logo mark -->
    <rect x="536" y="148" width="64" height="64" rx="16" fill="url(#accent)"/>
    <rect x="536" y="148" width="64" height="64" rx="16" fill="none" stroke="white" stroke-opacity="0.2" stroke-width="1.5"/>
    <!-- Lightning bolt SVG path (not emoji) -->
    <path d="M572 158L556 184h10.5L562 222L578 196h-10.5L572 158z" fill="white" opacity="0.95"/>

    <!-- Brand name -->
    <text x="600" y="268" font-family="system-ui,-apple-system,BlinkMacSystemFont,sans-serif"
      font-size="80" font-weight="800" fill="url(#titleGrad)"
      text-anchor="middle" letter-spacing="-3">OneGo</text>

    <!-- Tagline -->
    <text x="600" y="322" font-family="system-ui,-apple-system,sans-serif"
      font-size="24" fill="#a78bfa" text-anchor="middle" letter-spacing="0.2">
      Everything you need. Right in your browser.
    </text>

    <!-- Divider -->
    <line x1="480" y1="356" x2="720" y2="356" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1"/>

    <!-- Stat pills row -->
    <g font-family="system-ui,-apple-system,sans-serif" font-size="15">
      <!-- Pill 1 -->
      <rect x="196" y="378" width="172" height="38" rx="19" fill="#ffffff0d" stroke="#ffffff18" stroke-width="1"/>
      <text x="282" y="402" fill="#e2e8f0" text-anchor="middle">⚡ ${toolCount}+ Tools</text>

      <!-- Pill 2 -->
      <rect x="384" y="378" width="172" height="38" rx="19" fill="#ffffff0d" stroke="#ffffff18" stroke-width="1"/>
      <text x="470" y="402" fill="#e2e8f0" text-anchor="middle">🔒 100% Local</text>

      <!-- Pill 3 -->
      <rect x="572" y="378" width="172" height="38" rx="19" fill="#ffffff0d" stroke="#ffffff18" stroke-width="1"/>
      <text x="658" y="402" fill="#e2e8f0" text-anchor="middle">☁️ No Uploads</text>

      <!-- Pill 4 -->
      <rect x="760" y="378" width="172" height="38" rx="19" fill="#ffffff0d" stroke="#ffffff18" stroke-width="1"/>
      <text x="846" y="402" fill="#e2e8f0" text-anchor="middle">✨ Free Forever</text>
    </g>

    <!-- Category chips -->
    <g font-family="system-ui,-apple-system,sans-serif" font-size="13" fill="#6d28d9">
      <rect x="282" y="440" width="90" height="28" rx="14" fill="#7c3aed22" stroke="#7c3aed44" stroke-width="1"/>
      <text x="327" y="459" fill="#c4b5fd" text-anchor="middle">Images</text>

      <rect x="384" y="440" width="70" height="28" rx="14" fill="#7c3aed22" stroke="#7c3aed44" stroke-width="1"/>
      <text x="419" y="459" fill="#c4b5fd" text-anchor="middle">PDF</text>

      <rect x="466" y="440" width="100" height="28" rx="14" fill="#7c3aed22" stroke="#7c3aed44" stroke-width="1"/>
      <text x="516" y="459" fill="#c4b5fd" text-anchor="middle">Developer</text>

      <rect x="578" y="440" width="70" height="28" rx="14" fill="#7c3aed22" stroke="#7c3aed44" stroke-width="1"/>
      <text x="613" y="459" fill="#c4b5fd" text-anchor="middle">Data</text>

      <rect x="660" y="440" width="80" height="28" rx="14" fill="#7c3aed22" stroke="#7c3aed44" stroke-width="1"/>
      <text x="700" y="459" fill="#c4b5fd" text-anchor="middle">Security</text>

      <rect x="752" y="440" width="70" height="28" rx="14" fill="#7c3aed22" stroke="#7c3aed44" stroke-width="1"/>
      <text x="787" y="459" fill="#c4b5fd" text-anchor="middle">Math</text>

      <rect x="834" y="440" width="84" height="28" rx="14" fill="#7c3aed22" stroke="#7c3aed44" stroke-width="1"/>
      <text x="876" y="459" fill="#c4b5fd" text-anchor="middle">Network</text>
    </g>

    <!-- URL -->
    <text x="600" y="560" font-family="system-ui,-apple-system,sans-serif"
      font-size="16" fill="#4b5563" text-anchor="middle">onego.pages.dev</text>
  </g>
</svg>`

writeFileSync(out, svg)
console.log('✓ og-image.svg generated')
