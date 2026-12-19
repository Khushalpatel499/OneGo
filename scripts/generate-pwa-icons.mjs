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

function createPng(size) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8; ihdr[9] = 2 // 8-bit RGB

  const cx = size / 2, cy = size / 2
  const r = size * 0.32
  const cornerR = size * 0.20
  const rows = []

  for (let y = 0; y < size; y++) {
    const row = [0] // filter byte per row
    for (let x = 0; x < size; x++) {
      const dx = x - cx, dy = y - cy
      const dist = Math.sqrt(dx * dx + dy * dy)

      // Rounded corner mask
      const inCorner = (
        (x < cornerR && y < cornerR && Math.sqrt((x - cornerR) ** 2 + (y - cornerR) ** 2) > cornerR) ||
        (x > size - cornerR && y < cornerR && Math.sqrt((x - (size - cornerR)) ** 2 + (y - cornerR) ** 2) > cornerR) ||
        (x < cornerR && y > size - cornerR && Math.sqrt((x - cornerR) ** 2 + (y - (size - cornerR)) ** 2) > cornerR) ||
        (x > size - cornerR && y > size - cornerR && Math.sqrt((x - (size - cornerR)) ** 2 + (y - (size - cornerR)) ** 2) > cornerR)
      )

      if (inCorner) {
        row.push(255, 255, 255) // white corners (transparent-ish)
      } else if (dist < r) {
        // White circle with purple lightning bolt
        const nx = (x - cx) / r, ny = (y - cy) / r
        const bolt = (ny < 0 && nx > ny * 0.5 - 0.15 && nx < ny * 0.5 + 0.35) ||
                     (ny >= 0 && nx > ny * 0.5 - 0.35 && nx < ny * 0.5 + 0.15)
        row.push(bolt ? 0x7c : 255, bolt ? 0x3a : 255, bolt ? 0xed : 255)
      } else {
        row.push(0x7c, 0x3a, 0xed) // purple background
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
