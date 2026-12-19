import { useState, useRef } from 'react'
import { Mic, MicOff, Trash2 } from 'lucide-react'
import { ToolLayout } from '@/components/common/ToolLayout'
import { Button } from '@/components/ui/button'
import { CopyButton } from '@/components/common/CopyButton'

type SpeechRecognitionCtor = new () => { continuous: boolean; interimResults: boolean; lang: string; start(): void; stop(): void; onresult: ((e: SpeechRecognitionEvent) => void) | null; onend: (() => void) | null; onerror: (() => void) | null }

const SpeechRecognitionAPI: SpeechRecognitionCtor | undefined =
  (window as unknown as Record<string, unknown>).SpeechRecognition as SpeechRecognitionCtor
  ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition as SpeechRecognitionCtor

export default function SpeechToText() {
  const [transcript, setTranscript] = useState('')
  const [interim, setInterim] = useState('')
  const [listening, setListening] = useState(false)
  const recRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null)
  const supported = !!SpeechRecognitionAPI

  function start() {
    if (!SpeechRecognitionAPI) return
    const rec = new SpeechRecognitionAPI()
    rec.continuous = true
    rec.interimResults = true
    rec.lang = 'en-US'
    rec.onresult = (e: SpeechRecognitionEvent) => {
      let final = ''
      let inter = ''
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final += e.results[i][0].transcript
        else inter += e.results[i][0].transcript
      }
      if (final) setTranscript(t => t + final + ' ')
      setInterim(inter)
    }
    rec.onend = () => { setListening(false); setInterim('') }
    rec.onerror = () => { setListening(false); setInterim('') }
    recRef.current = rec
    rec.start()
    setListening(true)
  }

  function stop() {
    recRef.current?.stop()
    setListening(false)
    setInterim('')
  }

  if (!supported) {
    return (
      <ToolLayout toolId="speech-to-text" name="Speech to Text" description="Convert spoken words to text using your browser's speech recognition." category="text">
        <p className="text-sm text-destructive">Your browser does not support the Web Speech API. Try Chrome or Edge.</p>
      </ToolLayout>
    )
  }

  return (
    <ToolLayout toolId="speech-to-text" name="Speech to Text" description="Convert spoken words to text using your browser's built-in speech recognition. No uploads." category="text">
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          {listening ? (
            <Button variant="destructive" onClick={stop} className="gap-2">
              <MicOff className="h-4 w-4" /> Stop listening
            </Button>
          ) : (
            <Button onClick={start} className="gap-2">
              <Mic className="h-4 w-4" /> Start listening
            </Button>
          )}
          {listening && (
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-sm text-muted-foreground">Listening…</span>
            </div>
          )}
        </div>

        <div className="rounded-xl border bg-muted/30 min-h-[200px] p-4 text-sm leading-relaxed">
          {transcript || interim ? (
            <>
              <span>{transcript}</span>
              {interim && <span className="text-muted-foreground italic">{interim}</span>}
            </>
          ) : (
            <span className="text-muted-foreground">Your transcript will appear here…</span>
          )}
        </div>

        {(transcript || interim) && (
          <div className="flex gap-2">
            <CopyButton text={transcript + interim} />
            <Button variant="outline" size="sm" onClick={() => { setTranscript(''); setInterim('') }} className="gap-1.5">
              <Trash2 className="h-3.5 w-3.5" /> Clear
            </Button>
          </div>
        )}
      </div>
    </ToolLayout>
  )
}
