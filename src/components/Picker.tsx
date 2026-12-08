// Figma: "Date list picker" (119:1123), "Hours and time picker" (119:1161), "Picker option" (119:1081).
// A native <select>; its open list is styled by the .picker rules in index.css.
import { useId, type SelectHTMLAttributes } from 'react'

type PickerProps = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string
  /** Trailing icon asset. */
  icon: string
  /** Shown while nothing is chosen. */
  placeholder: string
  options: string[]
}

export function Picker({ label, icon, placeholder, options, ...props }: PickerProps) {
  const id = useId()
  return (
    <div className={`flex min-w-0 flex-1 flex-col gap-[var(--space-100)] ${props.disabled ? 'opacity-40' : ''}`}>
      <label htmlFor={id} className="type-label-small">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          // Uncontrolled unless a value is passed.
          defaultValue={props.value === undefined ? '' : undefined}
          className="picker type-body-regular disabled:cursor-not-allowed"
          {...props}
        >
          <option value="" disabled hidden>
            {placeholder}
          </option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        {/* The exports are 14.5px glyphs that sit in a 20px Figma slot. */}
        <span className="pointer-events-none absolute top-1/2 right-[var(--space-300)] flex size-5 -translate-y-1/2 items-center justify-center">
          <img src={icon} alt="" />
        </span>
      </div>
    </div>
  )
}
