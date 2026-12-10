// Anamnese odontológica: opções dos campos e utilitários de leitura.
// Os rótulos são o que o paciente RELATA; o sistema não interpreta nem classifica risco clínico.

export const CONDITIONS = [
  { value: 'diabetes', label: 'Diabetes' },
  { value: 'hypertension', label: 'Hipertensão (pressão alta)' },
  { value: 'heart', label: 'Problemas cardíacos' },
  { value: 'rheumatic', label: 'Febre reumática' },
  { value: 'bleeding', label: 'Distúrbios de coagulação ou sangramento' },
  { value: 'kidney', label: 'Problemas renais' },
  { value: 'liver', label: 'Problemas hepáticos ou hepatite' },
  { value: 'respiratory', label: 'Asma ou problemas respiratórios' },
  { value: 'thyroid', label: 'Problemas de tireoide' },
  { value: 'epilepsy', label: 'Epilepsia ou convulsões' },
  { value: 'osteoporosis', label: 'Osteoporose' },
];

export const SYMPTOMS = [
  { value: 'gumBleeding', label: 'Sangramento gengival' },
  { value: 'sensitivity', label: 'Sensibilidade nos dentes' },
  { value: 'bruxism', label: 'Ranger ou apertar os dentes (bruxismo)' },
  { value: 'jawPain', label: 'Dor ou estalos na mandíbula (ATM)' },
  { value: 'dryMouth', label: 'Boca seca' },
];

export const YES_NO = [
  { value: 'yes', label: 'Sim' },
  { value: 'no', label: 'Não' },
];

export const PREGNANCY = [
  { value: 'yes', label: 'Sim' },
  { value: 'no', label: 'Não' },
  { value: 'na', label: 'Não se aplica' },
];

export const SMOKING = [
  { value: 'no', label: 'Não fuma' },
  { value: 'former', label: 'Ex-fumante' },
  { value: 'yes', label: 'Fumante' },
];

export const LAST_VISIT = [
  { value: 'lt6', label: 'Há menos de 6 meses' },
  { value: '6to12', label: 'Entre 6 e 12 meses' },
  { value: 'gt12', label: 'Há mais de 1 ano' },
  { value: 'never', label: 'Nunca foi ou não lembra' },
];

export const BRUSHING = [
  { value: 'lt1', label: 'Menos de 1 vez ao dia' },
  { value: '1', label: '1 vez ao dia' },
  { value: '2', label: '2 vezes ao dia' },
  { value: '3plus', label: '3 ou mais vezes ao dia' },
];

export const FLOSSING = [
  { value: 'daily', label: 'Diariamente' },
  { value: 'sometimes', label: 'Às vezes' },
  { value: 'rarely', label: 'Raramente ou nunca' },
];

const labelOf = (list, value) => list.find((o) => o.value === value)?.label ?? '';
export const conditionLabel = (v) => labelOf(CONDITIONS, v);
export const symptomLabel = (v) => labelOf(SYMPTOMS, v);
export const pregnancyLabel = (v) => labelOf(PREGNANCY, v);
export const smokingLabel = (v) => labelOf(SMOKING, v);
export const lastVisitLabel = (v) => labelOf(LAST_VISIT, v);
export const brushingLabel = (v) => labelOf(BRUSHING, v);
export const flossingLabel = (v) => labelOf(FLOSSING, v);

// A anamnese é dado de saúde: fica POR ORGANIZAÇÃO (como os relatórios).
// Cada clínica só enxerga a anamnese que ela mesma registrou.
export function getAnamnesisFor(patient, organizationId) {
  return patient?.anamneses?.[organizationId] ?? null;
}

// "Pontos de atenção": apenas repete o que foi INFORMADO (alergias, condições, medicamentos...).
export function getAnamnesisAlerts(anamnesis) {
  if (!anamnesis) return [];
  const alerts = [];
  if (anamnesis.allergies?.has) alerts.push({ label: 'Alergias', value: anamnesis.allergies.details });
  const conditions = [
    ...(anamnesis.conditions ?? []).map(conditionLabel),
    ...(anamnesis.otherConditions ? [anamnesis.otherConditions] : []),
  ].filter(Boolean);
  if (conditions.length) alerts.push({ label: 'Condições de saúde', value: conditions.join('; ') });
  if (anamnesis.medications?.uses) alerts.push({ label: 'Medicamentos em uso', value: anamnesis.medications.details });
  if (anamnesis.medicalTreatment?.active) alerts.push({ label: 'Em tratamento médico', value: anamnesis.medicalTreatment.details });
  if (anamnesis.pregnancy === 'yes') alerts.push({ label: 'Gestante ou lactante', value: 'Sim' });
  return alerts;
}
