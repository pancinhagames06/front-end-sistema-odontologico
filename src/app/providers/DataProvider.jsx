import { useCallback, useMemo, useRef, useState } from 'react';
import { DataContext } from './contexts.js';
import { users as seedUsers } from '../../data/users.js';
import { patients as seedPatients } from '../../data/patients.js';
import { dentists as seedDentists, organizations } from '../../data/dentists.js';
import { reports as seedReports } from '../../data/reports.js';
import { procedures as seedProcedures } from '../../data/procedures.js';
import { sanitizeTeeth } from '../../data/teeth.js';
import { storage } from '../../utils/storage.js';
import { normalizeCpf, todayIso } from '../../utils/formatters.js';
import { isEmailTaken, validateUserForm } from '../../utils/validators.js';
import {
  canDentistAddReportToProcedure,
  canDentistCreateReportFor,
  canDentistEditReport,
  canDentistManageProcedure,
  canDentistViewPatient,
} from '../../utils/reportAccess.js';
import { CONTRACT_REQUIRED_MESSAGE } from '../../utils/procedures.js';
import { clearContractTemplates } from '../../utils/contractStore.js';
import { buildAnamnesis, validateAnamnesisValues, validatePatientValues } from '../../utils/patientForm.js';
import { isUserInAdminScope } from '../../utils/permissions.js';

export const DATA_STORAGE_KEY = 'odonto.data.v1';
export const SESSION_STORAGE_KEY = 'odonto.session';

const SAVE_ERROR = {
  ok: false,
  error: 'Não foi possível salvar as alterações neste navegador. Verifique o espaço disponível e tente novamente.',
};
const FORBIDDEN = { ok: false, error: 'Você não tem permissão para realizar esta ação.' };

const clone = (value) => JSON.parse(JSON.stringify(value));

function createSeed() {
  return clone({
    users: seedUsers,
    patients: seedPatients,
    dentists: seedDentists,
    reports: seedReports,
    procedures: seedProcedures,
  });
}

// Dados salvos por versões anteriores (sem procedimentos e sem contrato) continuam válidos:
// ganham a lista de procedimentos vazia e relatórios antigos ficam como "consulta avulsa" sem contrato registrado.
function migrate(stored) {
  return {
    ...stored,
    procedures: Array.isArray(stored.procedures) ? stored.procedures : [],
    reports: stored.reports.map((r) => ({ procedureId: null, contract: null, ...r })),
  };
}

function loadInitialState() {
  const stored = storage.get(DATA_STORAGE_KEY);
  const valid = stored && ['users', 'patients', 'dentists', 'reports'].every((k) => Array.isArray(stored[k]));
  return valid ? migrate(stored) : createSeed();
}

// Registro da assinatura: data de hoje + nome do PDF usado (se o dentista tiver enviado um).
function buildContract(templateName) {
  return { signed: true, signedAt: todayIso(), templateName: templateName ?? null };
}

// Procedimento escolhido no formulário de relatório: '' = consulta avulsa.
// Precisa ser do mesmo paciente e clínica e estar em andamento (ou ser o vínculo atual, na edição).
function resolveProcedureId(s, user, patient, rawId, currentId) {
  const procedureId = rawId || null;
  if (!procedureId || procedureId === currentId) return { ok: true, procedureId };
  const procedure = s.procedures.find((p) => p.id === procedureId);
  if (!procedure || procedure.patientId !== patient.id || !canDentistAddReportToProcedure(user, procedure, patient)) {
    return { ok: false, error: 'O procedimento escolhido não está disponível. Escolha outro ou registre como consulta avulsa.' };
  }
  return { ok: true, procedureId };
}

function nextId(prefix, items, pad = 2) {
  const max = items.reduce((highest, item) => {
    const n = Number(String(item.id).split('-').pop());
    return Number.isFinite(n) ? Math.max(highest, n) : highest;
  }, 0);
  return `${prefix}-${String(max + 1).padStart(pad, '0')}`;
}

/*
 * Camada de dados DEMONSTRATIVA: mocks + alterações locais em localStorage.
 * Cada ação revalida a permissão (simulando o que o servidor faria). Em produção,
 * isto é uma API com autenticação e autorização no servidor.
 */
export function DataProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const stateRef = useRef(state);

  const commit = useCallback((next) => {
    if (!storage.set(DATA_STORAGE_KEY, next)) return false;
    stateRef.current = next;
    setState(next);
    return true;
  }, []);

  // ---- Relatórios ----------------------------------------------------------------------------

  // O paciente vem da rota já validada; dentista e organização vêm SEMPRE da conta autenticada.
  // Todo relatório exige a confirmação de que o paciente assinou o contrato.
  const createReport = useCallback((user, patientId, values) => {
    const s = stateRef.current;
    const patient = s.patients.find((p) => p.id === patientId);
    if (!canDentistCreateReportFor(user, patient)) return FORBIDDEN;

    const title = values.title?.trim();
    const assessment = values.content?.trim();
    if (!title || !assessment) return { ok: false, error: 'Preencha o título e o conteúdo do relatório.' };
    if (values.contractSigned !== true) return { ok: false, error: CONTRACT_REQUIRED_MESSAGE };
    const link = resolveProcedureId(s, user, patient, values.procedureId, null);
    if (!link.ok) return link;

    const report = {
      id: nextId('report', s.reports, 3),
      title,
      category: link.procedureId ? 'Acompanhamento' : 'Atendimento',
      patientId: patient.id,
      dentistId: user.dentistId,
      organizationId: user.organizationId,
      procedureId: link.procedureId,
      createdAt: todayIso(),
      assessment,
      observations: '',
      selectedTeeth: sanitizeTeeth(values.selectedTeeth),
      sharedWithPatient: Boolean(values.sharedWithPatient),
      contract: buildContract(values.contractTemplateName),
    };
    return commit({ ...s, reports: [...s.reports, report] }) ? { ok: true, report } : SAVE_ERROR;
  }, [commit]);

  const setReportShared = useCallback((user, reportId, shared) => {
    const s = stateRef.current;
    const report = s.reports.find((r) => r.id === reportId);
    const patient = s.patients.find((p) => p.id === report?.patientId);
    if (!canDentistEditReport(user, report, patient)) return FORBIDDEN;
    const reports = s.reports.map((r) => (r.id === reportId ? { ...r, sharedWithPatient: Boolean(shared) } : r));
    return commit({ ...s, reports }) ? { ok: true } : SAVE_ERROR;
  }, [commit]);

  // Edita título, conteúdo, dentes e compartilhamento. Paciente, dentista, organização, id e data de
  // criação NUNCA vêm do formulário: são preservados do registro original.
  const updateReport = useCallback((user, reportId, values) => {
    const s = stateRef.current;
    const report = s.reports.find((r) => r.id === reportId);
    const patient = s.patients.find((p) => p.id === report?.patientId);
    if (!canDentistEditReport(user, report, patient)) return FORBIDDEN;

    const title = values.title?.trim();
    const assessment = values.content?.trim();
    if (!title || !assessment) return { ok: false, error: 'Preencha o título e o conteúdo do relatório.' };
    const link = resolveProcedureId(s, user, patient, values.procedureId, report.procedureId ?? null);
    if (!link.ok) return link;

    // O registro da assinatura (contract) nunca vem do formulário de edição: é preservado.
    const updated = {
      ...report,
      title,
      procedureId: link.procedureId,
      assessment,
      observations: values.observations?.trim() ?? '',
      selectedTeeth: sanitizeTeeth(values.selectedTeeth),
      sharedWithPatient: Boolean(values.sharedWithPatient),
      updatedAt: todayIso(),
    };
    const reports = s.reports.map((r) => (r.id === reportId ? updated : r));
    return commit({ ...s, reports }) ? { ok: true, report: updated } : SAVE_ERROR;
  }, [commit]);

  // ---- Procedimentos -------------------------------------------------------------------------

  // Criado pelo dentista para um paciente do seu escopo. O contrato é assinado ANTES de iniciar:
  // sem a confirmação da assinatura, o procedimento não é criado.
  const createProcedure = useCallback((user, patientId, values) => {
    const s = stateRef.current;
    const patient = s.patients.find((p) => p.id === patientId);
    if (!canDentistCreateReportFor(user, patient)) return FORBIDDEN;

    const errors = {};
    const title = values.title?.trim();
    if (!title) errors.title = 'Informe o nome do procedimento.';
    if (values.contractSigned !== true) errors.contractSigned = CONTRACT_REQUIRED_MESSAGE;
    if (Object.keys(errors).length) return { ok: false, errors };

    const procedure = {
      id: nextId('procedure', s.procedures),
      title,
      description: values.description?.trim() ?? '',
      patientId: patient.id,
      dentistId: user.dentistId,
      organizationId: user.organizationId,
      createdAt: todayIso(),
      status: 'in_progress',
      contract: buildContract(values.contractTemplateName),
    };
    return commit({ ...s, procedures: [...s.procedures, procedure] }) ? { ok: true, procedure } : SAVE_ERROR;
  }, [commit]);

  // Nome e descrição. Paciente, dentista, clínica, data e assinatura são preservados.
  const updateProcedure = useCallback((user, procedureId, values) => {
    const s = stateRef.current;
    const procedure = s.procedures.find((p) => p.id === procedureId);
    const patient = s.patients.find((p) => p.id === procedure?.patientId);
    if (!canDentistManageProcedure(user, procedure, patient)) return FORBIDDEN;
    const title = values.title?.trim();
    if (!title) return { ok: false, errors: { title: 'Informe o nome do procedimento.' } };
    const updated = { ...procedure, title, description: values.description?.trim() ?? '', updatedAt: todayIso() };
    const procedures = s.procedures.map((p) => (p.id === procedureId ? updated : p));
    return commit({ ...s, procedures }) ? { ok: true, procedure: updated } : SAVE_ERROR;
  }, [commit]);

  // Concluir encerra o procedimento para novos relatórios; reabrir volta a aceitá-los.
  const setProcedureStatus = useCallback((user, procedureId, status) => {
    const s = stateRef.current;
    const procedure = s.procedures.find((p) => p.id === procedureId);
    const patient = s.patients.find((p) => p.id === procedure?.patientId);
    if (!canDentistManageProcedure(user, procedure, patient)) return FORBIDDEN;
    if (status !== 'in_progress' && status !== 'completed') return { ok: false, error: 'Status inválido.' };
    const updated = { ...procedure, status, completedAt: status === 'completed' ? todayIso() : undefined };
    const procedures = s.procedures.map((p) => (p.id === procedureId ? updated : p));
    return commit({ ...s, procedures }) ? { ok: true, procedure: updated } : SAVE_ERROR;
  }, [commit]);

  // ---- Pacientes e anamnese ------------------------------------------------------------------

  // O paciente nasce vinculado à organização do dentista autenticado (nunca a outra). A anamnese
  // é guardada por organização. Este cadastro não cria login: contas de cliente são criadas pelo administrador.
  const createPatient = useCallback((user, values) => {
    const s = stateRef.current;
    if (user?.role !== 'dentist') return FORBIDDEN;
    const errors = validatePatientValues(values);
    const cpf = normalizeCpf(values.cpf);
    if (!errors.cpf) {
      const existing = s.patients.find((p) => normalizeCpf(p.cpf) === cpf);
      if (existing) {
        // Fora da clínica não se confirma quem é o paciente: mensagem genérica, sem dados.
        errors.cpf = existing.organizationIds?.includes(user.organizationId)
          ? 'Já existe um paciente com este CPF na sua clínica.'
          : 'Não foi possível cadastrar este CPF. Procure o administrador da sua clínica.';
      }
    }
    if (Object.keys(errors).length) return { ok: false, errors };

    const patient = {
      id: nextId('patient', s.patients),
      name: values.name.trim(),
      email: values.email.trim(),
      cpf,
      phone: values.phone?.trim() ?? '',
      birthDate: values.birthDate || '',
      organizationIds: [user.organizationId],
      anamneses: { [user.organizationId]: buildAnamnesis(values, { filledBy: user.dentistId }) },
    };
    return commit({ ...s, patients: [...s.patients, patient] }) ? { ok: true, patient } : SAVE_ERROR;
  }, [commit]);

  // Registra ou atualiza a anamnese da SUA clínica para um paciente dentro do escopo.
  const saveAnamnesis = useCallback((user, patientId, values) => {
    const s = stateRef.current;
    const patient = s.patients.find((p) => p.id === patientId);
    if (!canDentistViewPatient(user, patient)) return FORBIDDEN;
    const errors = validateAnamnesisValues(values);
    if (Object.keys(errors).length) return { ok: false, errors };
    const current = patient.anamneses?.[user.organizationId];
    const anamnesis = buildAnamnesis(values, {
      filledAt: current?.filledAt,
      filledBy: current?.filledBy ?? user.dentistId,
      updatedAt: current ? todayIso() : undefined,
    });
    const patients = s.patients.map((p) => (p.id === patientId
      ? { ...p, anamneses: { ...p.anamneses, [user.organizationId]: anamnesis } }
      : p));
    return commit({ ...s, patients }) ? { ok: true } : SAVE_ERROR;
  }, [commit]);

  // ---- Usuários ------------------------------------------------------------------------------

  // Atualização de campos da própria conta (nome, e-mail, senha, foto). Mantém registros vinculados em sincronia.
  const patchUser = useCallback((userId, patch) => {
    const s = stateRef.current;
    const target = s.users.find((u) => u.id === userId);
    if (!target) return { ok: false, error: 'Usuário não encontrado.' };
    if (patch.email !== undefined && isEmailTaken(s.users, patch.email, userId)) {
      return { ok: false, field: 'email', error: 'Este e-mail já está em uso.' };
    }
    const updated = { ...target, ...patch };
    const users = s.users.map((u) => (u.id === userId ? updated : u));
    const patients = target.role === 'client'
      ? s.patients.map((p) => (p.id === target.patientId ? { ...p, name: updated.name, email: updated.email } : p))
      : s.patients;
    const dentists = target.role === 'dentist'
      ? s.dentists.map((d) => (d.id === target.dentistId ? { ...d, name: updated.name } : d))
      : s.dentists;
    return commit({ ...s, users, patients, dentists }) ? { ok: true, user: updated } : SAVE_ERROR;
  }, [commit]);

  const createUser = useCallback((admin, values) => {
    const s = stateRef.current;
    if (admin?.role !== 'admin') return FORBIDDEN;
    const errors = validateUserForm(values, { isNew: true, users: s.users, patients: s.patients });
    if (!values.role) errors.role = 'Escolha o cargo.';
    if (Object.keys(errors).length) return { ok: false, errors };

    const base = {
      name: values.name.trim(),
      email: values.email.trim(),
      password: values.password,
      role: values.role,
      status: 'active',
    };
    let { users, patients, dentists } = s;
    if (values.role === 'dentist') {
      const id = nextId('dentist', s.dentists);
      users = [...users, { ...base, id, dentistId: id, organizationId: admin.organizationId }];
      dentists = [...dentists, { id, name: base.name, cro: values.cro.trim(), specialty: values.specialty.trim(), organizationId: admin.organizationId }];
    } else if (values.role === 'client') {
      const patientId = nextId('patient', s.patients);
      const id = nextId('client', s.users.filter((u) => u.role === 'client'));
      users = [...users, { ...base, id, patientId }];
      patients = [...patients, {
        id: patientId,
        name: base.name,
        email: base.email,
        cpf: normalizeCpf(values.cpf),
        phone: values.phone?.trim() ?? '',
        organizationIds: [admin.organizationId],
      }];
    } else {
      const id = nextId('admin', s.users.filter((u) => u.role === 'admin'));
      users = [...users, { ...base, id, organizationId: admin.organizationId }];
    }
    return commit({ ...s, users, patients, dentists }) ? { ok: true } : SAVE_ERROR;
  }, [commit]);

  const updateUser = useCallback((admin, userId, values) => {
    const s = stateRef.current;
    const target = s.users.find((u) => u.id === userId);
    if (!isUserInAdminScope(admin, target, s.patients)) return FORBIDDEN;
    const errors = validateUserForm({ ...values, role: target.role }, {
      isNew: false, users: s.users, patients: s.patients, editingUser: target,
    });
    if (Object.keys(errors).length) return { ok: false, errors };

    const name = values.name.trim();
    const email = values.email.trim();
    const users = s.users.map((u) => (u.id === userId ? { ...u, name, email } : u));
    const patients = target.role === 'client'
      ? s.patients.map((p) => (p.id === target.patientId
        ? { ...p, name, email, cpf: normalizeCpf(values.cpf), phone: values.phone?.trim() ?? '' }
        : p))
      : s.patients;
    const dentists = target.role === 'dentist'
      ? s.dentists.map((d) => (d.id === target.dentistId
        ? { ...d, name, cro: values.cro.trim(), specialty: values.specialty.trim() }
        : d))
      : s.dentists;
    return commit({ ...s, users, patients, dentists }) ? { ok: true } : SAVE_ERROR;
  }, [commit]);

  const setUserStatus = useCallback((admin, userId, status) => {
    const s = stateRef.current;
    const target = s.users.find((u) => u.id === userId);
    if (!isUserInAdminScope(admin, target, s.patients)) return FORBIDDEN;
    if (target.id === admin.id && status === 'inactive') {
      return { ok: false, error: 'Você não pode desativar a própria conta.' };
    }
    const users = s.users.map((u) => (u.id === userId ? { ...u, status } : u));
    return commit({ ...s, users }) ? { ok: true } : SAVE_ERROR;
  }, [commit]);

  // Restaura os dados fictícios originais (útil se uma senha de demonstração for alterada).
  const resetDemoData = useCallback(() => {
    const seed = createSeed();
    clearContractTemplates();
    storage.remove(DATA_STORAGE_KEY);
    storage.remove(SESSION_STORAGE_KEY);
    stateRef.current = seed;
    setState(seed);
  }, []);

  const value = useMemo(() => ({
    ...state,
    organizations,
    createPatient,
    saveAnamnesis,
    createReport,
    updateReport,
    setReportShared,
    createProcedure,
    updateProcedure,
    setProcedureStatus,
    patchUser,
    createUser,
    updateUser,
    setUserStatus,
    resetDemoData,
  }), [state, createPatient, saveAnamnesis, createReport, updateReport, setReportShared, createProcedure, updateProcedure, setProcedureStatus, patchUser, createUser, updateUser, setUserStatus, resetDemoData]);

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
