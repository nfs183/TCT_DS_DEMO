// Figma: "03 · Vehicle detail" (7:789). Static data copied from the frame.
import { useState } from 'react'
import kpiFuel from '../assets/icons/kpi-fuel.svg'
import locationAccent from '../assets/icons/location-accent.svg'
import location from '../assets/icons/location.svg'
import maintenanceAccent from '../assets/icons/maintenance-accent.svg'
import maintenancePrimary from '../assets/icons/maintenance-primary.svg'
import vehicle40 from '../assets/icons/vehicle-40.svg'
import vehicle from '../assets/icons/vehicle.svg'
import { useBooking } from '../booking'
import { Button } from '../components/Button'
import { DataPair } from '../components/DataPair'
import { KpiCard } from '../components/KpiCard'
import { ListItem, type ListItemProps } from '../components/ListItem'
import { Avatar } from '../components/Sidebar'
import { StatusBadge } from '../components/StatusBadge'
import { ScheduleMaintenance } from './ScheduleMaintenance'

const information = [
  ['Make', 'Renault'],
  ['Model', 'Master L2H2 dCi 150'],
  ['Year', '2022'],
  ['Fuel', 'Diesel'],
  ['License plate', 'GE-482-KT'],
  ['VIN', 'VF1MA000067812345'],
  ['Purchase date', 'Mar 14, 2022'],
  ['Contract', 'Lease, ends Mar 13, 2027'],
]

const history: ListItemProps[] = [
  { title: 'Oil and filter change', subtitle: 'Garage du Léman · Sep 12, 2026', amount: 'CHF 420' },
  { title: 'Brake pad replacement', subtitle: 'Auto Service Gerland · May 3, 2026', amount: 'CHF 680' },
  { title: '60,000 km service', subtitle: 'Garage du Léman · Jan 15, 2026', amount: 'CHF 1,240' },
  { title: 'Winter tire fitting', subtitle: 'Pneus Express · Oct 20, 2025', amount: 'CHF 960' },
]

const muted = 'type-caption-regular text-[color:var(--color-fg-secondary)]'
const panel = 'card flex flex-col gap-[var(--space-400)] p-[var(--space-600)]'
const placeholder = 'flex h-40 items-center justify-center rounded-[var(--radius-200)] bg-[var(--color-bg-muted)]'

// Shared by both detail frames. The dialog exists only while it is open.
function Header({ showBooking = false }: { showBooking?: boolean }) {
  const [scheduling, setScheduling] = useState(false)
  const booking = useBooking()
  return (
    <>
      <header className="flex flex-col gap-[var(--space-200)]">
        <nav aria-label="Breadcrumb">
          <ol className={`flex gap-[var(--space-200)] ${muted}`}>
            <li>
              <a href="#/vehicles" className="type-label-small text-[color:var(--color-fg-accent)]">
                Vehicles
              </a>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page">GE-482-KT</li>
          </ol>
        </nav>
        <div className="flex items-center gap-[var(--space-300)]">
          <h1 className="type-heading-h1">Renault Master L2H2</h1>
          <StatusBadge status="active" />
          <span className="flex-1" />
          <Button variant="secondary">Edit</Button>
          <Button icon={maintenancePrimary} onClick={() => setScheduling(true)}>
            Schedule maintenance
          </Button>
        </div>
        <p className="type-body-regular text-[color:var(--color-fg-secondary)]">
          GE-482-KT · 12 m³ utility van · Lyon Gerland site
        </p>
        {showBooking && booking && (
          <p className="type-label-small w-fit rounded-[var(--radius-full)] bg-[var(--color-bg-success-subtle)] px-[var(--space-300)] py-[var(--space-100)] text-[color:var(--color-fg-success)]">
            Service booked: {booking.date} at {booking.time} · {booking.garage}
          </p>
        )}
      </header>
      {scheduling && <ScheduleMaintenance onClose={() => setScheduling(false)} />}
    </>
  )
}

// The booked appointment replaces the planned date.
function NextService() {
  const booking = useBooking()
  return (
    <article className="card flex min-w-0 flex-1 flex-col gap-[var(--space-200)] bg-[var(--color-bg-accent-subtle)] p-[var(--space-500)]">
      <div className="flex items-center gap-[var(--space-200)]">
        <h2 className="type-body-semibold flex-1">Next service</h2>
        <img src={maintenanceAccent} alt="" width={20} height={20} />
      </div>
      <p className="type-display-medium whitespace-nowrap">{booking ? `${booking.date.split(', ')[1]}, 2026` : 'Jan 12, 2027'}</p>
      <p className="type-label-small text-[color:var(--color-fg-secondary)]">{booking ? `${booking.time} · ${booking.garage}` : 'Lyon Gerland'}</p>
    </article>
  )
}

const informationPanel = (
  <section className={panel}>
    <h2 className="type-heading-h3">Information</h2>
    <dl className="grid grid-cols-2 gap-x-[var(--space-600)] gap-y-[var(--space-400)]">
      {information.map(([label, value]) => (
        <DataPair key={label} label={label} value={value} />
      ))}
    </dl>
  </section>
)

const historyPanel = (
  <section className={panel}>
    <div className="flex items-center border-b-[length:var(--border-width-100)] border-[var(--color-border-default)] pb-[var(--space-300)]">
      <h2 className="type-heading-h3 flex-1">Maintenance history</h2>
      <Button variant="ghost">View all</Button>
    </div>
    <ul className="flex flex-col gap-[var(--space-400)]">
      {history.map((item) => (
        <ListItem key={item.title} {...item} />
      ))}
    </ul>
  </section>
)

const driverPanel = (
  <section className={panel}>
    <h2 className="type-heading-h3">Assigned driver</h2>
    <div className="flex items-center gap-[var(--space-300)]">
      <Avatar initials="CB" />
      <div className="min-w-0 flex-1">
        <p className="type-body-semibold">Camille Bertin</p>
        <p className={muted}>C1 license since 2024</p>
      </div>
      <Button variant="secondary">Contact</Button>
    </div>
  </section>
)

const mileage = <KpiCard label="Mileage" value="84,310 km" icon={vehicle} trend="up" delta="+2,140 km" period="this month" />
const consumption = <KpiCard label="Average consumption" value="9.4 L/100 km" icon={kpiFuel} trend="down" delta="-0.3 L" />

export function VehicleDetail() {
  return (
    <>
      <Header showBooking />

      <div className="flex items-start gap-[var(--space-600)]">
        <div className="flex min-w-0 flex-1 flex-col gap-[var(--space-600)]">
          {informationPanel}
          {historyPanel}
        </div>

        <div className="flex w-[360px] shrink-0 flex-col gap-[var(--space-400)]">
          <section className="card flex flex-col gap-[var(--space-300)] p-[var(--space-500)]">
            <div className="flex items-center">
              <h2 className="type-body-regular flex-1 text-[color:var(--color-fg-secondary)]">Photo</h2>
              <img src={vehicle} alt="" width={20} height={20} />
            </div>
            <div className={placeholder}>
              {/* ponytail: Figma export with the slate-200 fill baked in (the 20px
                  file would double its stroke at 40px). Re-export for Dark. */}
              <img src={vehicle40} alt="" width={40} height={40} />
            </div>
          </section>

          {mileage}
          {consumption}
          {driverPanel}

          <section className={panel}>
            <h2 className="type-heading-h3">Last location</h2>
            <div className={placeholder}>
              <img src={location} alt="" width={20} height={20} />
            </div>
            <p className={muted}>Lyon 7th, avenue Jean Jaurès, 12 min ago</p>
          </section>
        </div>
      </div>
    </>
  )
}

// Figma: "Frame 1" (116:1797) in file m0W9iWjyr2teWb2Vzp5WYA, the redesigned detail screen.
export function VehicleDetailV2() {
  return (
    <>
      <Header />

      <div className="flex gap-[var(--space-600)]">
        {mileage}
        <NextService />
        {consumption}
      </div>

      <div className="grid grid-cols-2 items-start gap-[var(--space-600)]">
        <div className="flex min-w-0 flex-col gap-[var(--space-600)]">
          {informationPanel}
          {driverPanel}
        </div>
        <div className="flex min-w-0 flex-col gap-[var(--space-600)]">
          {historyPanel}
          <section className={panel}>
            <h2 className="type-heading-h3">Last location</h2>
            <div className="flex items-center gap-[var(--space-200)]">
              <img src={locationAccent} alt="" width={20} height={20} />
              <p className={muted}>Lyon 7th, avenue Jean Jaurès, 12 min ago</p>
            </div>
          </section>
        </div>
      </div>
    </>
  )
}
