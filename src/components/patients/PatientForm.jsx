import { useId, useState } from 'react';
import { Alert } from '../ui/Alert.jsx';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { AnamnesisFields } from './AnamnesisFields.jsx';
import { EMPTY_PATIENT_VALUES, validateAnamnesisValues } from '../../utils/patientForm.js';

// Ordem visual dos campos (o foco vai para o primeiro com erro).
const FIELD_ORDER = [
  'chiefComplaint',
  'medicalTreatment', 'medicalTreatmentDetails', 'medications', 'medicationsDetails',
  'allergies', 'allergiesDetails', 'pregnancy', 'smoking',
];

// Anamnese de um paciente já cadastrado (o cadastro é feito pela recepção/admin).
// onSubmit(values) → { ok, error?, errors? } ; onCancel() volta sem salvar.
export function PatientForm({ initialValues = EMPTY_PATIENT_VALUES, onSubmit, onCancel }) {
  const uid = useId();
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
    const local = validateAnamnesisValues(values);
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
  const submitLabel = 'Salvar anamnese';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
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
