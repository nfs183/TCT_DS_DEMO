// Figma: "Schedule maintenance dialog · v3" (138:1280) in file zI4W1cnbamd4B0DObzfoTO, a
// modal over the vehicle detail screens: three steps, then a confirmation. Sample data.
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { preload } from 'react-dom'
import calendar from '../assets/icons/calendar.svg'
import checkOnAccent from '../assets/icons/check-on-accent.svg'
import clock from '../assets/icons/clock.svg'
import close from '../assets/icons/close.svg'
import serviceIcon from '../assets/icons/work-service.svg'
import serviceIconAccent from '../assets/icons/work-service-accent.svg'
import oilIcon from '../assets/icons/work-oil.svg'
import oilIconAccent from '../assets/icons/work-oil-accent.svg'
import brakesIcon from '../assets/icons/work-brakes.svg'
import brakesIconAccent from '../assets/icons/work-brakes-accent.svg'
import tiresIcon from '../assets/icons/work-tires.svg'
import tiresIconAccent from '../assets/icons/work-tires-accent.svg'
import inspectionIcon from '../assets/icons/work-inspection.svg'
import inspectionIconAccent from '../assets/icons/work-inspection-accent.svg'
import repairIcon from '../assets/icons/work-repair.svg'
import repairIconAccent from '../assets/icons/work-repair-accent.svg'
import driver from '../assets/photos/driver.jpg'
import { saveBooking } from '../booking'
import { BookingMark, BookingSkeleton, StepIndicator } from '../components/BookingMotion'
import { Button } from '../components/Button'
import { IconButton } from '../components/IconButton'
import { MapPanel, type MapPlace } from '../components/MapPanel'
import { NoteComposer, VoiceDuration, VoicePlayer, type VoiceNote } from '../components/NoteComposer'
import { Picker } from '../components/Picker'
import { VanPhoto, vanImages } from '../components/VanPhoto'
import { WorkTile } from '../components/WorkTile'

// "due" is sample data, matching the service date in the vehicle panel.
const works: { label: string; icon: string; selectedIcon: string; due?: string }[] = [
  { label: 'Periodic service', icon: serviceIcon, selectedIcon: serviceIconAccent, due: 'Due in 35 days' },
  { label: 'Oil change', icon: oilIcon, selectedIcon: oilIconAccent },
  { label: 'Brakes', icon: brakesIcon, selectedIcon: brakesIconAccent },
  { label: 'Tires', icon: tiresIcon, selectedIcon: tiresIconAccent, due: 'Winter tires due' },
  { label: 'Inspection', icon: inspectionIcon, selectedIcon: inspectionIconAccent },
  { label: 'Repair', icon: repairIcon, selectedIcon: repairIconAccent },
]
const dates = ['Mon, Dec 14', 'Tue, Dec 15', 'Wed, Dec 16', 'Thu, Dec 17', 'Fri, Dec 18']
const times = ['8:00 AM', '8:30 AM', '9:00 AM', '9:30 AM', '10:00 AM']

// Distances, durations and estimates are invented sample values.
const garages: (MapPlace & { distance: string; duration: string; estimate: string })[] = [
  { id: 'leman', name: 'Garage du Léman', distance: '1.4 km', duration: 'About 4 hours', estimate: 'CHF 460', x: 444, y: 193, route: 'M559 279L551 234L480 228L444 229L444 193' },
  { id: 'gerland', name: 'Auto Service Gerland', distance: '0.8 km', duration: 'About 3 hours', estimate: 'CHF 420', x: 715, y: 349, route: 'M559 279L567 311L640 317L715 322L715 349' },
  { id: 'pneus', name: 'Pneus Express', distance: '2.1 km', duration: 'About 2 hours', estimate: 'CHF 390', x: 728, y: 203, route: 'M559 279L551 234L660 228L728 222L728 203' },
]

// Nothing is really fetched or sent: these waits let the loading states be seen.
const loadingTime = 900
const bookingTime = 1600

const headings = { 1: 'What does the van need?', 2: 'Where should the van go?', 3: 'Ready to book?' }
const nextLabels = { 1: 'Next: garage and time', 2: 'Next: check and book', 3: 'Book appointment' }

const secondary = 'text-[color:var(--color-fg-secondary)]'
const caption = `type-caption-regular ${secondary}`
const divider = <hr className="shrink-0 border-t-[length:var(--border-width-100)] border-[var(--color-border-default)]" />

function VehiclePanel() {
  const [contacted, setContacted] = useState(false)
  return (
    <aside aria-label="Vehicle" className="flex w-[304px] shrink-0 flex-col overflow-y-auto bg-[var(--color-bg-subtle)] max-[800px]:hidden">
      <VanPhoto className="h-[192px] w-full shrink-0" />
      <div className="flex flex-1 flex-col gap-[var(--space-600)] p-[var(--space-600)]">
        <div className="flex flex-col gap-[var(--space-50)]">
          <p className="type-heading-h3">Renault Master L2H2</p>
          <p className={`type-body-regular ${secondary}`}>GE-482-KT · Lyon Gerland</p>
        </div>

        <div className="flex flex-col gap-[var(--space-100)]">
          <p className={`type-label-small ${secondary}`}>Service due</p>
          <p className="type-heading-h2">In 35 days</p>
          <p className={caption}>Jan 12, 2027 or at 90,000 km</p>
          <div
            role="meter"
            aria-label="Mileage towards the next service"
            aria-valuemin={0}
            aria-valuemax={90000}
            aria-valuenow={84310}
            className="h-1.5 overflow-hidden rounded-[var(--radius-full)] bg-[var(--color-bg-muted)]"
          >
            <div className="h-full w-[93.7%] rounded-[var(--radius-full)] bg-[var(--color-bg-accent)]" />
          </div>
          <p className={caption}>84,310 km driven</p>
        </div>

        {divider}

        <div className="flex flex-col gap-[var(--space-200)]">
          <div className="flex items-center gap-[var(--space-300)]">
            <img src={driver} alt="" width={36} height={36} className="size-9 shrink-0 rounded-[var(--radius-full)] object-cover" />
            <div className="min-w-0 flex-1">
              <p className="type-body-medium">Camille Bertin</p>
              <p className={caption}>Driver</p>
            </div>
            <Button variant="ghost" onClick={() => setContacted(true)}>
              Contact
            </Button>
          </div>
          <p role="status" className={caption}>
            {contacted ? 'Contacting the driver is not part of this prototype.' : ''}
          </p>
        </div>

        <p className={`${caption} mt-auto`}>Last service: oil and filter, Sep 12, 2026</p>
      </div>
    </aside>
  )
}

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[104px_1fr] gap-[var(--space-400)]">
      <dt className={`type-body-regular ${secondary}`}>{label}</dt>
      <dd className="type-body-medium flex min-w-0 flex-col items-start gap-[var(--space-200)] break-words">{children}</dd>
    </div>
  )
}

function Checkbox({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-[var(--space-200)]">
      <span className="relative flex size-5 shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer size-5 cursor-pointer appearance-none rounded-[var(--radius-100)] border-[length:var(--border-width-100)] border-[var(--color-border-default)] checked:border-[var(--color-bg-accent)] checked:bg-[var(--color-bg-accent)]"
        />
        <img src={checkOnAccent} alt="" className="pointer-events-none absolute inset-0 hidden peer-checked:block" />
      </span>
      <span className="type-body-regular">{label}</span>
    </label>
  )
}

// Mount it to open it; it starts empty every time.
export function ScheduleMaintenance({ onClose }: { onClose: () => void }) {
  // Fetched while the skeleton shows, so the van has its pictures before it drives in.
  vanImages.forEach((url) => preload(url, { as: 'image' }))
  const titleId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const pressedOutside = useRef(false)

  const [step, setStep] = useState<1 | 2 | 3 | 'booking' | 'booked'>(1)
  const [loading, setLoading] = useState(true)
  // Which way the new step slides in; none for the first one.
  const [slide, setSlide] = useState('')
  const [work, setWork] = useState(['Periodic service'])
  const [note, setNote] = useState('')
  const [voice, setVoice] = useState<VoiceNote | null>(null)
  const [garageId, setGarageId] = useState<string | null>(null)
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [informDriver, setInformDriver] = useState(true)
  const [replacementVan, setReplacementVan] = useState(false)
  const [tried, setTried] = useState(false)

  const garage = garages.find((g) => g.id === garageId)
  const error =
    step === 1 && work.length === 0
      ? 'Choose a type of work to continue.'
      : step === 2 && !(garage && date && time)
        ? 'Choose a garage, date and time to continue.'
        : ''

  useEffect(() => dialog.current!.showModal(), [])
  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), loadingTime)
    return () => clearTimeout(timer)
  }, [])
  // Closing before the booking is through cancels it.
  useEffect(() => {
    if (step !== 'booking') return
    const timer = setTimeout(() => {
      // The close event can arrive a frame late, so ask the dialog itself.
      if (!dialog.current?.open) return
      saveBooking({ date, time, garage: garage!.name })
      setStep('booked')
    }, bookingTime)
    return () => clearTimeout(timer)
  }, [step])
  // Moves focus to the new question, so it is read out.
  useEffect(() => heading.current?.focus({ preventScroll: true }), [step, loading])

  const go = (next: 1 | 2 | 3) => {
    setTried(false)
    setSlide(next > Number(step) ? 'booking-forward' : 'booking-back')
    setStep(next)
  }

  const forward = () => {
    if (error) return setTried(true)
    if (step === 1) go(2)
    else if (step === 2) go(3)
    else setStep('booking')
  }

  const compact = step === 'booking' || step === 'booked'

  const dismiss = () => dialog.current!.close()

  // A click on the backdrop reaches the dialog itself, outside its box.
  const isOutside = ({ target, clientX, clientY }: MouseEvent) => {
    const box = dialog.current!.getBoundingClientRect()
    return target === dialog.current && (clientX < box.left || clientX > box.right || clientY < box.top || clientY > box.bottom)
  }

  // Kept in the order of the tiles, however they were picked.
  const toggleWork = (item: string) =>
    setWork((picked) => works.map((w) => w.label).filter((w) => (w === item ? !picked.includes(w) : picked.includes(w))))

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
      onClose={onClose}
      onPointerDown={(event) => (pressedOutside.current = isOutside(event.nativeEvent))}
      // Pressed and released outside: a map drag or text selection that ends there does not close.
      onClick={(event) => pressedOutside.current && isOutside(event.nativeEvent) && dismiss()}
      // The shadow has no Figma variable, and the backdrop is not designed.
      className={`booking-dialog m-auto max-w-[calc(100vw-var(--space-800))] overflow-hidden rounded-[var(--radius-400)] border-[length:var(--border-width-100)] border-[var(--color-border-default)] bg-[var(--color-bg-default)] text-[color:var(--color-fg-primary)] shadow-[0_10px_32px_0_rgba(19,27,46,0.13)] backdrop:bg-[rgba(19,27,46,0.4)] backdrop:backdrop-blur-[4px] ${
        compact ? 'booking-compact w-[480px]' : 'h-[656px] max-h-[calc(100dvh-var(--space-800))] w-[960px]'
      }`}
    >
      {step === 'booking' || step === 'booked' ? (
        <div className="flex flex-col items-center gap-[var(--space-600)] px-[var(--space-400)] pt-[var(--space-400)] pb-[var(--space-800)] text-center">
          <div className="flex w-full justify-end">
            <IconButton icon={close} label="Close" onClick={dismiss} />
          </div>
          <div className="flex flex-col items-center gap-[var(--space-300)]">
            <BookingMark done={step === 'booked'} />
            <h2 id={titleId} ref={heading} tabIndex={-1} className={`type-heading-h2 outline-none ${step === 'booked' ? 'booked-rise' : ''}`}>
              {step === 'booked' ? 'Appointment booked' : 'Booking your appointment…'}
            </h2>
            <p className={`type-body-regular ${secondary} ${step === 'booked' ? 'booked-rise [--i:1]' : ''}`}>
              {date} at {time} · {garage?.name}
            </p>
          </div>
          {/* Holds its place while booking, so the dialog does not jump. */}
          <span className={step === 'booked' ? 'booked-rise [--i:2]' : 'invisible'}>
            <Button onClick={dismiss}>Done</Button>
          </span>
        </div>
      ) : loading ? (
        <div className="relative flex h-full" aria-busy="true">
          <p id={titleId} role="status" className="sr-only">
            Schedule maintenance: loading vehicle details
          </p>
          <BookingSkeleton />
          <div className="absolute top-[var(--space-600)] right-[var(--space-600)]">
            <IconButton icon={close} label="Close" onClick={dismiss} />
          </div>
        </div>
      ) : (
        <div className="booking-fade flex h-full">
          <VehiclePanel />

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="flex items-center gap-[var(--space-400)] pt-[var(--space-600)] pr-[var(--space-600)] pl-[var(--space-800)]">
              <p id={titleId} className={`type-label-medium flex-1 ${secondary}`}>
                Schedule maintenance
              </p>
              <StepIndicator step={step} />
              <IconButton icon={close} label="Close" onClick={dismiss} />
            </header>

            <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-[var(--space-800)] pt-[var(--space-400)]">
              {/* The key restarts the slide on every step. */}
              <div key={step} className={`flex flex-col gap-[var(--space-400)] ${slide}`}>
                <h2 ref={heading} tabIndex={-1} className="type-heading-h1 outline-none">
                  {headings[step]}
                </h2>

                {step === 1 && (
                  <>
                    <div role="group" aria-label="Type of work" className="grid shrink-0 grid-cols-3 gap-[var(--space-200)] max-[600px]:grid-cols-2">
                      {works.map((item) => (
                        <WorkTile key={item.label} {...item} selected={work.includes(item.label)} onClick={() => toggleWork(item.label)} />
                      ))}
                    </div>
                    <NoteComposer text={note} onTextChange={setNote} voice={voice} onVoiceChange={setVoice} />
                  </>
                )}

                {step === 2 && (
                  <>
                    <MapPanel places={garages} selected={garageId} onSelect={setGarageId} vehicleLabel="GE-482-KT" />
                    <div aria-live="polite" className="flex flex-col gap-[var(--space-50)]">
                      <p className="type-heading-h3">{garage ? garage.name : 'Pick a garage on the map'}</p>
                      <p className={`type-body-regular ${secondary}`}>
                        {garage ? `${garage.distance} away · ${garage.duration} · About ${garage.estimate}` : 'Then choose a date and time.'}
                      </p>
                    </div>
                    <div className="flex gap-[var(--space-400)]">
                      <Picker label="Service date" icon={calendar} placeholder="Choose a date" options={dates} value={date} onChange={(e) => setDate(e.target.value)} disabled={!garage} />
                      <Picker label="Service time" icon={clock} placeholder="Choose a time" options={times} value={time} onChange={(e) => setTime(e.target.value)} disabled={!garage} />
                    </div>
                  </>
                )}

                {step === 3 && garage && (
                  <>
                    <div className="flex flex-col gap-[var(--space-50)]">
                      <p className="type-heading-h2">
                        {date} at {time}
                      </p>
                      <p className={`type-body-regular ${secondary}`}>
                        {garage.name} · {garage.duration}
                      </p>
                    </div>
                    {divider}
                    <dl className="flex flex-col gap-[var(--space-400)]">
                      <SummaryRow label="Work">{work.join(', ')}</SummaryRow>
                      <SummaryRow label="Estimate">{garage.estimate}</SummaryRow>
                      <SummaryRow label="Note">
                        {note.trim() ? <span className="whitespace-pre-wrap">{note.trim()}</span> : !voice && 'None'}
                        {voice && (
                          <VoicePlayer voice={voice}>
                            <VoiceDuration voice={voice} prefix="Voice note · " />
                          </VoicePlayer>
                        )}
                      </SummaryRow>
                    </dl>
                    {divider}
                    <div className="flex flex-col items-start gap-[var(--space-300)] pb-[var(--space-200)]">
                      <Checkbox label="Send the appointment to Camille Bertin" checked={informDriver} onChange={setInformDriver} />
                      <Checkbox label="I need a replacement van" checked={replacementVan} onChange={setReplacementVan} />
                    </div>
                  </>
                )}

                {tried && error && (
                  <p role="alert" className="type-caption-regular text-[color:var(--color-fg-danger)]">
                    {error}
                  </p>
                )}
              </div>
            </div>

            <footer className="flex justify-end gap-[var(--space-400)] px-[var(--space-800)] pt-[var(--space-400)] pb-[var(--space-600)]">
              {step > 1 && (
                <Button variant="secondary" onClick={() => go(step === 3 ? 2 : 1)}>
                  Back
                </Button>
              )}
              <Button onClick={forward}>{nextLabels[step]}</Button>
            </footer>
          </div>
        </div>
      )}
    </dialog>
  )
}
