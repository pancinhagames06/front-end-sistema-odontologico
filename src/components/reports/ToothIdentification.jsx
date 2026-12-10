import { Check, X } from 'lucide-react';
import { QUADRANTS, getToothInfo } from '../../data/teeth.js';
import { Button } from '../ui/Button.jsx';
import { cx } from '../../utils/cx.js';

// Ordem pedida na especificação: superior direito/esquerdo, inferior direito/esquerdo.
const GROUP_ORDER = ['UR', 'UL', 'LR', 'LL'];

// Faixa de estado: "DENTE SELECIONADO" + identificadores escolhidos (ou "Nenhum dente selecionado").
export function SelectionBar({ value, onChange }) {
  return (
    <div className="flex flex-col gap-3 rounded-card border border-line bg-soft px-4 py-3.5 sm:flex-row sm:items-center">
      <p className="text-[11px] font-semibold tracking-[0.14em] whitespace-nowrap text-success">
        {value.length > 1 ? 'DENTES SELECIONADOS' : 'DENTE SELECIONADO'}
      </p>
      <div aria-live="polite" className="min-w-0 flex-1">
        {value.length === 0 ? (
          <p className="text-sm text-muted">Nenhum dente selecionado</p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {value.map((code) => {
              const info = getToothInfo(code);
              return (
                <li key={code}>
                  <button
                    type="button"
                    onClick={() => onChange(value.filter((c) => c !== code))}
                    aria-label={`Remover dente ${code}, ${info.name}`}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-primary bg-surface py-1 pr-2 pl-3 text-sm font-medium text-ink hover:bg-canvas"
                  >
                    {code} · {info.name}
                    <X aria-hidden="true" className="size-3.5" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {value.length > 0 && (
        <Button variant="ghost" size="sm" onClick={() => onChange([])}>
          Limpar seleção
        </Button>
      )}
    </div>
  );
}

// "Identificação dos dentes": grupos por quadrante (número FDI + nome). É a alternativa acessível ao desenho.
export function ToothIdentification({ value = [], onChange }) {
  const selected = new Set(value);

  function toggle(code) {
    const next = selected.has(code) ? value.filter((c) => c !== code) : [...value, code];
    onChange([...next].sort((a, b) => Number(a) - Number(b)));
  }

  return (
    <div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-1">
        {GROUP_ORDER.map((id) => {
          const quadrant = QUADRANTS.find((q) => q.id === id);
          return (
            <section key={id} aria-labelledby={`quadrant-${id}`} className="rounded-card border border-line p-4">
              <h4 id={`quadrant-${id}`} className="mb-3 text-sm font-semibold text-ink">{quadrant.label}</h4>
              <ul className="grid grid-cols-1 gap-1.5 min-[420px]:grid-cols-2">
                {quadrant.teeth.map((code) => {
                  const info = getToothInfo(code);
                  const isSelected = selected.has(code);
                  return (
                    <li key={code}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => toggle(code)}
                        className={cx(
                          'flex min-h-10 w-full items-center gap-2 rounded-control border px-2.5 text-left text-sm transition-colors',
                          isSelected ? 'border-primary bg-soft font-semibold text-ink' : 'border-line bg-surface text-ink hover:bg-soft/70',
                        )}
                      >
                        <span className="w-6 font-semibold tabular-nums">{code}</span>
                        <span className="flex-1 text-muted">{info.name}</span>
                        {isSelected && <Check aria-hidden="true" className="size-4 shrink-0 text-success" strokeWidth={3} />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
