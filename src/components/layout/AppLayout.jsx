import { Suspense, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { AppHeader } from './AppHeader.jsx';
import { LoadingState } from '../ui/EmptyState.jsx';

// Fundo claro, conteúdo centralizado com largura máxima e rodapé textual discreto.
export function AppLayout({ children }) {
  const { pathname } = useLocation();
  const mainRef = useRef(null);
  const firstRender = useRef(true);

  // Ao trocar de página: volta ao topo e leva o foco ao conteúdo (leitores de tela).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-control bg-surface px-4 py-2 text-sm font-medium text-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Ir para o conteúdo
      </a>
      <AppHeader />
      <main
        id="conteudo"
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto w-full max-w-content flex-1 px-4 py-8 outline-none sm:px-6 sm:py-10 lg:px-8"
      >
        <Suspense fallback={<LoadingState />}>{children}</Suspense>
      </main>
      <footer className="border-t border-line px-4 py-5 text-center text-xs text-muted">
        Ambiente de demonstração. Todos os dados exibidos são fictícios.
      </footer>
    </div>
  );
}
