// Figma: "Map Panel" (132:478), "Map Art" (132:465) and "Map Pin" (131:365) in file
// zI4W1cnbamd4B0DObzfoTO. A schematic drawing, not real geography, and no map library:
// drag, swipe or arrow keys move it; the buttons, pinch or + and - zoom it.
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import maintenanceAccent from '../assets/icons/maintenance-accent.svg'
import maintenancePrimary from '../assets/icons/maintenance-primary.svg'
import minus from '../assets/icons/minus.svg'
import plus from '../assets/icons/plus.svg'
import recenter from '../assets/icons/recenter.svg'
import vehicle from '../assets/icons/vehicle.svg'
import { IconButton } from './IconButton'

export type MapPlace = {
  id: string
  name: string
  /** Pin centre, in drawing coordinates. */
  x: number
  y: number
  /** SVG path from the vehicle to this place. */
  route: string
}

const art = { width: 1184, height: 560 }
const start = { x: -296, y: -140, scale: 1 }
const van = { x: 559, y: 279 }
const maxScale = 2
const zoomStep = 1.5
const panStep = 40

const streets =
  'M0 242C120 240 240 238 343 229C465 217 577 242 660 228C743 214 787 199 914 213C1020 224 1100 210 1192 218M0 318C120 325 240 320 336 323C435 323 497 303 574 310C651 317 764 332 912 302C1020 282 1100 300 1192 294M0 85C200 78 500 100 700 88C820 74 1000 98 1192 90M0 452C180 440 340 465 500 452C660 438 820 480 1192 458M450 0L434 175L415 254L433 390L420 565M562 0L559 170L551 240L569 316L554 399L566 565M695 0L682 175L660 261L676 382L662 565M820 0L798 178L766 263L793 385L778 565M150 0L165 170L140 280L160 410L145 565M980 0L962 170L990 280L968 410L982 565M1100 0L1115 190L1095 330L1112 565'
const sideStreets =
  'M0 268L116 274L236 260L343 271L416 255L496 263L546 254L649 271L761 264L906 272L1016 260L1186 270M0 355L136 348L256 360L340 351L428 356L501 336L559 350L669 354L782 344L906 353L1026 340L1186 350M501 0L488 180L479 227L497 261L505 337L492 385L501 565M626 0L615 181L609 232L616 275L606 321L611 386L618 565M736 0L722 177L713 213L725 262L707 326L721 384L714 565M858 0L846 178L835 213L844 265L830 314L848 389L836 565M66 0L81 190L58 320L76 565M216 0L234 150L211 250L230 370L214 565M1036 0L1048 160L1032 280L1056 420L1044 565M0 132L196 120L386 140L596 126L816 142L1016 124L1186 136M0 48L216 38L456 56L716 36L936 54L1186 42M0 408L196 398L396 414L616 402L836 422L1056 404L1186 414M0 512L236 522L496 504L756 524L1016 506L1186 514'
const greens =
  'M240 277L348 268L403 294L402 420L240 420ZM707 250L832 263L832 356L747 356L712 313ZM330 130L418 130L411 198L318 205ZM440 0L560 10L545 75L435 70ZM880 320L1020 340L1000 430L870 420ZM10 210L150 200L170 280L0 290ZM540 400L660 405L655 490L530 485ZM930 45L1060 35L1080 130L940 140Z'
const river = 'M0 0C10 80 20 140 36 175C58 214 71 242 58 272C45 302 23 331 35 412C44 470 70 520 60 590'

function Drawing({ route }: { route?: string }) {
  const road = { fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' } as const
  return (
    <svg width={art.width} height={art.height} viewBox={`0 0 ${art.width} ${art.height}`} aria-hidden className="max-w-none">
      <rect width={art.width} height={art.height} style={{ fill: 'var(--color-bg-subtle)' }} />
      <path d={greens} transform="translate(56 17)" style={{ fill: 'var(--color-bg-success-subtle)' }} />
      {/* No water variable exists; this is the closest pale blue. */}
      <path d={river} transform="translate(266 -13)" fill="none" strokeWidth={48} style={{ stroke: 'var(--color-fg-on-accent-muted)' }} />
      <path d={streets} transform="translate(-4 -3)" {...road} strokeWidth={11} style={{ stroke: 'var(--color-bg-muted)' }} />
      <path d={streets} transform="translate(-4 -3)" {...road} strokeWidth={8} style={{ stroke: 'var(--color-bg-default)' }} />
      <path d={sideStreets} transform="translate(0 -3)" {...road} strokeWidth={4} style={{ stroke: 'var(--color-bg-default)' }} />
      {route && <path d={route} {...road} strokeWidth={3} strokeDasharray="4 6" className="booking-route" style={{ stroke: 'var(--color-border-focus)' }} />}
    </svg>
  )
}

const pin =
  'type-label-small-strong absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-[var(--space-200)] rounded-[var(--radius-200)] border-[length:var(--border-width-100)] px-[var(--space-300)] py-[var(--space-200)] whitespace-nowrap'
const idle = 'border-[var(--color-border-default)] bg-[var(--color-bg-default)]'
const place = 'type-caption-regular pointer-events-none absolute text-[color:var(--color-fg-secondary)]'

type MapPanelProps = {
  places: MapPlace[]
  selected: string | null
  onSelect: (id: string) => void
  vehicleLabel: string
}

export function MapPanel({ places, selected, onSelect, vehicleLabel }: MapPanelProps) {
  const box = useRef<HTMLDivElement>(null)
  const drag = useRef<{ pointerX: number; pointerY: number; x: number; y: number } | null>(null)
  const [view, setView] = useState(start)

  // The drawing always covers the whole panel.
  const clamp = ({ x, y, scale }: typeof start) => {
    const width = box.current?.clientWidth ?? 592
    const height = box.current?.clientHeight ?? 280
    const next = Math.min(maxScale, Math.max(width / art.width, height / art.height, scale))
    return {
      scale: next,
      x: Math.min(0, Math.max(width - art.width * next, x)),
      y: Math.min(0, Math.max(height - art.height * next, y)),
    }
  }

  const move = (dx: number, dy: number) => setView((v) => clamp({ ...v, x: v.x + dx, y: v.y + dy }))

  // Zooms so that the point (cx, cy) of the panel stays where it is.
  const zoom = (factor: number, cx?: number, cy?: number) =>
    setView((v) => {
      const px = cx ?? (box.current?.clientWidth ?? 592) / 2
      const py = cy ?? (box.current?.clientHeight ?? 280) / 2
      const { scale } = clamp({ ...v, scale: v.scale * factor })
      const ratio = scale / v.scale
      return clamp({ scale, x: px - (px - v.x) * ratio, y: py - (py - v.y) * ratio })
    })

  // React's wheel listener is passive, so the page would scroll along.
  useEffect(() => {
    const element = box.current!
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const { left, top } = element.getBoundingClientRect()
      // A trackpad pinch arrives as a wheel event with ctrlKey.
      if (event.ctrlKey || event.metaKey) zoom(Math.exp(-event.deltaY * 0.01), event.clientX - left, event.clientY - top)
      else move(-event.deltaX, -event.deltaY)
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [])

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || (event.target as Element).closest('button')) return
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { pointerX: event.clientX, pointerY: event.clientY, x: view.x, y: view.y }
  }

  const onPointerMove = (event: PointerEvent) => {
    const from = drag.current
    if (!from) return
    const x = from.x + event.clientX - from.pointerX
    const y = from.y + event.clientY - from.pointerY
    setView((v) => clamp({ ...v, x, y }))
  }

  const endDrag = () => {
    drag.current = null
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => move(panStep, 0),
      ArrowRight: () => move(-panStep, 0),
      ArrowUp: () => move(0, panStep),
      ArrowDown: () => move(0, -panStep),
      '+': () => zoom(zoomStep),
      '=': () => zoom(zoomStep),
      '-': () => zoom(1 / zoomStep),
      '0': () => setView(clamp(start)),
    }
    const action = actions[event.key]
    if (!action) return
    event.preventDefault()
    action()
  }

  const at = (x: number, y: number) => ({ left: view.x + x * view.scale, top: view.y + y * view.scale })

  // A pin reached with the keyboard is brought into view.
  const reveal = (x: number, y: number) => {
    const width = box.current!.clientWidth
    const height = box.current!.clientHeight
    const { left, top } = at(x, y)
    if (left > 0 && left < width && top > 0 && top < height) return
    setView((v) => clamp({ ...v, x: width / 2 - x * v.scale, y: height / 2 - y * v.scale }))
  }

  return (
    <div className="relative shrink-0">
      <div
        ref={box}
        role="group"
        aria-label="Schematic map of Gerland. Arrow keys move it, plus and minus zoom it, 0 recenters it."
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        className="relative h-[280px] cursor-grab touch-none overflow-clip rounded-[var(--radius-300)] border-[length:var(--border-width-100)] border-[var(--color-border-default)] bg-[var(--color-bg-subtle)] select-none active:cursor-grabbing"
      >
        <div className="absolute top-0 left-0 origin-top-left" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}>
          <Drawing route={places.find((p) => p.id === selected)?.route} />
        </div>

        {/* Labels and pins keep their size at every zoom level. */}
        <span style={at(758, 250)} className={`${place} type-label-small-strong`}>
          GERLAND
        </span>
        <span style={at(326, 290)} className={place}>
          Rhône
        </span>
        <span style={at(van.x, van.y)} className={`${pin} ${idle} pointer-events-none`}>
          <img src={vehicle} alt="" width={20} height={20} />
          {vehicleLabel}
        </span>
        {places.map((p) => {
          const on = p.id === selected
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={on}
              onClick={() => onSelect(p.id)}
              onFocus={(event) => event.currentTarget.matches(':focus-visible') && reveal(p.x, p.y)}
              style={at(p.x, p.y)}
              className={`${pin} cursor-pointer ${on ? 'z-10 border-[var(--color-bg-accent)] bg-[var(--color-bg-accent)] text-[color:var(--color-fg-on-accent)]' : idle}`}
            >
              <img src={on ? maintenancePrimary : maintenanceAccent} alt="" width={20} height={20} draggable={false} />
              {p.name}
            </button>
          )
        })}
      </div>

      {/* Outside the draggable area, so its keys and drags stay separate. */}
      <div className="absolute top-[var(--space-300)] right-[var(--space-300)] z-20 flex flex-col gap-[var(--space-100)]">
        <IconButton variant="outline" icon={plus} label="Zoom in" onClick={() => zoom(zoomStep)} />
        <IconButton variant="outline" icon={minus} label="Zoom out" onClick={() => zoom(1 / zoomStep)} />
        <IconButton variant="outline" icon={recenter} label="Recenter the map" onClick={() => setView(clamp(start))} />
      </div>
      <span className="type-caption-regular pointer-events-none absolute right-[var(--space-300)] bottom-[var(--space-300)] z-20 rounded-[var(--radius-100)] bg-[var(--color-bg-default)] px-[var(--space-200)] py-[var(--space-100)] text-[color:var(--color-fg-secondary)]">
        Schematic map
      </span>
    </div>
  )
}
