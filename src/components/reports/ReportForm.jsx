import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '../ui/Alert.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Input, Select, Textarea } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Odontogram } from './Odontogram.jsx';
import { SelectionBar, ToothIdentification } from './ToothIdentification.jsx';
import { ContractSignature, ContractStatus } from '../contracts/ContractSignature.jsx';
import { CONTRACT_REQUIRED_MESSAGE } from '../../utils/procedures.js';

const EMPTY = { title: '', content: '', observations: '', selectedTeeth: [], sharedWithPatient: true, procedureId: '' };

// Formulário de relatório (criação e edição): tipo de atendimento, dentes, título, conteúdo e ações.
// - procedureOptions: procedimentos em andamento do paciente ({ id, title }). '' = consulta avulsa.
// - Criação: exige a confirmação "O contrato foi assinado?". Edição: mostra a assinatura já registrada (contract).
// mode="edit" parte de initialValues e mostra o campo opcional "Observações e orientações".
// onSubmit(values) → { ok, error? } ; onCancel() volta sem salvar.
export function ReportForm({ mode = 'create', initialValues: rawInitial, procedureOptions = [], patientId, contract, onSubmit, onCancel }) {
  const initialValues = { ...EMPTY, ...rawInitial };
  const isEdit = mode === 'edit';
  const uid = useId();
  const titleId = `${uid}-title`;
  const contentId = `${uid}-content`;
  const observationsId = `${uid}-observations`;
  const procedureFieldId = `${uid}-procedure`;
  const contractId = `${uid}-contract`;
  const [title, setTitle] = useState(initialValues.title);
  const [content, setContent] = useState(initialValues.content);
  const [observations, setObservations] = useState(initialValues.observations ?? '');
  const [selectedTeeth, setSelectedTeeth] = useState(initialValues.selectedTeeth);
  const [shared, setShared] = useState(initialValues.sharedWithPatient);
  const [procedureId, setProcedureId] = useState(initialValues.procedureId ?? '');
  const [contractSigned, setContractSigned] = useState(false);
  const [contractTemplateName, setContractTemplateName] = useState(null);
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
      procedureId !== (initialValues.procedureId ?? '') ||
      selectedTeeth.join() !== initialValues.selectedTeeth.join()
    : Boolean(title.trim() || content.trim() || selectedTeeth.length || contractSigned);

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    const next = {};
    if (!title.trim()) next.title = 'Informe o título do relatório.';
    if (!content.trim()) next.content = 'Descreva o conteúdo do relatório.';
    if (!isEdit && !contractSigned) next.contractSigned = CONTRACT_REQUIRED_MESSAGE;
    setErrors(next);
    const firstError = [['title', titleId], ['content', contentId], ['contractSigned', contractId]].find(([key]) => next[key]);
    if (firstError) {
      document.getElementById(firstError[1])?.focus();
      return;
    }
    setSubmitting(true);
    const result = await onSubmit({
      title,
      content,
      observations,
      selectedTeeth,
      sharedWithPatient: shared,
      procedureId,
      contractSigned,
      contractTemplateName,
    });
    setSubmitting(false);
    if (!result?.ok) setSubmitError(result?.error ?? 'Não foi possível salvar o relatório.');
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <Card as="section" aria-labelledby={`${uid}-kind`}>
        <h2 id={`${uid}-kind`} className="text-lg font-semibold text-ink">Tipo de atendimento</h2>
        <p className="mt-1 text-sm text-muted">
          Agrupe o relatório em um procedimento com vários acompanhamentos ou registre como consulta avulsa (ex.: consulta de rotina).
        </p>
        <div className="mt-5">
          {procedureOptions.length > 0 ? (
            <FormField id={procedureFieldId} label="Procedimento">
              <Select value={procedureId} onChange={(e) => setProcedureId(e.target.value)}>
                <option value="">Consulta avulsa (sem procedimento)</option>
                {procedureOptions.map((p) => <option key={p.id} value={p.id}>{p.title}</option>)}
              </Select>
            </FormField>
          ) : (
            <p className="rounded-card border border-line bg-soft px-4 py-3 text-sm text-ink">
              Este paciente não tem procedimentos em andamento. O relatório será registrado como <strong>consulta avulsa</strong>.
              {patientId && !isEdit && (
                <>
                  {' '}
                  <Link to={`/pacientes/${patientId}/procedimentos/novo`} className="font-medium underline underline-offset-4">
                    Criar um procedimento
                  </Link>
                </>
              )}
            </p>
          )}
        </div>
      </Card>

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

        {isEdit && (
          <p className="border-t border-line pt-4">
            <ContractStatus contract={contract} />
          </p>
        )}
      </Card>

      {!isEdit && (
        <ContractSignature
          id={contractId}
          context="report"
          checked={contractSigned}
          onChange={(checked, templateName) => {
            setContractSigned(checked);
            setContractTemplateName(templateName);
            if (checked) setErrors((e) => ({ ...e, contractSigned: undefined }));
          }}
          error={errors.contractSigned}
        />
      )}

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
