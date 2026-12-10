import { useId, useState } from 'react';
import { Alert } from '../ui/Alert.jsx';
import { Button } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Input } from '../ui/Input.jsx';
import { Modal } from '../ui/Modal.jsx';
import { AnamnesisFields } from './AnamnesisFields.jsx';
import { EMPTY_PATIENT_VALUES, validateAnamnesisValues, validatePatientValues } from '../../utils/patientForm.js';
import { todayIso } from '../../utils/formatters.js';

// Ordem visual dos campos (o foco vai para o primeiro com erro).
const FIELD_ORDER = [
  'name', 'email', 'cpf', 'phone', 'birthDate', 'chiefComplaint',
  'medicalTreatment', 'medicalTreatmentDetails', 'medications', 'medicationsDetails',
  'allergies', 'allergiesDetails', 'pregnancy', 'smoking',
];

// mode="create": dados pessoais + anamnese.  mode="anamnesis": só a anamnese de um paciente existente.
// onSubmit(values) → { ok, error?, errors? } ; onCancel() volta sem salvar.
export function PatientForm({ mode = 'create', initialValues = EMPTY_PATIENT_VALUES, onSubmit, onCancel }) {
  const uid = useId();
  const isCreate = mode === 'create';
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const set = (field, value) => setValues((v) => ({ ...v, [field]: value }));
  const dirty = JSON.stringify(values) !== JSON.stringify(initialValues);

  function showErrors(next) {
    setErrors(next);
    const first = FIELD_ORDER.find((f) => next[f]);
    if (first) document.getElementById(`${uid}-${first}`)?.focus();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError('');
    const local = isCreate ? validatePatientValues(values) : validateAnamnesisValues(values);
    if (Object.keys(local).length) {
      showErrors(local);
      return;
    }
    setErrors({});
    setSubmitting(true);
    const result = await onSubmit(values);
    setSubmitting(false);
    if (result?.ok) return;
    if (result?.errors) showErrors(result.errors);
    setSubmitError(result?.error ?? 'Revise os campos destacados.');
  }

  const errorCount = Object.keys(errors).length;
  const submitLabel = isCreate ? 'Cadastrar paciente' : 'Salvar anamnese';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {isCreate && (
        <Card as="section" aria-labelledby={`${uid}-personal-title`}>
          <h2 id={`${uid}-personal-title`} className="text-lg font-semibold text-ink">Dados pessoais</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField id={`${uid}-name`} label="Nome completo" error={errors.name} className="sm:col-span-2">
              <Input value={values.name} onChange={(e) => set('name', e.target.value)} autoComplete="off" maxLength={120} />
            </FormField>
            <FormField id={`${uid}-email`} label="E-mail" error={errors.email}>
              <Input type="email" value={values.email} onChange={(e) => set('email', e.target.value)} autoComplete="off" />
            </FormField>
            <FormField id={`${uid}-cpf`} label="CPF" error={errors.cpf} hint="Com ou sem pontuação. Use dados fictícios.">
              <Input value={values.cpf} onChange={(e) => set('cpf', e.target.value)} inputMode="numeric" autoComplete="off" />
            </FormField>
            <FormField id={`${uid}-phone`} label="Telefone" optional>
              <Input type="tel" value={values.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="off" />
            </FormField>
            <FormField id={`${uid}-birthDate`} label="Data de nascimento" optional error={errors.birthDate}>
              <Input type="date" value={values.birthDate} max={todayIso()} onChange={(e) => set('birthDate', e.target.value)} />
            </FormField>
          </div>
        </Card>
      )}

      <AnamnesisFields uid={uid} values={values} errors={errors} set={set} />

      {(submitError || errorCount > 0) && (
        <Alert tone="error" title="Não foi possível salvar">
          {submitError || `Revise ${errorCount === 1 ? 'o campo destacado' : `os ${errorCount} campos destacados`}.`}
        </Alert>
      )}

      <div className="flex flex-col gap-4 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">Formulário demonstrativo. Dados de saúde são restritos aos dentistas da clínica.</p>
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <Button variant="secondary" onClick={() => (dirty ? setConfirmDiscard(true) : onCancel())}>Cancelar</Button>
          <Button type="submit" loading={submitting}>{submitting ? 'Salvando…' : submitLabel}</Button>
        </div>
      </div>

      <Modal
        open={confirmDiscard}
        onClose={() => setConfirmDiscard(false)}
        title="Descartar as informações?"
        description="O que foi preenchido não foi salvo e será perdido."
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
