// Figma: "Work Type Tile" (149:1238) in file zI4W1cnbamd4B0DObzfoTO, State=Default / Selected
type WorkTileProps = {
  label: string
  icon: string
  /** The same icon in the selected colour. */
  selectedIcon: string
  /** Why it needs attention soon. Leave out when it does not. */
  due?: string
  selected: boolean
  onClick: () => void
}

export function WorkTile({ label, icon, selectedIcon, due, selected, onClick }: WorkTileProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-tile
      onClick={onClick}
      // Inset outline, as in Figma: selecting must not move anything.
      className={`flex h-16 min-w-0 cursor-pointer items-center gap-[var(--space-300)] rounded-[var(--radius-300)] px-[var(--space-300)] text-left ${
        selected
          ? 'bg-[var(--color-bg-accent-subtle)] text-[color:var(--color-fg-accent)] shadow-[inset_0_0_0_var(--border-width-200)_var(--color-border-selected)]'
          : 'shadow-[inset_0_0_0_var(--border-width-100)_var(--color-border-default)]'
      }`}
    >
      <img src={selected ? selectedIcon : icon} alt="" width={20} height={20} />
      <span className="flex min-w-0 flex-col gap-[var(--space-50)]">
        <span className="type-label-medium">{label}</span>
        {due && (
          <span className="type-caption-regular flex items-center gap-[var(--space-150)] text-[color:var(--color-fg-secondary)]">
            <span aria-hidden className="size-2 shrink-0 rounded-[var(--radius-full)] bg-[var(--color-fg-warning)]" />
            {due}
          </span>
        )}
      </span>
    </button>
  )
}
