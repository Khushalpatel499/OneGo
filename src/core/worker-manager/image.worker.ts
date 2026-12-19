// Image compression worker — no DOM access needed except OffscreenCanvas
self.onmessage = async (e: MessageEvent) => {
  const { buffer, mimeType, quality, width, height } = e.data as {
    buffer: ArrayBuffer
    mimeType: string
    quality: number
    width?: number
    height?: number
  }

  try {
    const blob = new Blob([buffer], { type: mimeType })
    const imageBitmap = await createImageBitmap(blob)

    const w = width ?? imageBitmap.width
    const h = height ?? imageBitmap.height

    const canvas = new OffscreenCanvas(w, h)
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(imageBitmap, 0, 0, w, h)
    imageBitmap.close()

    const outputMime = mimeType === 'image/png' ? 'image/png' : 'image/jpeg'
    const resultBlob = await canvas.convertToBlob({ type: outputMime, quality: quality / 100 })
    const resultBuffer = await resultBlob.arrayBuffer()

    self.postMessage({ ok: true, buffer: resultBuffer, mimeType: outputMime })
  } catch (err) {
    self.postMessage({ ok: false, error: err instanceof Error ? err.message : 'Worker failed' })
  }
}
