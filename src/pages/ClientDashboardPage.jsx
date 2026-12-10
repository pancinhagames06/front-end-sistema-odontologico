import { useMemo } from 'react';
import { ButtonLink } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatDateLong, getFirstName } from '../utils/formatters.js';
import { getReportsForClient, sortReportsByDateDesc } from '../utils/reportAccess.js';

function ShortcutCard({ eyebrow, title, text, to, action }) {
  return (
    <Card as="section" className="flex flex-col">
      <p className="text-xs font-semibold tracking-[0.14em] text-success uppercase">{eyebrow}</p>
      <h2 className="mt-3 text-xl font-semibold text-ink">{title}</h2>
      <p className="mt-2 flex-1 text-muted">{text}</p>
      <ButtonLink to={to} className="mt-6 w-full sm:w-auto sm:self-start">{action}</ButtonLink>
    </Card>
  );
}

// Início do cliente: apenas dados do próprio paciente (nada administrativo ou de outros pacientes).
export default function ClientDashboardPage() {
  usePageTitle('Início');
  const { user } = useAuth();
  const { reports } = useData();
  const visible = useMemo(() => sortReportsByDateDesc(getReportsForClient(reports, user)), [reports, user]);
  const latest = visible[0];

  return (
    <>
      <PageHeader
        title={`Olá, ${getFirstName(user.name)}.`}
        subtitle="Acompanhe os relatórios dos seus atendimentos e os dados da sua conta."
      />
      <Card as="section" aria-labelledby="account-summary" tone="soft" className="mb-5">
        <h2 id="account-summary" className="text-lg font-semibold text-ink">Resumo da conta</h2>
        <dl className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <dt className="text-sm text-muted">Relatórios disponíveis</dt>
            <dd className="mt-1 text-2xl font-semibold text-ink">{visible.length}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">Relatório mais recente</dt>
            <dd className="mt-1 text-[15px] font-medium text-ink">
              {latest ? formatDateLong(latest.createdAt) : 'Nenhum relatório ainda'}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-sm text-muted">E-mail da conta</dt>
            <dd className="mt-1 text-[15px] font-medium break-words text-ink">{user.email}</dd>
          </div>
        </dl>
      </Card>
      <div className="grid gap-5 md:grid-cols-2">
        <ShortcutCard
          eyebrow="Relatórios"
          title="Seu histórico de cuidado."
          text="Leia os relatórios compartilhados com você pelos profissionais que o atendem."
          to="/cliente/relatorios"
          action="Meus relatórios"
        />
        <ShortcutCard
          eyebrow="Configuração"
          title="Tudo do seu jeito."
          text="Atualize e-mail, senha, foto de perfil e a aparência da interface."
          to="/configuracoes"
          action="Configurações"
        />
      </div>
    </>
  );
}
