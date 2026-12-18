export const dentists = [
  {
    id: 'dentist-01',
    name: 'Dra. Mariana Costa',
    cro: 'CRO-SP 123456',
    specialty: 'Clínica geral',
    organizationId: 'clinic-01',
  },
  {
    id: 'dentist-02',
    name: 'Dr. Rafael Mendes',
    cro: 'CRO-SP 654321',
    specialty: 'Ortodontia',
    organizationId: 'clinic-02',
  },
];

// Clínicas fictícias que utilizam o mesmo software. "name" = nome fantasia (exibido no sistema).
// CNPJs fictícios, mas válidos pelo cálculo da Receita Federal (o 2º é alfanumérico).
export const organizations = [
  {
    id: 'clinic-01',
    name: 'Clínica Sorriso Central',
    legalName: 'Clínica Sorriso Central Ltda.',
    cnpj: '47382915000172',
    email: 'contato@sorrisocentral.test',
    phone: '1133334444',
    createdAt: '2026-11-01',
  },
  {
    id: 'clinic-02',
    name: 'Instituto Odonto Vida',
    legalName: 'Instituto Odonto Vida S.A.',
    cnpj: 'OD7V1DA0000150',
    email: 'contato@odontovida.test',
    phone: '1144445555',
    createdAt: '2026-11-03',
  },
];
