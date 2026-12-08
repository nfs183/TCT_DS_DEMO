// Figma: "Note Composer" (137:970) in file zI4W1cnbamd4B0DObzfoTO,
// State=Empty / Recording / Recorded / Blocked. The voice note stays in the browser.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import micAccent from '../assets/icons/mic-accent.svg'
import play from '../assets/icons/play.svg'
import stop from '../assets/icons/stop.svg'
import trash from '../assets/icons/trash.svg'
import { Button } from './Button'
import { IconButton } from './IconButton'

export type VoiceNote = { url: string; seconds: number }

const caption = 'type-caption-regular text-[color:var(--color-fg-secondary)]'
const bars = [6, 10, 16, 22, 14, 8, 12, 20, 24, 18, 10, 6, 14, 22, 16, 8, 12, 18, 10, 6, 14, 20, 12, 8, 16, 22, 14, 8, 10, 6]

const duration = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

// ponytail: decorative bars, not the recorded signal.
function Waveform({ live = false }: { live?: boolean }) {
  return (
    <span aria-hidden className={`flex h-6 items-center gap-[var(--space-50)] overflow-hidden ${live ? 'motion-safe:animate-pulse' : ''}`}>
      {bars.map((height, index) => (
        <span key={index} style={{ height }} className="w-1 shrink-0 rounded-[var(--radius-full)] bg-[var(--color-bg-accent)]" />
      ))}
    </span>
  )
}

/** Play / stop button for a recorded note, with whatever should follow it. */
export function VoicePlayer({ voice, children }: { voice: VoiceNote; children: ReactNode }) {
  const audio = useRef<HTMLAudioElement | null>(null)
  const [playing, setPlaying] = useState(false)

  useEffect(() => () => audio.current?.pause(), [])

  const toggle = () => {
    if (playing) {
      audio.current?.pause()
      setPlaying(false)
      return
    }
    audio.current = new Audio(voice.url)
    audio.current.onended = () => setPlaying(false)
    audio.current.play().then(
      () => setPlaying(true),
      () => setPlaying(false),
    )
  }

  return (
    <span className="flex min-w-0 items-center gap-[var(--space-200)]">
      <IconButton variant="outline" icon={playing ? stop : play} label={playing ? 'Stop playing' : 'Play voice note'} onClick={toggle} />
      {children}
    </span>
  )
}

export function VoiceDuration({ voice, prefix = '' }: { voice: VoiceNote; prefix?: string }) {
  return (
    <span className={caption}>
      {prefix}
      {duration(voice.seconds)}
    </span>
  )
}

type NoteComposerProps = {
  text: string
  onTextChange: (text: string) => void
  voice: VoiceNote | null
  onVoiceChange: (voice: VoiceNote | null) => void
}

export function NoteComposer({ text, onTextChange, voice, onVoiceChange }: NoteComposerProps) {
  const [recording, setRecording] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [blocked, setBlocked] = useState(false)
  const recorder = useRef<MediaRecorder | null>(null)
  const starting = useRef(false)
  const mounted = useRef(true)

  // Leaving the step or closing the dialog ends the recording and frees the microphone.
  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
      if (recorder.current?.state === 'recording') recorder.current.stop()
    }
  }, [])

  useEffect(() => {
    if (!recording) return
    const startedAt = Date.now()
    setElapsed(0)
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - startedAt) / 1000)), 250)
    return () => clearInterval(timer)
  }, [recording])

  const start = async () => {
    if (starting.current) return
    starting.current = true
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const release = () => stream.getTracks().forEach((track) => track.stop())
      if (!mounted.current) return release()
      const next = new MediaRecorder(stream)
      const chunks: Blob[] = []
      const startedAt = Date.now()
      next.ondataavailable = (event) => chunks.push(event.data)
      next.onstop = () => {
        release()
        onVoiceChange({
          url: URL.createObjectURL(new Blob(chunks, { type: next.mimeType })),
          seconds: Math.max(1, Math.round((Date.now() - startedAt) / 1000)),
        })
      }
      next.start()
      recorder.current = next
      setRecording(true)
    } catch {
      // No permission, no microphone, or a browser that cannot record.
      setBlocked(true)
    } finally {
      starting.current = false
    }
  }

  const finish = () => {
    recorder.current?.stop()
    setRecording(false)
  }

  const remove = () => {
    if (voice) URL.revokeObjectURL(voice.url)
    onVoiceChange(null)
  }

  return (
    <div
      className={`flex h-[240px] shrink-0 flex-col gap-[var(--space-200)] rounded-[var(--radius-300)] border-[length:var(--border-width-100)] bg-[var(--color-bg-default)] pt-[var(--space-400)] pr-[var(--space-200)] pb-[var(--space-200)] pl-[var(--space-400)] focus-within:border-[var(--color-border-focus)] ${
        recording ? 'border-[var(--color-border-focus)]' : 'border-[var(--color-border-default)]'
      }`}
    >
      <textarea
        aria-label="Note for the garage (optional)"
        placeholder="Add a note for the garage (optional)"
        value={text}
        onChange={(event) => onTextChange(event.target.value)}
        className="type-body-regular min-h-0 flex-1 resize-none bg-transparent outline-none placeholder:text-[color:var(--color-fg-secondary)]"
      />

      <div className="flex min-h-9 items-center gap-[var(--space-200)]">
        {recording ? (
          <>
            <span aria-hidden className="size-2 shrink-0 rounded-[var(--radius-full)] bg-[var(--color-fg-danger)]" />
            <span role="timer" className="type-label-small-strong whitespace-nowrap text-[color:var(--color-fg-danger)]">
              Recording {duration(elapsed)}
            </span>
            <Waveform live />
            <span className="flex-1" />
            <IconButton variant="outline" icon={stop} label="Stop recording" onClick={finish} autoFocus />
          </>
        ) : voice ? (
          <>
            <VoicePlayer voice={voice}>
              <Waveform />
              <VoiceDuration voice={voice} />
            </VoicePlayer>
            <span className="flex-1" />
            <IconButton icon={trash} label="Delete voice note" onClick={remove} />
          </>
        ) : (
          <>
            <p role="status" className={`${caption} flex-1`}>
              {blocked ? 'Microphone is blocked. Type your note instead.' : ''}
            </p>
            <span className={blocked ? 'opacity-40' : ''}>
              <Button variant="ghost" icon={micAccent} onClick={start} disabled={blocked}>
                Voice note
              </Button>
            </span>
          </>
        )}
      </div>
    </div>
  )
}
