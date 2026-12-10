import { Breadcrumb } from './Breadcrumb.jsx';

// Título e subtítulo alinhados à esquerda, no topo de cada página.
export function PageHeader({ eyebrow, title, subtitle, breadcrumb, actions }) {
  return (
    <header className="mb-8">
      {breadcrumb && <Breadcrumb items={breadcrumb} />}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          {eyebrow && <p className="mb-2 text-xs font-semibold tracking-[0.14em] text-success uppercase">{eyebrow}</p>}
          <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-2 text-base text-muted">{subtitle}</p>}
        </div>
        {actions && <div className="shrink-0">{actions}</div>}
      </div>
    </header>
  );
}
