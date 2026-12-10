import { Link } from 'react-router-dom';

// Menu recolhível para telas estreitas: itens empilhados, com área de toque confortável.
export function MobileMenu({ id, open, items, pathname, onNavigate, onLogout }) {
  if (!open) return null;
  const itemClass = 'flex min-h-11 w-full items-center rounded-control px-3 text-[15px] text-white/85 hover:bg-white/10 hover:text-white';
  return (
    <nav id={id} aria-label="Menu principal" className="border-t border-white/10 bg-header md:hidden">
      <ul className="mx-auto flex max-w-content flex-col gap-1 px-4 py-3 sm:px-6">
        {items.map((item) => {
          const active = item.match(pathname);
          return (
            <li key={item.to}>
              <Link
                to={item.to}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={`${itemClass} ${active ? 'bg-white/15 font-semibold text-white' : ''}`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
        <li>
          <button type="button" onClick={onLogout} className={itemClass}>
            Sair
          </button>
        </li>
      </ul>
    </nav>
  );
}
