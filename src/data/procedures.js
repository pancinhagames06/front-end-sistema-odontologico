// Procedimentos: tratamentos com vários acompanhamentos (relatórios) do mesmo paciente.
// O contrato é assinado pelo paciente ANTES do início, na criação do procedimento.
// status: 'in_progress' (aceita novos relatórios) | 'completed' (encerrado).
export const procedures = [
  {
    id: 'procedure-01',
    title: 'Clareamento dental supervisionado',
    description:
      'Clareamento em consultório com sessões de acompanhamento para avaliar sensibilidade e evolução da cor.',
    patientId: 'patient-01',
    dentistId: 'dentist-01',
    organizationId: 'clinic-01',
    createdAt: '2026-11-09',
    status: 'in_progress',
    contract: { signed: true, signedAt: '2026-11-09', templateName: 'contrato-padrao.pdf' },
  },
];
