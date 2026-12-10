import { cx } from '../../utils/cx.js';

// Lista vazia, busca sem resultado, acesso negado, item não encontrado etc.
export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div className={cx('flex flex-col items-center px-4 py-10 text-center', className)}>
      {Icon && (
        <span className="mb-4 inline-flex size-12 items-center justify-center rounded-full bg-soft text-primary">
          <Icon aria-hidden="true" className="size-6" />
        </span>
      )}
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      {description && <p className="mt-1.5 max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// Estado de carregamento (fallback de rotas carregadas sob demanda).
export function LoadingState({ label = 'Carregando…', fullScreen = false }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cx('flex items-center justify-center gap-3 text-muted', fullScreen ? 'min-h-screen bg-canvas' : 'py-24')}
    >
      <span aria-hidden="true" className="size-5 animate-spin rounded-full border-2 border-current border-t-transparent" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
