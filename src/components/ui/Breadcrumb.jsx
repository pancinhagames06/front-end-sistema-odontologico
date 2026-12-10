import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';

// Trilha "Início / Pacientes". O último item é a página atual.
export function Breadcrumb({ items }) {
  return (
    <nav aria-label="Trilha de navegação" className="mb-4">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm text-muted">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          return (
            <li key={item.label} className="flex items-center gap-1.5">
              {isLast || !item.to ? (
                <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'font-medium text-ink' : undefined}>
                  {item.label}
                </span>
              ) : (
                <Link to={item.to} className="rounded-sm underline-offset-4 hover:text-ink hover:underline">
                  {item.label}
                </Link>
              )}
              {!isLast && <ChevronRight aria-hidden="true" className="size-3.5" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

// Link de retorno "← Relatórios do cliente".
export function BackLink({ to, children }) {
  return (
    <Link to={to} className="mb-4 inline-flex min-h-9 items-center gap-1.5 rounded-sm text-sm font-medium text-muted underline-offset-4 hover:text-ink hover:underline">
      <ArrowLeft aria-hidden="true" className="size-4" />
      {children}
    </Link>
  );
}
