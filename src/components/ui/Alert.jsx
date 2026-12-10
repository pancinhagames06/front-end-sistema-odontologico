import { CircleAlert, CircleCheck, Info } from 'lucide-react';
import { cx } from '../../utils/cx.js';

const tones = {
  success: { icon: CircleCheck, box: 'border-success/40 bg-soft text-ink', iconClass: 'text-success' },
  error: { icon: CircleAlert, box: 'border-danger/40 bg-danger-soft text-danger', iconClass: 'text-danger' },
  info: { icon: Info, box: 'border-line bg-surface text-ink', iconClass: 'text-muted' },
};

export function Alert({ tone = 'info', title, children, className }) {
  const { icon: Icon, box, iconClass } = tones[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cx('flex items-start gap-3 rounded-card border px-4 py-3 text-sm', box, className)}>
      <Icon aria-hidden="true" className={cx('mt-0.5 size-5 shrink-0', iconClass)} />
      <div>
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-0.5' : undefined}>{children}</div>}
      </div>
    </div>
  );
}
