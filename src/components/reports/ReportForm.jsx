import { useId, useState } from 'react';
import { Alert } from '../ui/Alert.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Input, Textarea } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Odontogram } from './Odontogram.jsx';
import { SelectionBar, ToothIdentification } from './ToothIdentification.jsx';

const EMPTY = { title: '', content: '', observations: '', selectedTeeth: [], sharedWithPatient: true };

// Formulário de relatório (criação e edição): dentes, título, conteúdo e ações.
// mode="edit" parte de initialValues e mostra o campo opcional "Observações e orientações".
// onSubmit(values) → { ok, error? } ; onCancel() volta sem salvar.
export function ReportForm({ mode = 'create', initialValues = EMPTY, onSubmit, onCancel }) {
  const isEdit = mode === 'edit';
  const uid = useId();
  const titleId = `${uid}-title`;
  const contentId = `${uid}-content`;
  const observationsId = `${uid}-observations`;
  const [title, setTitle] = useState(initialValues.title);
  const [content, setContent] = useState(initialValues.content);
  const [observations, setObservations] = useState(initialValues.observations ?? '');
  const [selectedTeeth, setSelectedTeeth] = useState(initialValues.selectedTeeth);
  const [shared, setShared] = useState(initialValues.sharedWithPatient);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  // Criação: há algo preenchido. Edição: algo difere do registro salvo.
  const dirty = isEdit
    ? title !== initialValues.title ||
      content !== initialValues.content ||
      observations !== (initialValues.observations ?? '') ||
      shared !== initialValues.sharedWithPatient ||
      selectedTeeth.join() !== initialValues.selectedTeeth.join()
    : Boolean(title.trim() || content.trim() || selectedTeeth.length);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    const next = {};
    if (!title.trim()) next.title = 'Informe o título do relatório.';
    if (!content.trim()) next.content = 'Descreva o conteúdo do relatório.';
    setErrors(next);
    if (next.title || next.content) {
      document.getElementById(next.title ? titleId : contentId)?.focus();
      return;
    }
    setSubmitting(true);
    const result = await onSubmit({ title, content, observations, selectedTeeth, sharedWithPatient: shared });
    setSubmitting(false);
    if (!result?.ok) setSubmitError(result?.error ?? 'Não foi possível salvar o relatório.');
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <Card as="section" aria-labelledby={`${uid}-teeth`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id={`${uid}-teeth`} className="text-lg font-semibold text-ink">Dente do relatório</h2>
            <p className="mt-1 text-sm text-muted">Selecione o dente pela arcada ou pelo seu identificador.</p>
          </div>
          <Badge tone="neutral">32 dentes · FDI</Badge>
        </div>

        {/* Desktop (lg+): desenho à esquerda (fixo na rolagem) e identificação à direita. Abaixo disso, empilhados. */}
        <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
          <div className="min-w-0 space-y-4 lg:sticky lg:top-20">
            <Odontogram value={selectedTeeth} onChange={setSelectedTeeth} />
            <SelectionBar value={selectedTeeth} onChange={setSelectedTeeth} />
          </div>
          <div className="min-w-0">
            <h3 className="mb-3 text-base font-semibold text-ink">Identificação dos dentes</h3>
            <ToothIdentification value={selectedTeeth} onChange={setSelectedTeeth} />
          </div>
        </div>
      </Card>

      <Card as="section" aria-label="Dados do relatório" className="space-y-5">
        <FormField id={titleId} label="Título do relatório" error={errors.title}>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex.: Avaliação de acompanhamento"
            maxLength={120}
            required
          />
        </FormField>

        <FormField id={contentId} label="Conteúdo do relatório" error={errors.content}>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Descreva a avaliação, as observações e as orientações ao cliente..."
            rows={8}
            maxLength={5000}
            required
          />
        </FormField>

        {isEdit && (
          <FormField id={observationsId} label="Observações e orientações" optional>
            <Textarea
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
              rows={4}
              maxLength={5000}
            />
          </FormField>
        )}

        <label className="flex items-start gap-3 text-sm text-ink">
          <input
            type="checkbox"
            checked={shared}
            onChange={(e) => setShared(e.target.checked)}
            className="mt-0.5 size-5 shrink-0 accent-primary"
          />
          <span>
            <span className="font-medium">Compartilhar com o paciente</span>
            <span className="block text-muted">O paciente só visualiza relatórios compartilhados.</span>
          </span>
        </label>
      </Card>

      {submitError && <Alert tone="error" title="Não foi possível salvar">{submitError}</Alert>}

      <div className="flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">Formulário demonstrativo</p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button variant="secondary" onClick={() => (dirty ? setConfirmDiscard(true) : onCancel())}>
            Cancelar
          </Button>
          <Button type="submit" loading={submitting}>
            {submitting ? 'Salvando…' : isEdit ? 'Salvar alterações' : 'Salvar relatório'}
          </Button>
        </div>
      </div>

      <Modal
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        title={isEdit ? 'Descartar as alterações?' : 'Descartar este relatório?'}
        description={isEdit ? 'As alterações feitas não foram salvas e serão perdidas.' : 'As informações preenchidas não foram salvas e serão perdidas.'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmDiscard(false)}>Continuar editando</Button>
            <Button variant="danger" onClick={onCancel}>Descartar e voltar</Button>
          </>
        }
      />
    </form>
  );
}
