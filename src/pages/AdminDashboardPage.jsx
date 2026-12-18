import { useMemo } from 'react';
import { ClipboardList, Stethoscope, Users } from 'lucide-react';
import { ReportListItem } from '../components/reports/ReportListItem.jsx';
import { ButtonLink } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { isUserInAdminScope } from '../utils/permissions.js';
import { formatCnpj } from '../utils/cnpj.js';
import { getReportsForAdmin, sortReportsByDateDesc } from '../utils/reportAccess.js';

function Stat({ icon: Icon, label, value }) {
  return (
    <Card className="flex items-center gap-4">
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-soft text-primary">
        <Icon aria-hidden="true" className="size-6" />
      </span>
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className="text-2xl font-semibold text-ink">{value}</p>
      </div>
    </Card>
  );
}

// Dashboard administrativo restrito à organização do administrador (escopo explícito).
export default function AdminDashboardPage() {
  usePageTitle('Painel administrativo');
  const { user } = useAuth();
  const { users, patients, reports, dentists, organizations } = useData();
  const organization = organizations.find((o) => o.id === user.organizationId);

  const stats = useMemo(() => ({
    dentists: dentists.filter((d) => d.organizationId === user.organizationId).length,
    patients: patients.filter((p) => p.organizationIds?.includes(user.organizationId)).length,
    reports: getReportsForAdmin(reports, user).length,
  }), [dentists, patients, reports, user]);
  const recent = useMemo(() => sortReportsByDateDesc(getReportsForAdmin(reports, user)).slice(0, 5), [reports, user]);

  return (
    <>
      <PageHeader
        title="Painel administrativo"
        subtitle={
          organization?.cnpj
            ? `Acompanhe os dados de ${organization.name} · CNPJ ${formatCnpj(organization.cnpj)}.`
            : `Acompanhe os dados de ${organization?.name ?? 'sua organização'}.`
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat icon={Stethoscope} label="Dentistas" value={stats.dentists} />
        <Stat icon={Users} label="Pacientes" value={stats.patients} />
        <Stat icon={ClipboardList} label="Relatórios" value={stats.reports} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card as="section" aria-labelledby="recent-title">
          <h2 id="recent-title" className="mb-4 text-lg font-semibold text-ink">Relatórios recentes</h2>
          {recent.length > 0 ? (
            <ul className="space-y-3">
              {recent.map((report) => {
                const patient = patients.find((p) => p.id === report.patientId);
                const dentist = dentists.find((d) => d.id === report.dentistId);
                return (
                  <ReportListItem
                    key={report.id}
                    report={report}
                    patient={patient}
                    to="/admin/relatorios"
                    dentist={dentist}
                    showDentist
                  />
                );
              })}
            </ul>
          ) : (
            <EmptyState icon={ClipboardList} title="Nenhum relatório ainda" description="Os relatórios da organização aparecerão aqui." />
          )}
        </Card>

        <Card as="section" aria-labelledby="shortcuts-title" tone="soft" className="h-fit">
          <h2 id="shortcuts-title" className="text-lg font-semibold text-ink">Gerenciar</h2>
          <p className="mt-1 text-sm text-muted">{users.filter((u) => u.status !== 'inactive' && isUserInAdminScope(user, u, patients)).length} contas ativas na organização.</p>
          <div className="mt-4 flex flex-col gap-3">
            <ButtonLink to="/admin/usuarios">Gerenciar usuários</ButtonLink>
            <ButtonLink to="/admin/relatorios" variant="secondary">Ver relatórios</ButtonLink>
          </div>
        </Card>
      </div>
    </>
  );
}
