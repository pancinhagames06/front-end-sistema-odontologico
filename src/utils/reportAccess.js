// Regras de acesso aos relatórios (seções 9 e 16).
// ATENÇÃO: validação apenas demonstrativa no navegador. Em produção, a API e o banco
// devem impor estas regras no servidor em toda consulta e nunca confiar em IDs enviados pelo cliente.

// ---- Cliente / paciente ----------------------------------------------------------------------

export function getReportsForClient(reports, authenticatedUser) {
  return reports.filter(
    (report) =>
      report.patientId === authenticatedUser.patientId &&
      report.sharedWithPatient === true,
  );
}

export function canClientViewReport(report, authenticatedUser) {
  return Boolean(
    report &&
    report.patientId === authenticatedUser.patientId &&
    report.sharedWithPatient === true,
  );
}

// ---- Dentista / profissional -----------------------------------------------------------------

export function canDentistViewPatient(user, patient) {
  return Boolean(
    user?.role === 'dentist' &&
    patient &&
    patient.organizationIds?.includes(user.organizationId),
  );
}

export function canDentistCreateReportFor(user, patient) {
  return canDentistViewPatient(user, patient);
}

// O profissional consulta relatórios da própria organização, de pacientes dentro do seu escopo.
export function canDentistViewReport(user, report, patient) {
  return Boolean(
    user?.role === 'dentist' &&
    report &&
    report.organizationId === user.organizationId &&
    canDentistViewPatient(user, patient),
  );
}

// Edição: somente o dentista responsável pelo relatório, dentro do escopo da sua organização.
// Cliente e administrador nunca editam (validado também na rota e na camada de dados).
export function canDentistEditReport(user, report, patient) {
  return Boolean(
    canDentistViewReport(user, report, patient) &&
    report.dentistId === user.dentistId,
  );
}

export function getPatientsForDentist(patients, user) {
  return patients.filter((patient) => canDentistViewPatient(user, patient));
}

export function getReportsForPatientAsDentist(reports, patients, patientId, user) {
  const patient = patients.find((p) => p.id === patientId);
  return reports.filter(
    (report) => report.patientId === patientId && canDentistViewReport(user, report, patient),
  );
}

// ---- Procedimentos (dentista) ----------------------------------------------------------------

// Qualquer dentista da clínica consulta os procedimentos da clínica, de pacientes no seu escopo.
export function canDentistViewProcedure(user, procedure, patient) {
  return Boolean(
    user?.role === 'dentist' &&
    procedure &&
    procedure.organizationId === user.organizationId &&
    canDentistViewPatient(user, patient),
  );
}

// Editar dados, concluir e reabrir: somente o dentista responsável pelo procedimento.
export function canDentistManageProcedure(user, procedure, patient) {
  return Boolean(canDentistViewProcedure(user, procedure, patient) && procedure.dentistId === user.dentistId);
}

// Novos relatórios só entram em procedimentos em andamento da própria clínica.
export function canDentistAddReportToProcedure(user, procedure, patient) {
  return Boolean(canDentistViewProcedure(user, procedure, patient) && procedure.status === 'in_progress');
}

export function getProceduresForDentist(procedures, patients, user) {
  return procedures.filter((procedure) =>
    canDentistViewProcedure(user, procedure, patients.find((p) => p.id === procedure.patientId)));
}

export function getProceduresForPatientAsDentist(procedures, patients, patientId, user) {
  const patient = patients.find((p) => p.id === patientId);
  return procedures.filter((procedure) => procedure.patientId === patientId && canDentistViewProcedure(user, procedure, patient));
}

// ---- Administrador ---------------------------------------------------------------------------

export function canAdminViewReport(admin, report) {
  return Boolean(admin?.role === 'admin' && report && report.organizationId === admin.organizationId);
}

export function getReportsForAdmin(reports, admin) {
  return reports.filter((report) => canAdminViewReport(admin, report));
}

// ---- Ordenação -------------------------------------------------------------------------------

export function sortReportsByDateDesc(list) {
  return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id));
}
