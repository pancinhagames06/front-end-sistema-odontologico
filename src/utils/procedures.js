export const PROCEDURE_STATUS = {
  in_progress: 'Em andamento',
  completed: 'Concluído',
};

export const CONTRACT_REQUIRED_MESSAGE = 'Confirme que o contrato foi assinado pelo paciente para continuar.';

// Mais recentes primeiro; em andamento antes dos concluídos.
export function sortProcedures(list) {
  return [...list].sort((a, b) =>
    (a.status === b.status ? 0 : a.status === 'in_progress' ? -1 : 1)
    || b.createdAt.localeCompare(a.createdAt)
    || b.id.localeCompare(a.id));
}

// Relatórios de um procedimento em ordem cronológica (linha do tempo do tratamento).
export function getProcedureReports(reports, procedureId) {
  return reports
    .filter((r) => r.procedureId === procedureId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id));
}
