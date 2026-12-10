import { forwardRef } from 'react';
import { cx } from '../../utils/cx.js';

const control =
  'w-full rounded-control border bg-surface px-3.5 text-[15px] text-ink transition-colors placeholder:text-muted hover:border-muted focus-visible:border-primary disabled:cursor-not-allowed disabled:bg-soft disabled:text-muted';

function borderClass(invalid) {
  return invalid ? 'border-danger' : 'border-field';
}

export const Input = forwardRef(function Input({ invalid, className, ...props }, ref) {
  return (
    <input
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cx(control, 'h-11', borderClass(invalid), className)}
      {...props}
    />
  );
});

export const Textarea = forwardRef(function Textarea({ invalid, className, rows = 6, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      aria-invalid={invalid || undefined}
      className={cx(control, 'min-h-32 resize-y py-3 leading-relaxed', borderClass(invalid), className)}
      {...props}
    />
  );
});

export const Select = forwardRef(function Select({ invalid, className, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      aria-invalid={invalid || undefined}
      className={cx(control, 'h-11 pr-8', borderClass(invalid), className)}
      {...props}
    >
      {children}
    </select>
  );
});
