import { Link } from 'react-router-dom';
import { cx } from '../../utils/cx.js';

const base =
  'inline-flex items-center justify-center gap-2 rounded-control text-center font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const variants = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover',
  secondary: 'border border-line bg-surface text-ink hover:bg-soft',
  ghost: 'text-ink hover:bg-soft',
  danger: 'bg-danger text-white hover:bg-danger-hover dark:text-canvas',
};

const sizes = {
  sm: 'min-h-9 px-3.5 py-1.5 text-sm',
  md: 'min-h-11 px-5 py-2 text-sm',
  lg: 'min-h-12 px-6 py-2.5 text-base',
};

export function buttonClasses({ variant = 'primary', size = 'md', className } = {}) {
  return cx(base, variants[variant], sizes[size], className);
}

export function Button({ variant, size, loading = false, disabled, className, children, type = 'button', ...rest }) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, className })}
      {...rest}
    >
      {loading && (
        <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      )}
      {children}
    </button>
  );
}

export function ButtonLink({ to, variant, size, className, children, ...rest }) {
  return (
    <Link to={to} className={buttonClasses({ variant, size, className })} {...rest}>
      {children}
    </Link>
  );
}
