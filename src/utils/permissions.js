export const ROLES = { ADMIN: 'admin', DENTIST: 'dentist', CLIENT: 'client' };

export const ROLE_LABELS = {
  admin: 'Administrador',
  dentist: 'Dentista',
  client: 'Cliente',
};

export const ROLE_HOME = {
  admin: '/admin',
  dentist: '/inicio',
  client: '/cliente',
};

// Prefixos de rota permitidos por cargo (o menu escondido NÃO substitui esta validação).
const ROLE_PATH_PREFIXES = {
  admin: ['/admin', '/configuracoes'],
  dentist: ['/inicio', '/pacientes', '/procedimentos', '/relatorios', '/configuracoes'],
  client: ['/cliente', '/configuracoes'],
};

export function getHomeForRole(role) {
  return ROLE_HOME[role] ?? '/login';
}

export function isPathAllowedForRole(pathname, role) {
  const prefixes = ROLE_PATH_PREFIXES[role] ?? [];
  return prefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

const startsWithAny = (...prefixes) => (path) => prefixes.some((p) => path === p || path.startsWith(`${p}/`));

// Itens do cabeçalho por cargo (seção 5.1). "match" define quando o item é marcado como ativo.
const NAVIGATION = {
  dentist: [
    { label: 'Início', to: '/inicio', match: (p) => p === '/inicio' },
    { label: 'Pacientes', to: '/pacientes', match: startsWithAny('/pacientes', '/relatorios') },
    { label: 'Procedimentos', to: '/procedimentos', match: startsWithAny('/procedimentos') },
    { label: 'Configuração', to: '/configuracoes', match: startsWithAny('/configuracoes') },
  ],
  client: [
    { label: 'Início', to: '/cliente', match: (p) => p === '/cliente' },
    { label: 'Meus relatórios', to: '/cliente/relatorios', match: startsWithAny('/cliente/relatorios') },
    { label: 'Configuração', to: '/configuracoes', match: startsWithAny('/configuracoes') },
  ],
  admin: [
    { label: 'Painel', to: '/admin', match: (p) => p === '/admin' },
    { label: 'Pacientes', to: '/admin/pacientes', match: startsWithAny('/admin/pacientes') },
    { label: 'Usuários', to: '/admin/usuarios', match: startsWithAny('/admin/usuarios') },
    { label: 'Relatórios', to: '/admin/relatorios', match: startsWithAny('/admin/relatorios') },
    { label: 'Configuração', to: '/configuracoes', match: startsWithAny('/configuracoes') },
  ],
};

export function getNavigationForRole(role) {
  return NAVIGATION[role] ?? [];
}

// Escopo do administrador: usuários da sua organização e clientes vinculados a ela.
export function isUserInAdminScope(admin, target, patients) {
  if (!admin || admin.role !== ROLES.ADMIN || !target) return false;
  if (target.role === ROLES.CLIENT) {
    const patient = patients.find((p) => p.id === target.patientId);
    return Boolean(patient?.organizationIds?.includes(admin.organizationId));
  }
  return target.organizationId === admin.organizationId;
}
