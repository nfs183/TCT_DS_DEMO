// Figma: "Icon Button" (131:322) in file zI4W1cnbamd4B0DObzfoTO, Subtle / Outline
import type { ButtonHTMLAttributes } from 'react'

const variants = {
  subtle: 'bg-[var(--color-bg-subtle)]',
  outline: 'bg-[var(--color-bg-default)] shadow-[inset_0_0_0_var(--border-width-100)_var(--color-border-default)]',
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** 20px icon asset. */
  icon: string
  /** Accessible name; the button has no visible text. */
  label: string
  variant?: keyof typeof variants
}

export function IconButton({ icon, label, variant = 'subtle', ...props }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-200)] ${variants[variant]}`}
      {...props}
    >
      <img src={icon} alt="" />
    </button>
  )
}
