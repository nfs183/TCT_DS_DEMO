// Motion pieces of the Schedule maintenance dialog. Their animations are the booking-*
// and booked-* rules in index.css, off under reduced motion.
import type { CSSProperties } from 'react'

/** The three segments fill in turn; the current one stretches. */
export function StepIndicator({ step }: { step: number }) {
  return (
    <div className="flex items-center gap-[var(--space-100)]">
      {[1, 2, 3].map((n) => (
        <span
          key={n}
          aria-hidden
          className={`h-1 overflow-hidden rounded-[var(--radius-full)] bg-[var(--color-bg-muted)] motion-safe:transition-[width] motion-safe:duration-500 ${n === step ? 'w-10' : 'w-6'}`}
        >
          <span
            className={`block size-full origin-left bg-[var(--color-bg-accent)] motion-safe:transition-transform motion-safe:duration-500 ${n <= step ? 'scale-x-100' : 'scale-x-0'}`}
          />
        </span>
      ))}
      <p className="type-label-small ml-[var(--space-200)] flex gap-[var(--space-100)] overflow-hidden text-[color:var(--color-fg-secondary)]">
        Step
        <span key={step} className="booking-count">
          {step}
        </span>
        of 3
      </p>
    </div>
  )
}

// Eight directions, for the dots that burst from the check.
const dots = Array.from({ length: 8 }, (_, i) => {
  const angle = (i * Math.PI) / 4
  return { x: 48 + 34 * Math.cos(angle), y: 48 + 34 * Math.sin(angle), dx: 14 * Math.cos(angle), dy: 14 * Math.sin(angle) }
})

/** A spinner while booking, then a check that draws itself. */
export function BookingMark({ done }: { done: boolean }) {
  const centred = { transformOrigin: 'center' }
  return (
    <svg width={96} height={96} viewBox="0 0 96 96" fill="none" aria-hidden className="overflow-visible">
      {done ? (
        <>
          <circle cx={48} cy={48} r={32} opacity={0} strokeWidth={2} className="booked-ring" style={{ ...centred, stroke: 'var(--color-fg-success)' }} />
          <circle cx={48} cy={48} r={32} className="booked-disc" style={{ ...centred, fill: 'var(--color-bg-success-subtle)' }} />
          <path
            d="M35 49L44 58L62 39"
            pathLength={1}
            strokeDasharray={1}
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="booked-check"
            style={{ stroke: 'var(--color-fg-success)' }}
          />
          {dots.map((dot, i) => (
            <circle
              key={i}
              cx={dot.x}
              cy={dot.y}
              r={2.5}
              opacity={0}
              className="booked-dot"
              style={{ '--dx': `${dot.dx}px`, '--dy': `${dot.dy}px`, fill: i % 2 ? 'var(--color-bg-accent)' : 'var(--color-fg-success)' } as CSSProperties}
            />
          ))}
        </>
      ) : (
        <>
          <circle cx={48} cy={48} r={28} strokeWidth={5} style={{ stroke: 'var(--color-bg-muted)' }} />
          <circle
            cx={48}
            cy={48}
            r={28}
            pathLength={1}
            strokeDasharray="0.25 0.75"
            strokeWidth={5}
            strokeLinecap="round"
            className="booking-spin"
            style={{ ...centred, stroke: 'var(--color-bg-accent)' }}
          />
        </>
      )}
    </svg>
  )
}

const block = (className: string) => <span className={`booking-skeleton ${className}`} />

/** Stands in for the dialog while the vehicle "loads". Same measures as the real layout. */
export function BookingSkeleton() {
  return (
    <div aria-hidden className="contents">
      <div className="flex w-[304px] shrink-0 flex-col bg-[var(--color-bg-subtle)] max-[800px]:hidden">
        {block('h-[192px] shrink-0 rounded-none')}
        <div className="flex flex-col gap-[var(--space-600)] p-[var(--space-600)]">
          <div className="flex flex-col gap-[var(--space-200)]">
            {block('h-5 w-44')}
            {block('h-4 w-36')}
          </div>
          <div className="flex flex-col gap-[var(--space-200)]">
            {block('h-3 w-16')}
            {block('h-6 w-28')}
            {block('h-1.5 w-full')}
            {block('h-3 w-24')}
          </div>
          <div className="flex items-center gap-[var(--space-300)]">
            {block('size-9 shrink-0 rounded-[var(--radius-full)]')}
            <div className="flex flex-col gap-[var(--space-100)]">
              {block('h-4 w-28')}
              {block('h-3 w-14')}
            </div>
          </div>
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-400)] px-[var(--space-800)] pt-[var(--space-1000)] pb-[var(--space-600)]">
        {block('h-4 w-40')}
        {block('mt-[var(--space-400)] h-9 w-80')}
        <div className="flex gap-[var(--space-200)] overflow-hidden">
          {['w-32', 'w-24', 'w-20', 'w-16', 'w-24', 'w-20'].map((width, i) => (
            <span key={i} className={`booking-skeleton h-9 shrink-0 rounded-[var(--radius-full)] ${width}`} />
          ))}
        </div>
        {block('h-[240px] shrink-0 rounded-[var(--radius-300)]')}
        {block('mt-auto h-9 w-44 shrink-0 self-end')}
      </div>
    </div>
  )
}
