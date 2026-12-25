import { useState, useRef, useCallback } from 'react'
import { Circle, Square, Download, Monitor, Mic, MicOff } from 'lucide-react'
import { cn } from '@/lib/utils'

type State = 'idle' | 'recording' | 'stopped'

export default function ScreenRecorder() {
  const [state, setState] = useState<State>('idle')
  const [withAudio, setWithAudio] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [url, setUrl] = useState<string | null>(null)
  const [mimeType, setMimeType] = useState('video/webm')
  const mediaRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const start = useCallback(async () => {
    try {
      const display = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: withAudio })
      let stream = display
      if (withAudio) {
        try {
          const mic = await navigator.mediaDevices.getUserMedia({ audio: true })
          const ctx = new AudioContext()
          const dest = ctx.createMediaStreamDestination()
          mic.getAudioTracks().forEach(t => ctx.createMediaStreamSource(new MediaStream([t])).connect(dest))
          display.getAudioTracks().forEach(t => ctx.createMediaStreamSource(new MediaStream([t])).connect(dest))
          stream = new MediaStream([...display.getVideoTracks(), ...dest.stream.getAudioTracks()])
        } catch { /* mic denied — continue without */ }
      }
      streamRef.current = stream
      chunksRef.current = []
      setUrl(null)

      const supported = ['video/webm;codecs=vp9', 'video/webm', 'video/mp4']
      const mime = supported.find(m => MediaRecorder.isTypeSupported(m)) ?? 'video/webm'
      setMimeType(mime)

      const rec = new MediaRecorder(stream, { mimeType: mime })
      rec.ondataavailable = e => { if (e.data.size > 0) chunksRef.current.push(e.data) }
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mime })
        setUrl(URL.createObjectURL(blob))
        stream.getTracks().forEach(t => t.stop())
        if (timerRef.current) clearInterval(timerRef.current)
        setState('stopped')
      }
      rec.start(250)
      mediaRef.current = rec
      setElapsed(0)
      setState('recording')
      timerRef.current = setInterval(() => setElapsed(s => s + 1), 1000)

      // auto-stop when user ends share
      display.getVideoTracks()[0].onended = () => rec.state === 'recording' && rec.stop()
    } catch (err: unknown) {
      if ((err as Error).name !== 'NotAllowedError') alert('Could not start recording: ' + (err as Error).message)
    }
  }, [withAudio])

  const stop = useCallback(() => {
    mediaRef.current?.stop()
  }, [])

  const download = useCallback(() => {
    if (!url) return
    const ext = mimeType.includes('mp4') ? 'mp4' : 'webm'
    const a = document.createElement('a')
    a.href = url
    a.download = `recording-${Date.now()}.${ext}`
    a.click()
  }, [url, mimeType])

  const reset = () => { setUrl(null); setState('idle'); setElapsed(0) }

  const fmtTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  return (
    <div className="max-w-md mx-auto space-y-6 p-4 pb-20 md:pb-4 animate-fade-in">
      <div className="rounded-xl border bg-card p-6 flex flex-col items-center gap-4">
        <div className={cn('w-20 h-20 rounded-full flex items-center justify-center transition-colors',
          state === 'recording' ? 'bg-red-100 dark:bg-red-950/40' : 'bg-muted')}>
          {state === 'recording'
            ? <Circle className="h-10 w-10 text-red-500 fill-red-500 animate-pulse" />
            : <Monitor className="h-10 w-10 text-muted-foreground" />}
        </div>

        {state === 'recording' && (
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="font-mono text-lg font-bold">{fmtTime(elapsed)}</span>
          </div>
        )}

        {state === 'idle' && (
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            {withAudio ? <Mic className="h-4 w-4 text-primary" /> : <MicOff className="h-4 w-4 text-muted-foreground" />}
            <input type="checkbox" checked={withAudio} onChange={e => setWithAudio(e.target.checked)} className="rounded" />
            Record with microphone
          </label>
        )}

        {state === 'idle' && (
          <button onClick={start}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold transition-colors">
            <Circle className="h-4 w-4 fill-white" /> Start Recording
          </button>
        )}

        {state === 'recording' && (
          <button onClick={stop}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-foreground text-background font-semibold hover:opacity-80 transition-opacity">
            <Square className="h-4 w-4 fill-current" /> Stop Recording
          </button>
        )}
      </div>

      {state === 'stopped' && url && (
        <div className="space-y-3">
          <video src={url} controls className="w-full rounded-xl border bg-black" />
          <div className="flex gap-2">
            <button onClick={download}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-primary-foreground font-medium hover:opacity-90 transition-opacity">
              <Download className="h-4 w-4" /> Download {mimeType.includes('mp4') ? 'MP4' : 'WebM'}
            </button>
            <button onClick={reset}
              className="px-4 py-2.5 rounded-xl border bg-card hover:bg-accent text-sm font-medium transition-colors">
              New Recording
            </button>
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-card p-4 space-y-1.5 text-xs text-muted-foreground">
        <p className="font-medium text-foreground text-sm">How it works</p>
        <p>• Uses your browser's built-in Screen Capture API</p>
        <p>• Nothing is uploaded — recording stays on your device</p>
        <p>• Choose a tab, window or entire screen when prompted</p>
        <p>• Saves as WebM (Chrome/Firefox) or MP4 (Safari)</p>
      </div>
    </div>
  )
}
