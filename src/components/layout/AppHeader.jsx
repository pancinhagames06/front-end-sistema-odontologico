import { useEffect, useId, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { ToothIcon } from '../ui/ToothIcon.jsx';
import { MobileMenu } from './MobileMenu.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { getHomeForRole, getNavigationForRole } from '../../utils/permissions.js';

// Barra superior escura: dente à esquerda, navegação à direita (links: Início, Pacientes, Configuração, Sair).
export function AppHeader() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuId = useId();
  const items = getNavigationForRole(user.role);

  // Fecha o menu móvel ao navegar ou com Esc.
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => e.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const linkClass = 'inline-flex min-h-10 items-center rounded-control px-3.5 text-sm text-white/80 transition-colors hover:bg-white/10 hover:text-white';

  return (
    <header className="sticky top-0 z-30 bg-header text-white">
      <div className="mx-auto flex h-14 max-w-content items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          to={getHomeForRole(user.role)}
          className="inline-flex size-10 items-center justify-center rounded-control text-white hover:bg-white/10"
        >
          <ToothIcon className="size-7" />
          <span className="sr-only">Sistema Odontológico — ir para o início</span>
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-1 md:flex">
          {items.map((item) => {
            const active = item.match(pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`${linkClass} ${active ? 'bg-white/15 font-semibold text-white' : ''}`}
              >
                {item.label}
              </Link>
            );
          })}
          <button type="button" onClick={logout} className={linkClass}>
            Sair
          </button>
        </nav>

        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-controls={menuId}
          className="inline-flex size-10 items-center justify-center rounded-control text-white hover:bg-white/10 md:hidden"
        >
          {menuOpen ? <X aria-hidden="true" className="size-6" /> : <Menu aria-hidden="true" className="size-6" />}
          <span className="sr-only">{menuOpen ? 'Fechar menu' : 'Abrir menu'}</span>
        </button>
      </div>

      <MobileMenu
        id={menuId}
        open={menuOpen}
        items={items}
        pathname={pathname}
        onNavigate={() => setMenuOpen(false)}
        onLogout={logout}
      />
    </header>
  );
}
