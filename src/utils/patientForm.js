import { isCpfShape, isValidEmail } from './validators.js';
import { todayIso } from './formatters.js';

export const EMPTY_PATIENT_VALUES = {
  name: '', email: '', cpf: '', phone: '', birthDate: '',
  chiefComplaint: '',
  medicalTreatment: '', medicalTreatmentDetails: '',
  conditions: [], otherConditions: '',
  medications: '', medicationsDetails: '',
  allergies: '', allergiesDetails: '',
  pregnancy: '', smoking: '', surgeries: '',
  lastDentalVisit: '', brushing: '', flossing: '',
  symptoms: [], notes: '',
};

// Registro salvo → valores do formulário (edição da anamnese).
export function anamnesisToValues(a) {
  if (!a) return { ...EMPTY_PATIENT_VALUES };
  return {
    ...EMPTY_PATIENT_VALUES,
    chiefComplaint: a.chiefComplaint ?? '',
    medicalTreatment: a.medicalTreatment?.active ? 'yes' : 'no',
    medicalTreatmentDetails: a.medicalTreatment?.details ?? '',
    conditions: a.conditions ?? [],
    otherConditions: a.otherConditions ?? '',
    medications: a.medications?.uses ? 'yes' : 'no',
    medicationsDetails: a.medications?.details ?? '',
    allergies: a.allergies?.has ? 'yes' : 'no',
    allergiesDetails: a.allergies?.details ?? '',
    pregnancy: a.pregnancy ?? '',
    smoking: a.smoking ?? '',
    surgeries: a.surgeries ?? '',
    lastDentalVisit: a.lastDentalVisit ?? '',
    brushing: a.brushing ?? '',
    flossing: a.flossing ?? '',
    symptoms: a.symptoms ?? [],
    notes: a.notes ?? '',
  };
}

// Perguntas críticas exigem resposta EXPLÍCITA (sem padrão "Não"): resposta em branco ≠ "não tem".
export function validateAnamnesisValues(v) {
  const e = {};
  if (!v.chiefComplaint?.trim()) e.chiefComplaint = 'Informe a queixa principal ou o motivo da consulta.';
  const yesNo = [
    ['medicalTreatment', 'medicalTreatmentDetails', 'Informe se o paciente está em tratamento médico.', 'Descreva o tratamento médico.'],
    ['medications', 'medicationsDetails', 'Informe se o paciente usa medicamentos.', 'Liste os medicamentos em uso.'],
    ['allergies', 'allergiesDetails', 'Informe se o paciente tem alergias.', 'Descreva as alergias.'],
  ];
  for (const [field, details, missing, needDetails] of yesNo) {
    if (v[field] !== 'yes' && v[field] !== 'no') e[field] = missing;
    else if (v[field] === 'yes' && !v[details]?.trim()) e[details] = needDetails;
  }
  if (!['yes', 'no', 'na'].includes(v.pregnancy)) e.pregnancy = 'Informe se o paciente está gestante ou lactante.';
  if (!['no', 'former', 'yes'].includes(v.smoking)) e.smoking = 'Informe o hábito de fumar.';
  return e;
}

export function validatePatientValues(v) {
  const e = {};
  if (!v.name?.trim()) e.name = 'Informe o nome completo.';
  if (!v.email?.trim()) e.email = 'Informe o e-mail.';
  else if (!isValidEmail(v.email)) e.email = 'Informe um e-mail válido.';
  if (!isCpfShape(v.cpf)) e.cpf = 'Informe um CPF com 11 dígitos.';
  if (v.birthDate && (v.birthDate > todayIso() || v.birthDate < '1900-01-01')) e.birthDate = 'Informe uma data de nascimento válida.';
  return { ...e, ...validateAnamnesisValues(v) };
}

// Formulário → registro de anamnese. Textos de detalhe só são guardados quando a resposta é "Sim".
export function buildAnamnesis(v, { filledAt, filledBy, updatedAt } = {}) {
  const t = (s) => (s ?? '').trim();
  return {
    filledAt: filledAt ?? todayIso(),
    ...(updatedAt ? { updatedAt } : {}),
    filledBy,
    chiefComplaint: t(v.chiefComplaint),
    medicalTreatment: { active: v.medicalTreatment === 'yes', details: v.medicalTreatment === 'yes' ? t(v.medicalTreatmentDetails) : '' },
    conditions: [...(v.conditions ?? [])],
    otherConditions: t(v.otherConditions),
    medications: { uses: v.medications === 'yes', details: v.medications === 'yes' ? t(v.medicationsDetails) : '' },
    allergies: { has: v.allergies === 'yes', details: v.allergies === 'yes' ? t(v.allergiesDetails) : '' },
    pregnancy: v.pregnancy,
    smoking: v.smoking,
    surgeries: t(v.surgeries),
    lastDentalVisit: v.lastDentalVisit || '',
    brushing: v.brushing || '',
    flossing: v.flossing || '',
    symptoms: [...(v.symptoms ?? [])],
    notes: t(v.notes),
  };
}
