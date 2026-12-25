import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const iconsDir = resolve(__dirname, '../public/icons')
mkdirSync(iconsDir, { recursive: true })

const CRC_TABLE = new Uint32Array(256)
for (let i = 0; i < 256; i++) {
  let c = i
  for (let j = 0; j < 8; j++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  CRC_TABLE[i] = c
}
function crc32(buf) {
  let crc = 0xffffffff
  for (const b of buf) crc = CRC_TABLE[(crc ^ b) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const t = Buffer.from(type)
  const c = Buffer.alloc(4); c.writeUInt32BE(crc32(Buffer.concat([t, data])))
  return Buffer.concat([len, t, data, c])
}

// Rotate point around center
function rotatePoint(x, y, cx, cy, angleDeg) {
  const rad = (angleDeg * Math.PI) / 180
  const cos = Math.cos(rad), sin = Math.sin(rad)
  return {
    x: cos * (x - cx) - sin * (y - cy) + cx,
    y: sin * (x - cx) + cos * (y - cy) + cy,
  }
}

// Check if point is inside a rounded rect (axis-aligned)
function inRoundedRect(x, y, rx, ry, rw, rh, radius) {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false
  const corners = [
    [rx + radius, ry + radius],
    [rx + rw - radius, ry + radius],
    [rx + radius, ry + rh - radius],
    [rx + rw - radius, ry + rh - radius],
  ]
  // corner zones
  if (x < rx + radius && y < ry + radius)
    return Math.hypot(x - corners[0][0], y - corners[0][1]) <= radius
  if (x > rx + rw - radius && y < ry + radius)
    return Math.hypot(x - corners[1][0], y - corners[1][1]) <= radius
  if (x < rx + radius && y > ry + rh - radius)
    return Math.hypot(x - corners[2][0], y - corners[2][1]) <= radius
  if (x > rx + rw - radius && y > ry + rh - radius)
    return Math.hypot(x - corners[3][0], y - corners[3][1]) <= radius
  return true
}

// Lerp color
function lerpColor(t, c1, c2) {
  return [
    Math.round(c1[0] + (c2[0] - c1[0]) * t),
    Math.round(c1[1] + (c2[1] - c1[1]) * t),
    Math.round(c1[2] + (c2[2] - c1[2]) * t),
  ]
}

const VIOLET = [109, 40, 217]   // #6d28d9
const CYAN   = [6, 182, 212]    // #06b6d4

function createPng(size) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 6 // RGBA

  const pad = size * 0.09
  const sqSize = size * 0.56
  const radius = size * 0.14
  const angle = 18

  // Square 1: left-center
  const s1x = pad
  const s1y = size * 0.22

  // Square 2: right-center, rotated 18deg around its own center
  const s2x = size - pad - sqSize
  const s2y = size * 0.22
  const s2cx = s2x + sqSize / 2
  const s2cy = s2y + sqSize / 2

  const rows = []

  for (let y = 0; y < size; y++) {
    const row = [0] // filter byte
    for (let x = 0; x < size; x++) {

      // Check square 1 (no rotation)
      const in1 = inRoundedRect(x, y, s1x, s1y, sqSize, sqSize, radius)

      // Check square 2 (rotate point back by -angle to test in local space)
      const p2 = rotatePoint(x, y, s2cx, s2cy, -angle)
      const in2 = inRoundedRect(p2.x, p2.y, s2x, s2y, sqSize, sqSize, radius)

      const inBoth = in1 && in2

      if (inBoth) {
        // Overlap: bright white-ish blend
        row.push(220, 240, 255, 230)
      } else if (in1) {
        // Square 1: violet → cyan diagonal gradient (top-left to bottom-right)
        const t = (x / size + y / size) / 2
        const [r, g, b] = lerpColor(t, VIOLET, CYAN)
        row.push(r, g, b, 235)
      } else if (in2) {
        // Square 2: cyan → violet (reversed)
        const t = (x / size + y / size) / 2
        const [r, g, b] = lerpColor(t, CYAN, VIOLET)
        row.push(r, g, b, 235)
      } else {
        // Transparent background
        row.push(0, 0, 0, 0)
      }
    }
    rows.push(Buffer.from(row))
  }

  const compressed = deflateSync(Buffer.concat(rows))
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', compressed), chunk('IEND', Buffer.alloc(0))])
}

writeFileSync(resolve(iconsDir, 'icon-192.png'), createPng(192))
writeFileSync(resolve(iconsDir, 'icon-512.png'), createPng(512))
console.log('✓ PWA icons generated: public/icons/icon-192.png, icon-512.png')
