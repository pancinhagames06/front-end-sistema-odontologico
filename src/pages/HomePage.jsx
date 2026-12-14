import { ButtonLink } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { usePageTitle } from '../hooks/usePageTitle.js';

function AccessCard({ eyebrow, title, text, to, action }) {
  return (
    <Card as="section" className="flex flex-col">
      <p className="text-xs font-semibold tracking-[0.14em] text-success uppercase">{eyebrow}</p>
      <h2 className="mt-3 text-xl font-semibold text-ink">{title}</h2>
      <p className="mt-2 flex-1 text-muted">{text}</p>
      <ButtonLink to={to} className="mt-6 w-full sm:w-auto sm:self-start">{action}</ButtonLink>
    </Card>
  );
}

// Página inicial do profissional (tela "Página inicial" do Figma).
export default function HomePage() {
  usePageTitle('Início');
  return (
    <>
      <PageHeader
        eyebrow="Página inicial"
        title="Bem-vindo ao seu espaço de cuidado."
        subtitle="Seus pacientes, procedimentos e as preferências do sistema, a um clique."
      />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <AccessCard
          eyebrow="Pacientes"
          title="Cuidado começa por aqui."
          text="Consulte e organize os cadastros, acesse os dados de contato e acompanhe o histórico de relatórios de cada paciente."
          to="/pacientes"
          action="Acessar pacientes"
        />
        <AccessCard
          eyebrow="Procedimentos"
          title="Tratamentos em etapas."
          text="Agrupe os relatórios de cada acompanhamento de um mesmo tratamento, com o contrato assinado no início."
          to="/procedimentos"
          action="Ver procedimentos"
        />
        <AccessCard
          eyebrow="Configuração"
          title="Tudo do seu jeito."
          text="Ajuste as preferências do sistema: dados da conta, contrato padrão, segurança do acesso e aparência da interface."
          to="/configuracoes"
          action="Abrir configurações"
        />
      </div>
      <p className="mt-10 text-sm text-muted">Mais organização. Mais atenção a cada paciente.</p>
    </>
  );
}
