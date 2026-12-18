import { useMemo, useState } from 'react';
import { SearchX, Users } from 'lucide-react';
import { PatientListItem, PatientSearch } from '../components/patients/PatientSearch.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { searchPatients } from '../utils/patientSearch.js';
import { getPatientsForDentist } from '../utils/reportAccess.js';

export default function PatientsPage() {
  usePageTitle('Pacientes');
  const { user } = useAuth();
  const { patients } = useData();
  const [query, setQuery] = useState('');

  // Somente pacientes dentro do escopo autorizado do profissional.
  const scoped = useMemo(() => getPatientsForDentist(patients, user), [patients, user]);
  const results = useMemo(() => searchPatients(scoped, query), [scoped, query]);
  const searching = query.trim().length > 0;

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Início', to: '/inicio' }, { label: 'Pacientes' }]}
        title="Encontre seu paciente"
        subtitle="Pesquise para acessar os dados, a anamnese e os relatórios. O cadastro é feito pela recepção."
      />

      <div className="space-y-8">
        <PatientSearch initialQuery={query} onSearch={setQuery} />

        <section aria-labelledby="registered-title">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <h2 id="registered-title" className="text-lg font-semibold text-ink">Pacientes cadastrados</h2>
            <Badge tone="neutral" aria-live="polite">{results.length}</Badge>
            {searching && (
              <Button variant="ghost" size="sm" onClick={() => setQuery('')}>Limpar busca</Button>
            )}
          </div>

          {results.length > 0 ? (
            <ul className="space-y-3">
              {results.map((patient) => <PatientListItem key={patient.id} patient={patient} />)}
            </ul>
          ) : (
            <Card>
              {searching ? (
                <EmptyState
                  icon={SearchX}
                  title="Nenhum paciente encontrado"
                  description="Confira se o nome, o e-mail ou o CPF foram digitados corretamente e tente novamente."
                  action={<Button variant="secondary" onClick={() => setQuery('')}>Ver todos os pacientes</Button>}
                />
              ) : (
                <EmptyState
                  icon={Users}
                  title="Nenhum paciente cadastrado"
                  description="Os pacientes são cadastrados pela recepção (administrador da clínica) e aparecem aqui."
                />
              )}
            </Card>
          )}
        </section>
      </div>
    </>
  );
}
