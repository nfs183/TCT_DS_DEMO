// Figma: "Filter Chip" (3:179), State=Selected / Default
type FilterChipProps = { label: string; count?: string; selected?: boolean; onClick?: () => void }

export function FilterChip({ label, count, selected = false, onClick }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      // Inset outline: like the Figma stroke, it must not change the 36px height.
      className={`flex cursor-pointer items-center gap-[var(--space-200)] rounded-[var(--radius-full)] px-[var(--space-300)] py-[var(--space-200)] whitespace-nowrap ${
        selected
          ? 'bg-[var(--color-bg-accent)] text-[color:var(--color-fg-on-accent)]'
          : 'shadow-[inset_0_0_0_var(--border-width-100)_var(--color-border-default)]'
      }`}
    >
      <span className="type-label-medium">{label}</span>
      {count && (
        <span
          className={`type-caption-regular ${selected ? 'text-[color:var(--color-fg-on-accent-muted)]' : 'text-[color:var(--color-fg-secondary)]'}`}
        >
          {count}
        </span>
      )}
    </button>
  )
}
