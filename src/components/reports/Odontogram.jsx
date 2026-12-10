import { Check } from 'lucide-react';
import { LOWER_ARCH, UPPER_ARCH, getToothDescription, getToothInfo, sortTeeth } from '../../data/teeth.js';
import { cx } from '../../utils/cx.js';

// Silhuetas simples por tipo de dente (raiz no topo, coroa embaixo). A arcada inferior é espelhada.
const SHAPES = {
  incisor: {
    outline: 'M15 4C15 4 14 22 12 30C10 36 10 46 12 52C13 55 15 56 20 56C25 56 27 55 28 52C30 46 30 36 28 30C26 22 25 4 25 4C23 2 17 2 15 4Z',
  },
  canine: {
    outline: 'M16 4C16 4 15 20 13 30C11 38 12 46 16 52C18 55 19 58 20 58C21 58 22 55 24 52C28 46 29 38 27 30C25 20 24 4 24 4C22 2 18 2 16 4Z',
  },
  premolar: {
    outline: 'M14 4C14 4 13 20 10 30C8 38 8 46 11 51C12 53 14 54 16 53C18 52 19 51 20 52C21 51 22 52 24 53C26 54 28 53 29 51C32 46 32 38 30 30C27 20 26 4 26 4C23 2 17 2 14 4Z',
    detail: 'M14 46C17 44 23 44 26 46',
  },
  molar: {
    outline: 'M8 6C8 6 9 18 6 28C4 36 5 46 8 51C10 54 13 55 15 53C17 52 18 51 20 52C22 51 23 52 25 53C27 55 30 54 32 51C35 46 36 36 34 28C31 18 32 6 32 6C28 3 12 3 8 6Z',
    detail: 'M12 45C16 42 24 42 28 45',
  },
};

function ToothGlyph({ type, selected, flipped }) {
  const shape = SHAPES[type];
  return (
    <svg
      viewBox="0 0 40 60"
      aria-hidden="true"
      focusable="false"
      className={cx('h-14 w-full max-w-9 overflow-visible', flipped && '-scale-y-100')}
    >
      <path
        d={shape.outline}
        strokeLinejoin="round"
        className={cx(
          'stroke-[1.6] transition-colors',
          selected ? 'fill-primary stroke-primary' : 'fill-surface stroke-muted group-hover:fill-soft',
        )}
      />
      {shape.detail && (
        <path
          d={shape.detail}
          fill="none"
          strokeLinecap="round"
          className={cx('stroke-[1.4]', selected ? 'stroke-white/60' : 'stroke-muted/60')}
        />
      )}
    </svg>
  );
}

function ToothCell({ code, selected, readOnly, onToggle }) {
  const info = getToothInfo(code);
  const lower = info.arch === 'lower';

  const inner = (
    <>
      <span
        className={cx(
          'text-xs tabular-nums',
          selected ? 'font-bold text-ink underline decoration-2 underline-offset-4' : 'text-muted',
        )}
      >
        {code}
      </span>
      <span className="relative">
        <ToothGlyph type={info.type} selected={selected} flipped={lower} />
        {/* Indicação de seleção que não depende só de cor: símbolo de confirmação sobre o dente. */}
        {selected && (
          <span className="absolute inset-0 flex items-center justify-center">
            <Check aria-hidden="true" className="size-4 text-on-primary" strokeWidth={3} />
          </span>
        )}
      </span>
    </>
  );

  const cellClass = cx('group flex flex-col items-center gap-1 rounded-md px-0.5 py-1', lower && 'flex-col-reverse');

  if (readOnly) {
    return <div className={cellClass}>{inner}</div>;
  }
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={getToothDescription(code)}
      onClick={() => onToggle(code)}
      className={cx(cellClass, 'cursor-pointer hover:bg-soft/70')}
    >
      {inner}
    </button>
  );
}

// 8 dentes | linha média | 8 dentes — mesma grade nas duas arcadas para manter o alinhamento.
function ArchRow({ teeth, selected, readOnly, onToggle }) {
  return (
    <div className="grid grid-cols-[repeat(8,minmax(0,1fr))_1.25rem_repeat(8,minmax(0,1fr))]">
      {teeth.slice(0, 8).map((code) => (
        <ToothCell key={code} code={code} selected={selected.has(code)} readOnly={readOnly} onToggle={onToggle} />
      ))}
      <span aria-hidden="true" />
      {teeth.slice(8).map((code) => (
        <ToothCell key={code} code={code} selected={selected.has(code)} readOnly={readOnly} onToggle={onToggle} />
      ))}
    </div>
  );
}

const captionClass = 'text-[11px] font-semibold tracking-[0.14em] text-muted';

// Odontograma FDI com 32 dentes. Em telas estreitas rola na horizontal apenas dentro do componente.
export function Odontogram({ value = [], onChange, readOnly = false }) {
  const selected = new Set(value);

  function toggle(code) {
    const next = selected.has(code) ? value.filter((c) => c !== code) : sortTeeth([...value, code]);
    onChange?.(next);
  }

  const wrapperProps = readOnly
    ? {
        role: 'img',
        'aria-label': value.length
          ? `Odontograma com os dentes ${value.join(', ')} destacados`
          : 'Odontograma sem dentes selecionados',
      }
    : { role: 'group', 'aria-label': 'Odontograma FDI: selecione um ou mais dentes' };

  return (
    <div>
      <div {...wrapperProps} className="overflow-x-auto rounded-card border border-line bg-surface">
        <div className="mx-auto min-w-[576px] lg:min-w-[500px] px-4 pt-3 pb-4">
          <div className={cx('grid grid-cols-2', captionClass)}>
            <span>DIREITO</span>
            <span className="text-right">ESQUERDO</span>
          </div>
          <p className={cx('mt-3 mb-1 text-center', captionClass)}>ARCADA SUPERIOR</p>
          <div className="relative">
            <div aria-hidden="true" className="absolute inset-y-0 left-1/2 border-l border-dashed border-muted/50" />
            <ArchRow teeth={UPPER_ARCH} selected={selected} readOnly={readOnly} onToggle={toggle} />
            <div aria-hidden="true" className="my-2 border-t border-line" />
            <ArchRow teeth={LOWER_ARCH} selected={selected} readOnly={readOnly} onToggle={toggle} />
          </div>
          <p className={cx('mt-1 text-center', captionClass)}>ARCADA INFERIOR</p>
        </div>
      </div>
      <p className="mt-2 text-xs text-muted">
        Lados indicados do ponto de vista do paciente.
        <span className="md:hidden"> Deslize para os lados para ver todos os dentes.</span>
      </p>
    </div>
  );
}
