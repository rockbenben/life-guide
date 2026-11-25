import { useId } from "preact/hooks";

export function RadioOptions<T extends string>({
  label, className, optionClass, options, selected, onSelect,
}: {
  label: string;
  className: string;
  optionClass: string;
  options: readonly { value: T; label: string }[];
  selected: T | undefined;
  onSelect: (value: T) => void;
}) {
  const name = useId();

  return (
    <div class={className} role="radiogroup" aria-label={label}>
      {options.map((option) => {
        const id = `${name}-${option.value}`;
        return (
          <span class="lg-radio" key={option.value}>
            <input
              id={id}
              name={name}
              type="radio"
              value={option.value}
              checked={selected === option.value}
              onChange={() => onSelect(option.value)}
            />
            <label class={optionClass} htmlFor={id}>{option.label}</label>
          </span>
        );
      })}
    </div>
  );
}
