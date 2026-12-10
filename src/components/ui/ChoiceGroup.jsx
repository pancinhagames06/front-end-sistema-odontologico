import { CircleAlert } from 'lucide-react';
import { cx } from '../../utils/cx.js';

function GroupError({ id, error }) {
  if (!error) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-sm font-medium text-danger">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>{error}</span>
    </p>
  );
}

const chip = (checked) => cx(
  'inline-flex min-h-11 cursor-pointer items-center gap-2.5 rounded-control border px-3.5 py-2 text-sm text-ink transition-colors',
  checked ? 'border-primary bg-soft font-medium' : 'border-field bg-surface hover:bg-soft/70',
);

// Pergunta de escolha ÚNICA (radios nativos). O primeiro radio recebe o "id" (foco ao validar).
export function RadioGroup({ id, name, legend, options, value, onChange, error }) {
  const errorId = error ? `${id}-error` : undefined;
  return (
    <fieldset aria-describedby={errorId} className="min-w-0">
      <legend className="text-sm font-medium text-ink">{legend}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((option, index) => (
          <label key={option.value} className={chip(value === option.value)}>
            <input
              type="radio"
              id={index === 0 ? id : undefined}
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              aria-invalid={error ? true : undefined}
              className="size-4 accent-primary"
            />
            {option.label}
          </label>
        ))}
      </div>
      <GroupError id={errorId} error={error} />
    </fieldset>
  );
}

// Escolha MÚLTIPLA (checkboxes nativos).
export function CheckboxGroup({ id, legend, hint, options, value, onChange }) {
  const toggle = (v) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-medium text-ink">{legend}</legend>
      {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {options.map((option, index) => (
          <label key={option.value} className={chip(value.includes(option.value))}>
            <input
              type="checkbox"
              id={index === 0 ? id : undefined}
              checked={value.includes(option.value)}
              onChange={() => toggle(option.value)}
              className="size-4 shrink-0 accent-primary"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
