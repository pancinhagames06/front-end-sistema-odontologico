import { Card } from '../ui/Card.jsx';
import { CheckboxGroup, RadioGroup } from '../ui/ChoiceGroup.jsx';
import { FormField } from '../ui/FormField.jsx';
import { Select, Textarea, Input } from '../ui/Input.jsx';
import {
  BRUSHING, CONDITIONS, FLOSSING, LAST_VISIT, PREGNANCY, SMOKING, SYMPTOMS, YES_NO,
} from '../../data/anamnesis.js';

// Perguntas de "Sim" abrem um campo para detalhar. "uid" prefixa ids/nomes (foco ao validar).
function YesNoWithDetails({ uid, field, detailsField, legend, detailsLabel, values, errors, set }) {
  return (
    <div className="space-y-3">
      <RadioGroup
        id={`${uid}-${field}`}
        name={`${uid}-${field}`}
        legend={legend}
        options={YES_NO}
        value={values[field]}
        onChange={(v) => set(field, v)}
        error={errors[field]}
      />
      {values[field] === 'yes' && (
        <FormField id={`${uid}-${detailsField}`} label={detailsLabel} error={errors[detailsField]}>
          <Textarea
            value={values[detailsField]}
            onChange={(e) => set(detailsField, e.target.value)}
            rows={2}
            maxLength={500}
          />
        </FormField>
      )}
    </div>
  );
}

// Anamnese em dois blocos: (1) queixa e histórico de saúde, (2) histórico odontológico.
export function AnamnesisFields({ uid, values, errors, set }) {
  const shared = { uid, values, errors, set };
  return (
    <>
      <Card as="section" aria-labelledby={`${uid}-health-title`} className="space-y-6">
        <div>
          <h2 id={`${uid}-health-title`} className="text-lg font-semibold text-ink">Anamnese: queixa e histórico de saúde</h2>
          <p className="mt-1 text-sm text-muted">Informações relatadas pelo paciente. Responda todas as perguntas obrigatórias.</p>
        </div>

        <FormField id={`${uid}-chiefComplaint`} label="Queixa principal ou motivo da consulta" error={errors.chiefComplaint}>
          <Textarea
            value={values.chiefComplaint}
            onChange={(e) => set('chiefComplaint', e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="Ex.: dor ao mastigar no lado direito há duas semanas"
          />
        </FormField>

        <YesNoWithDetails {...shared} field="medicalTreatment" detailsField="medicalTreatmentDetails"
          legend="Está em tratamento médico?" detailsLabel="Qual tratamento?" />

        <CheckboxGroup
          id={`${uid}-conditions`}
          legend="Possui alguma destas condições?"
          hint="Marque todas que se aplicam. Sem marcações, nenhuma condição foi informada."
          options={CONDITIONS}
          value={values.conditions}
          onChange={(v) => set('conditions', v)}
        />
        <FormField id={`${uid}-otherConditions`} label="Outras condições de saúde" optional>
          <Input value={values.otherConditions} onChange={(e) => set('otherConditions', e.target.value)} maxLength={300} />
        </FormField>

        <YesNoWithDetails {...shared} field="medications" detailsField="medicationsDetails"
          legend="Usa algum medicamento?" detailsLabel="Quais medicamentos (e doses, se souber)?" />

        <YesNoWithDetails {...shared} field="allergies" detailsField="allergiesDetails"
          legend="Tem alergias (medicamentos, anestésicos, látex, alimentos...)?" detailsLabel="A quais substâncias?" />

        <RadioGroup
          id={`${uid}-pregnancy`}
          name={`${uid}-pregnancy`}
          legend="Está gestante ou lactante?"
          options={PREGNANCY}
          value={values.pregnancy}
          onChange={(v) => set('pregnancy', v)}
          error={errors.pregnancy}
        />

        <RadioGroup
          id={`${uid}-smoking`}
          name={`${uid}-smoking`}
          legend="Fuma?"
          options={SMOKING}
          value={values.smoking}
          onChange={(v) => set('smoking', v)}
          error={errors.smoking}
        />

        <FormField id={`${uid}-surgeries`} label="Cirurgias ou internações anteriores" optional>
          <Textarea value={values.surgeries} onChange={(e) => set('surgeries', e.target.value)} rows={2} maxLength={500} />
        </FormField>
      </Card>

      <Card as="section" aria-labelledby={`${uid}-dental-title`} className="space-y-6">
        <div>
          <h2 id={`${uid}-dental-title`} className="text-lg font-semibold text-ink">Anamnese: histórico odontológico</h2>
          <p className="mt-1 text-sm text-muted">Hábitos de higiene e sintomas relatados. Todos opcionais.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <FormField id={`${uid}-lastDentalVisit`} label="Última consulta odontológica">
            <Select value={values.lastDentalVisit} onChange={(e) => set('lastDentalVisit', e.target.value)}>
              <option value="">Não informado</option>
              {LAST_VISIT.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          </FormField>
          <FormField id={`${uid}-brushing`} label="Escovação">
            <Select value={values.brushing} onChange={(e) => set('brushing', e.target.value)}>
              <option value="">Não informado</option>
              {BRUSHING.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          </FormField>
          <FormField id={`${uid}-flossing`} label="Fio dental">
            <Select value={values.flossing} onChange={(e) => set('flossing', e.target.value)}>
              <option value="">Não informado</option>
              {FLOSSING.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          </FormField>
        </div>

        <CheckboxGroup
          id={`${uid}-symptoms`}
          legend="Sintomas ou hábitos relatados"
          options={SYMPTOMS}
          value={values.symptoms}
          onChange={(v) => set('symptoms', v)}
        />

        <FormField id={`${uid}-notes`} label="Observações adicionais" optional>
          <Textarea value={values.notes} onChange={(e) => set('notes', e.target.value)} rows={3} maxLength={1000} />
        </FormField>
      </Card>
    </>
  );
}
