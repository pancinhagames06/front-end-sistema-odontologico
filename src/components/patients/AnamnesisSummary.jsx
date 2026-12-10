import { CircleAlert, ClipboardList } from 'lucide-react';
import { ButtonLink } from '../ui/Button.jsx';
import { Card } from '../ui/Card.jsx';
import {
  brushingLabel, conditionLabel, flossingLabel, getAnamnesisAlerts, lastVisitLabel,
  pregnancyLabel, smokingLabel, symptomLabel,
} from '../../data/anamnesis.js';
import { formatDateShort } from '../../utils/formatters.js';

function Item({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 text-[15px] font-medium break-words whitespace-pre-line text-ink">{children}</dd>
    </div>
  );
}

const NONE = <span className="font-normal text-muted">Não informado</span>;

// Anamnese na tela de dados do paciente: "Pontos de atenção" em destaque + histórico completo.
export function AnamnesisSummary({ patientId, anamnesis, dentist }) {
  const editPath = `/pacientes/${patientId}/anamnese`;

  if (!anamnesis) {
    return (
      <Card as="section" aria-labelledby="anamnesis-title">
        <h2 id="anamnesis-title" className="text-lg font-semibold text-ink">Anamnese</h2>
        <div className="mt-4 flex flex-col gap-4 rounded-card border border-dashed border-field p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <ClipboardList aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted" />
            <div>
              <p className="font-medium text-ink">Anamnese não registrada</p>
              <p className="text-sm text-muted">Não há anamnese deste paciente na sua clínica. Registre-a antes do atendimento.</p>
            </div>
          </div>
          <ButtonLink to={editPath} className="w-full sm:w-auto">Registrar anamnese</ButtonLink>
        </div>
      </Card>
    );
  }

  const alerts = getAnamnesisAlerts(anamnesis);
  const conditions = [...(anamnesis.conditions ?? []).map(conditionLabel), ...(anamnesis.otherConditions ? [anamnesis.otherConditions] : [])];
  const symptoms = (anamnesis.symptoms ?? []).map(symptomLabel);

  return (
    <Card as="section" aria-labelledby="anamnesis-title">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="anamnesis-title" className="text-lg font-semibold text-ink">Anamnese</h2>
          <p className="mt-1 text-sm text-muted">
            Registrada em <time dateTime={anamnesis.filledAt}>{formatDateShort(anamnesis.filledAt)}</time>
            {dentist ? ` por ${dentist.name}` : ''}
            {anamnesis.updatedAt && (
              <>. Atualizada em <time dateTime={anamnesis.updatedAt}>{formatDateShort(anamnesis.updatedAt)}</time></>
            )}
          </p>
        </div>
        <ButtonLink to={editPath} variant="secondary" size="sm" className="w-full sm:w-auto">Atualizar anamnese</ButtonLink>
      </div>

      <section
        aria-labelledby="anamnesis-alerts-title"
        className={`mt-5 rounded-card border p-4 ${alerts.length ? 'border-danger/40 bg-danger-soft' : 'border-line bg-soft'}`}
      >
        <h3 id="anamnesis-alerts-title" className={`flex items-center gap-2 text-sm font-semibold ${alerts.length ? 'text-danger' : 'text-ink'}`}>
          <CircleAlert aria-hidden="true" className="size-4" />
          Pontos de atenção informados pelo paciente
        </h3>
        {alerts.length ? (
          <ul className="mt-3 grid grid-cols-1 gap-x-8 gap-y-2 text-sm text-ink sm:grid-cols-2">
            {alerts.map((a) => (
              <li key={a.label}><span className="font-semibold">{a.label}:</span> {a.value}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-ink">Nenhuma alergia, condição de saúde, medicamento ou tratamento médico informado.</p>
        )}
      </section>

      <dl className="mt-6 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-2">
        <div className="sm:col-span-2"><Item label="Queixa principal">{anamnesis.chiefComplaint}</Item></div>
        <Item label="Tratamento médico">{anamnesis.medicalTreatment?.active ? anamnesis.medicalTreatment.details : 'Não está em tratamento'}</Item>
        <Item label="Condições de saúde">{conditions.length ? conditions.join('; ') : 'Nenhuma informada'}</Item>
        <Item label="Medicamentos em uso">{anamnesis.medications?.uses ? anamnesis.medications.details : 'Não usa'}</Item>
        <Item label="Alergias">{anamnesis.allergies?.has ? anamnesis.allergies.details : 'Nenhuma informada'}</Item>
        <Item label="Gestante ou lactante">{pregnancyLabel(anamnesis.pregnancy) || NONE}</Item>
        <Item label="Tabagismo">{smokingLabel(anamnesis.smoking) || NONE}</Item>
        <div className="sm:col-span-2"><Item label="Cirurgias ou internações">{anamnesis.surgeries || NONE}</Item></div>
      </dl>

      <hr className="my-6 border-line" />

      <h3 className="text-base font-semibold text-ink">Histórico odontológico</h3>
      <dl className="mt-4 grid grid-cols-1 gap-x-8 gap-y-5 sm:grid-cols-3">
        <Item label="Última consulta">{lastVisitLabel(anamnesis.lastDentalVisit) || NONE}</Item>
        <Item label="Escovação">{brushingLabel(anamnesis.brushing) || NONE}</Item>
        <Item label="Fio dental">{flossingLabel(anamnesis.flossing) || NONE}</Item>
        <div className="sm:col-span-3"><Item label="Sintomas ou hábitos relatados">{symptoms.length ? symptoms.join('; ') : 'Nenhum informado'}</Item></div>
        {anamnesis.notes && <div className="sm:col-span-3"><Item label="Observações adicionais">{anamnesis.notes}</Item></div>}
      </dl>
    </Card>
  );
}
