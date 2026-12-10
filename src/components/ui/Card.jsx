import { cx } from '../../utils/cx.js';

// Cartão branco com borda fina e cantos arredondados; "soft" = bloco de identificação verde-água.
export function Card({ as: Tag = 'div', tone = 'default', padded = true, className, children, ...rest }) {
  return (
    <Tag
      className={cx(
        'rounded-card border border-line shadow-[0_1px_2px_rgba(8,47,61,0.04)]',
        tone === 'soft' ? 'bg-soft' : 'bg-surface',
        padded && 'p-5 sm:p-6',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
