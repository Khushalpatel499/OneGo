// Hash worker — computes SHA-1, SHA-256, SHA-512 off main thread
self.onmessage = async (e: MessageEvent) => {
  const { buffer } = e.data as { buffer: ArrayBuffer }

  try {
    const algorithms = ['SHA-1', 'SHA-256', 'SHA-512'] as const
    const results: Record<string, string> = {}

    for (const algo of algorithms) {
      const digest = await crypto.subtle.digest(algo, buffer)
      results[algo] = Array.from(new Uint8Array(digest))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('')
      self.postMessage({ ok: true, partial: true, algo, hash: results[algo] })
    }

    self.postMessage({ ok: true, done: true, results })
  } catch (err) {
    self.postMessage({ ok: false, error: err instanceof Error ? err.message : 'Hash failed' })
  }
}
