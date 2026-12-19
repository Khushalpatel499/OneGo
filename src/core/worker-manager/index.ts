/**
 * WorkerManager — loosely coupled factory for Web Workers.
 * Each worker is created on demand and terminated after use.
 */

export interface WorkerTask<T> {
  promise: Promise<T>
  terminate: () => void
}

export function runImageWorker(payload: {
  buffer: ArrayBuffer
  mimeType: string
  quality: number
  width?: number
  height?: number
}): WorkerTask<{ buffer: ArrayBuffer; mimeType: string }> {
  const worker = new Worker(
    new URL('./image.worker.ts', import.meta.url),
    { type: 'module' }
  )

  const promise = new Promise<{ buffer: ArrayBuffer; mimeType: string }>((resolve, reject) => {
    worker.onmessage = (e) => {
      if (e.data.ok) {
        resolve({ buffer: e.data.buffer, mimeType: e.data.mimeType })
      } else {
        reject(new Error(e.data.error))
      }
      worker.terminate()
    }
    worker.onerror = (err) => {
      reject(new Error(err.message))
      worker.terminate()
    }
  })

  worker.postMessage(payload, [payload.buffer])
  return { promise, terminate: () => worker.terminate() }
}

export function runHashWorker(
  buffer: ArrayBuffer,
  onPartial?: (algo: string, hash: string) => void
): WorkerTask<Record<string, string>> {
  const worker = new Worker(
    new URL('./hash.worker.ts', import.meta.url),
    { type: 'module' }
  )

  const promise = new Promise<Record<string, string>>((resolve, reject) => {
    worker.onmessage = (e) => {
      if (!e.data.ok) {
        reject(new Error(e.data.error))
        worker.terminate()
        return
      }
      if (e.data.partial && onPartial) {
        onPartial(e.data.algo, e.data.hash)
      }
      if (e.data.done) {
        resolve(e.data.results)
        worker.terminate()
      }
    }
    worker.onerror = (err) => {
      reject(new Error(err.message))
      worker.terminate()
    }
  })

  // Transfer buffer ownership to worker
  worker.postMessage({ buffer }, [buffer])
  return { promise, terminate: () => worker.terminate() }
}
