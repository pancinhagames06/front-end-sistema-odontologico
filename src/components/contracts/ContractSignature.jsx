import { useId } from 'react';
import { CircleAlert, ExternalLink, FileText, Printer } from 'lucide-react';
import { Alert } from '../ui/Alert.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useContractTemplate } from '../../hooks/useContractTemplate.js';
import { formatFileSize, printPdf } from '../../utils/pdf.js';
import { cx } from '../../utils/cx.js';

const COPY = {
  report: 'Todo relatório precisa do contrato assinado pelo paciente. Imprima, peça a assinatura e confirme abaixo.',
  procedure: 'O procedimento só pode começar depois que o paciente assinar o contrato. Imprima, peça a assinatura e confirme abaixo.',
};

// Bloco "Contrato do paciente" dos formulários de relatório e de procedimento:
// mostra o contrato padrão do dentista (imprimir/abrir) e a confirmação obrigatória de assinatura.
// onChange(checked, templateName) → o nome do PDF usado fica registrado junto com a assinatura.
export function ContractSignature({ id, context = 'report', checked, onChange, error }) {
  const { user } = useAuth();
  const { status, template, url } = useContractTemplate(user.dentistId);
  const titleId = useId();
  const hintId = useId();
  const errorId = error ? `${id}-error` : undefined;

  return (
    <Card as="section" aria-labelledby={titleId}>
      <h2 id={titleId} className="text-lg font-semibold text-ink">Contrato do paciente</h2>
      <p className="mt-1 text-sm text-muted">{COPY[context]}</p>

      <div className="mt-5">
        {status === 'loading' ? (
          <p role="status" className="text-sm text-muted">Carregando contrato padrão…</p>
        ) : template ? (
          <div className="flex flex-col gap-4 rounded-card border border-line bg-soft p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-3">
              <FileText aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
              <div className="min-w-0">
                <p className="font-medium break-words text-ink">{template.fileName}</p>
                <p className="text-sm text-muted">
                  Contrato padrão · enviado em {new Date(template.uploadedAt).toLocaleDateString('pt-BR')}
                  {template.size ? ` · ${formatFileSize(template.size)}` : ''}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button size="sm" onClick={() => printPdf(url)} disabled={!url}>
                <Printer aria-hidden="true" className="size-4" />
                Imprimir contrato
              </Button>
              <a
                href={url ?? undefined}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-9 items-center justify-center gap-2 rounded-control border border-line bg-surface px-3.5 py-1.5 text-sm font-medium text-ink hover:bg-soft"
              >
                <ExternalLink aria-hidden="true" className="size-4" />
                Abrir PDF
                <span className="sr-only">(abre em nova aba)</span>
              </a>
            </div>
          </div>
        ) : (
          <Alert title="Contrato padrão não enviado">
            Envie o PDF do contrato em{' '}
            <a href="/configuracoes" target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">
              Configurações
              <span className="sr-only"> (abre em nova aba)</span>
            </a>{' '}
            para imprimi-lo aqui. Se o paciente já assinou um contrato impresso, você pode confirmar abaixo.
          </Alert>
        )}
      </div>

      <label
        className={cx(
          'mt-5 flex cursor-pointer items-start gap-3 rounded-card border p-4 text-sm text-ink',
          error ? 'border-danger bg-danger-soft' : checked ? 'border-success/50 bg-soft' : 'border-field bg-surface',
        )}
      >
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked, template?.fileName ?? null)}
          aria-invalid={error ? true : undefined}
          aria-describedby={[hintId, errorId].filter(Boolean).join(' ')}
          className="mt-0.5 size-5 shrink-0 accent-primary"
        />
        <span>
          <span className="font-semibold">O contrato foi assinado pelo paciente?</span>
          <span id={hintId} className="block text-muted">
            Marque somente depois que o paciente assinar. Sem esta confirmação não é possível salvar.
          </span>
        </span>
      </label>
      {error && (
        <p id={errorId} className="mt-2 flex items-start gap-1.5 text-sm font-medium text-danger">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}
    </Card>
  );
}

// Linha de leitura: "Contrato assinado pelo paciente em 23/11/2026".
export function ContractStatus({ contract, className }) {
  if (!contract?.signed) {
    return <span className={cx('text-sm text-muted', className)}>Contrato não registrado (registro anterior à assinatura obrigatória)</span>;
  }
  return (
    <span className={cx('text-sm text-muted', className)}>
      Contrato assinado pelo paciente em{' '}
      <time dateTime={contract.signedAt}>{contract.signedAt.split('-').reverse().join('/')}</time>
    </span>
  );
}
