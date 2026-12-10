import { cx } from '../../utils/cx.js';

const tones = {
  brand: 'border-success/40 bg-surface text-success',
  neutral: 'border-line bg-soft text-ink',
  warning: 'border-line bg-canvas text-muted',
  danger: 'border-danger/40 bg-danger-soft text-danger',
};

export function Badge({ tone = 'brand', uppercase = false, className, children }) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        uppercase && 'tracking-[0.12em] uppercase',
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
