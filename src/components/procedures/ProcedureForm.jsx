import { useId, useState } from 'react';
import { Alert } from '../ui/Alert.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Input, Textarea } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { ContractSignature } from '../contracts/ContractSignature.jsx';
import { CONTRACT_REQUIRED_MESSAGE } from '../../utils/procedures.js';

// Criação de procedimento: nome, descrição/plano e a confirmação obrigatória do contrato assinado.
// onSubmit(values) → { ok, error?, errors? } ; onCancel() volta sem salvar.
export function ProcedureForm({ onSubmit, onCancel }) {
  const uid = useId();
  const ids = { title: `${uid}-title`, description: `${uid}-description`, contractSigned: `${uid}-contract` };
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contractSigned, setContractSigned] = useState(false);
  const [contractTemplateName, setContractTemplateName] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const dirty = Boolean(title.trim() || description.trim() || contractSigned);

  function showErrors(next) {
    setErrors(next);
    const first = ['title', 'contractSigned'].find((key) => next[key]);
    if (first) document.getElementById(ids[first])?.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    const local = {};
    if (!title.trim()) local.title = 'Informe o nome do procedimento.';
    if (!contractSigned) local.contractSigned = CONTRACT_REQUIRED_MESSAGE;
    if (Object.keys(local).length) {
      showErrors(local);
      return;
    }
    setErrors({});
    setSubmitting(true);
    const result = await onSubmit({ title, description, contractSigned, contractTemplateName });
    setSubmitting(false);
    if (result?.ok) return;
    if (result?.errors) showErrors(result.errors);
    else setSubmitError(result?.error ?? 'Não foi possível criar o procedimento.');
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <Card as="section" aria-labelledby={`${uid}-data`} className="space-y-5">
        <h2 id={`${uid}-data`} className="text-lg font-semibold text-ink">Dados do procedimento</h2>
        <FormField id={ids.title} label="Nome do procedimento" error={errors.title}>
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex.: Tratamento de canal, Clareamento, Implante"
            maxLength={120}
            required
          />
        </FormField>
        <FormField
          id={ids.description}
          label="Descrição e plano de tratamento"
          optional
          hint="Etapas previstas, número estimado de sessões, cuidados combinados com o paciente."
        >
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={5} maxLength={3000} />
        </FormField>
      </Card>

      <ContractSignature
        id={ids.contractSigned}
        context="procedure"
        checked={contractSigned}
        onChange={(checked, templateName) => {
          setContractSigned(checked);
          setContractTemplateName(templateName);
          if (checked) setErrors((e) => ({ ...e, contractSigned: undefined }));
        }}
        error={errors.contractSigned}
      />

      {submitError && <Alert tone="error" title="Não foi possível salvar">{submitError}</Alert>}

      <div className="flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">Os relatórios de acompanhamento são registrados depois, dentro do procedimento.</p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button variant="secondary" onClick={() => (dirty ? setConfirmDiscard(true) : onCancel())}>Cancelar</Button>
          <Button type="submit" loading={submitting}>{submitting ? 'Salvando…' : 'Criar procedimento'}</Button>
        </div>
      </div>

      <Modal
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        title="Descartar este procedimento?"
        description="As informações preenchidas não foram salvas e serão perdidas."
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
