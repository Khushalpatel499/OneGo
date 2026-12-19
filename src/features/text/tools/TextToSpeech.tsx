import { useState, useEffect, useRef } from 'react'
import { Play, Square, Volume2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'

export default function TextToSpeech() {
  const [text, setText] = useState('Welcome to OneGo — everything you need, right in your browser.')
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [voiceIdx, setVoiceIdx] = useState(0)
  const [rate, setRate] = useState(1)
  const [pitch, setPitch] = useState(1)
  const [speaking, setSpeaking] = useState(false)
  const uttRef = useRef<SpeechSynthesisUtterance | null>(null)
  const supported = 'speechSynthesis' in window

  useEffect(() => {
    function load() {
      const v = speechSynthesis.getVoices().filter(v => v.lang.startsWith('en'))
      setVoices(v)
    }
    load()
    speechSynthesis.addEventListener('voiceschanged', load)
    return () => speechSynthesis.removeEventListener('voiceschanged', load)
  }, [])

  function speak() {
    if (!text.trim()) return
    speechSynthesis.cancel()
    const utt = new SpeechSynthesisUtterance(text)
    if (voices[voiceIdx]) utt.voice = voices[voiceIdx]
    utt.rate = rate
    utt.pitch = pitch
    utt.onstart = () => setSpeaking(true)
    utt.onend = () => setSpeaking(false)
    utt.onerror = () => setSpeaking(false)
    uttRef.current = utt
    speechSynthesis.speak(utt)
  }

  function stop() {
    speechSynthesis.cancel()
    setSpeaking(false)
  }

  if (!supported) {
    return (
      <ToolLayout toolId="text-to-speech" name="Text to Speech" description="Convert text to spoken audio using your browser's speech synthesis." category="text">
        <p className="text-sm text-destructive">Your browser does not support the Web Speech API.</p>
      </ToolLayout>
    )
  }

  return (
    <ToolLayout toolId="text-to-speech" name="Text to Speech" description="Convert text to spoken audio using your browser's built-in speech synthesis. No uploads." category="text">
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Text</label>
          <Textarea value={text} onChange={e => setText(e.target.value)} rows={5} placeholder="Enter text to speak…" />
          <p className="text-xs text-muted-foreground text-right">{text.length} characters</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {voices.length > 0 && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Voice</label>
              <select
                value={voiceIdx}
                onChange={e => setVoiceIdx(Number(e.target.value))}
                className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {voices.map((v, i) => <option key={i} value={i}>{v.name}</option>)}
              </select>
            </div>
          )}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Speed: {rate}x</label>
            <input type="range" min={0.5} max={2} step={0.1} value={rate} onChange={e => setRate(Number(e.target.value))} className="w-full" />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-muted-foreground">Pitch: {pitch}</label>
            <input type="range" min={0.5} max={2} step={0.1} value={pitch} onChange={e => setPitch(Number(e.target.value))} className="w-full" />
          </div>
        </div>

        <div className="flex items-center gap-3">
          {speaking ? (
            <Button variant="destructive" onClick={stop} className="gap-2">
              <Square className="h-4 w-4" /> Stop
            </Button>
          ) : (
            <Button onClick={speak} disabled={!text.trim()} className="gap-2">
              <Play className="h-4 w-4" /> Speak
            </Button>
          )}
          {speaking && (
            <div className="flex items-center gap-1.5 text-sm text-primary animate-pulse">
              <Volume2 className="h-4 w-4" /> Speaking…
            </div>
          )}
        </div>
      </div>
    </ToolLayout>
  )
}
