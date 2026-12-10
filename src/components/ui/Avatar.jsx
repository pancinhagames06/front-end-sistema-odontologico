import { cx } from '../../utils/cx.js';
import { getInitials } from '../../utils/formatters.js';

const sizes = { sm: 'size-9 text-sm', md: 'size-14 text-lg', lg: 'size-24 text-3xl' };

export function Avatar({ name, src, size = 'md', className }) {
  const box = cx('inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-soft font-semibold text-primary', sizes[size], className);
  if (src) {
    return (
      <span className={box}>
        <img src={src} alt={`Foto de perfil de ${name}`} className="size-full object-cover" />
      </span>
    );
  }
  return (
    <span role="img" aria-label={`Sem foto de perfil: ${name}`} className={box}>
      {getInitials(name)}
    </span>
  );
}
