import { useId, useMemo, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { Calendar, CircleCheck, ClipboardX, FileText, Pencil, PenLine, Plus, RotateCcw, Stethoscope } from 'lucide-react';
import { ContractStatus } from '../components/contracts/ContractSignature.jsx';
import { PatientIdentityCard } from '../components/patients/PatientIdentityCard.jsx';
import { ProcedureStatusBadge } from '../components/procedures/ProcedureListItem.jsx';
import { ReportListItem } from '../components/reports/ReportListItem.jsx';
import { Alert } from '../components/ui/Alert.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button, ButtonLink } from '../components/ui/Button.jsx';
import { BackLink } from '../components/ui/Breadcrumb.jsx';
import { Card } from '../components/ui/Card.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { FormField } from '../components/ui/FormField.jsx';
import { Input, Textarea } from '../components/ui/Input.jsx';
import { Modal } from '../components/ui/Modal.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useData } from '../hooks/useData.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import { formatDateLong } from '../utils/formatters.js';
import { getProcedureReports } from '../utils/procedures.js';
import {
  canDentistAddReportToProcedure,
  canDentistManageProcedure,
  canDentistViewProcedure,
  canDentistViewReport,
} from '../utils/reportAccess.js';

function EditProcedureModal({ procedure, onClose, onSubmit }) {
  const uid = useId();
  const [title, setTitle] = useState(procedure.title);
  const [description, setDescription] = useState(procedure.description ?? '');
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    const result = onSubmit({ title, description });
    if (result.ok) return;
    setErrors(result.errors ?? {});
    setFormError(result.error ?? '');
    if (result.errors?.title) document.getElementById(`${uid}-title`)?.focus();
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title="Editar procedimento"
      description="Paciente, responsável, data de início e assinatura do contrato não mudam."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form={`${uid}-form`}>Salvar alterações</Button>
        </>
      }
    >
      <form id={`${uid}-form`} onSubmit={handleSubmit} noValidate className="space-y-4">
        {formError && <Alert tone="error">{formError}</Alert>}
        <FormField id={`${uid}-title`} label="Nome do procedimento" error={errors.title}>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} />
        </FormField>
        <FormField id={`${uid}-description`} label="Descrição e plano de tratamento" optional>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={5} maxLength={3000} />
        </FormField>
      </form>
    </Modal>
  );
}

// Procedimento: dados, contrato assinado no início e a linha do tempo dos relatórios de acompanhamento.
export default function ProcedureDetailsPage() {
  const { procedureId } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const { procedures, patients, reports, dentists, updateProcedure, setProcedureStatus } = useData();
  const [editing, setEditing] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const procedure = procedures.find((p) => p.id === procedureId);
  const patient = patients.find((p) => p.id === procedure?.patientId);
  const allowed = canDentistViewProcedure(user, procedure, patient);
  usePageTitle(allowed ? procedure.title : 'Procedimento indisponível');

  const timeline = useMemo(
    () => (allowed ? getProcedureReports(reports, procedureId).filter((r) => canDentistViewReport(user, r, patient)) : []),
    [allowed, reports, procedureId, user, patient],
  );

  if (!allowed) {
    return (
      <Card>
        <EmptyState
          icon={ClipboardX}
          title="Procedimento não encontrado ou indisponível"
          description="Ele pode ter sido removido ou você não tem permissão para acessá-lo."
          action={<ButtonLink to="/procedimentos" variant="secondary">Ver procedimentos</ButtonLink>}
        />
      </Card>
    );
  }

  const canManage = canDentistManageProcedure(user, procedure, patient);
  const canAddReport = canDentistAddReportToProcedure(user, procedure, patient);
  const responsible = dentists.find((d) => d.id === procedure.dentistId);
  const completing = procedure.status === 'in_progress';
  const newReportPath = `/pacientes/${patient.id}/relatorios/novo?procedimento=${procedure.id}`;

  function handleEdit(values) {
    const result = updateProcedure(user, procedure.id, values);
    if (result.ok) {
      setEditing(false);
      setFeedback({ tone: 'success', text: 'Procedimento atualizado.' });
    }
    return result;
  }

  function handleStatus() {
    const result = setProcedureStatus(user, procedure.id, completing ? 'completed' : 'in_progress');
    setConfirmStatus(false);
    setFeedback(result.ok
      ? { tone: 'success', text: completing ? 'Procedimento concluído.' : 'Procedimento reaberto. Novos relatórios podem ser registrados.' }
      : { tone: 'error', text: result.error });
  }

  return (
    <>
      <BackLink to="/procedimentos">Procedimentos</BackLink>

      {location.state?.created && !feedback && (
        <Alert tone="success" title="Procedimento criado com o contrato assinado." className="mb-6">
          Registre os relatórios de cada acompanhamento por aqui.
        </Alert>
      )}
      {feedback && <Alert tone={feedback.tone} className="mb-6">{feedback.text}</Alert>}

      <header className="mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight text-ink sm:text-3xl">{procedure.title}</h1>
          <ProcedureStatusBadge status={procedure.status} />
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
          <span className="inline-flex items-center gap-1.5">
            <Calendar aria-hidden="true" className="size-4" />
            Iniciado em <time dateTime={procedure.createdAt}>{formatDateLong(procedure.createdAt)}</time>
          </span>
          {procedure.status === 'completed' && procedure.completedAt && (
            <span className="inline-flex items-center gap-1.5">
              <CircleCheck aria-hidden="true" className="size-4" />
              Concluído em <time dateTime={procedure.completedAt}>{formatDateLong(procedure.completedAt)}</time>
            </span>
          )}
          {responsible && (
            <span className="inline-flex items-center gap-1.5">
              <Stethoscope aria-hidden="true" className="size-4" />
              {responsible.name}
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <PenLine aria-hidden="true" className="size-4" />
            <ContractStatus contract={procedure.contract} />
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
          {canAddReport && (
            <ButtonLink to={newReportPath} size="sm">
              <Plus aria-hidden="true" className="size-4" />
              Novo relatório neste procedimento
            </ButtonLink>
          )}
          {canManage && (
            <>
              <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
                <Pencil aria-hidden="true" className="size-4" />
                Editar dados
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setConfirmStatus(true)}>
                {completing ? <CircleCheck aria-hidden="true" className="size-4" /> : <RotateCcw aria-hidden="true" className="size-4" />}
                {completing ? 'Concluir procedimento' : 'Reabrir procedimento'}
              </Button>
            </>
          )}
        </div>
        {!canManage && (
          <p className="mt-3 text-sm text-muted">Somente o dentista responsável pode editar, concluir ou reabrir este procedimento.</p>
        )}
      </header>

      <div className="space-y-6">
        <PatientIdentityCard patient={patient} />

        <Card as="section" aria-labelledby="procedure-plan">
          <h2 id="procedure-plan" className="text-lg font-semibold text-ink">Descrição e plano de tratamento</h2>
          {procedure.description ? (
            <p className="mt-2 max-w-prose leading-relaxed whitespace-pre-line text-ink">{procedure.description}</p>
          ) : (
            <p className="mt-2 text-muted">Nenhuma descrição registrada.</p>
          )}
        </Card>

        <Card as="section" aria-labelledby="procedure-reports">
          <div className="mb-4 flex items-center gap-3">
            <h2 id="procedure-reports" className="text-lg font-semibold text-ink">Relatórios de acompanhamento</h2>
            <Badge tone="neutral">{timeline.length}</Badge>
          </div>
          {timeline.length > 0 ? (
            <ol className="space-y-3">
              {timeline.map((report, index) => (
                <ReportListItem
                  key={report.id}
                  report={report}
                  label={`${index + 1}º acompanhamento · ${report.title}`}
                  to={`/relatorios/${report.id}`}
                  showSharing
                />
              ))}
            </ol>
          ) : (
            <EmptyState
              icon={FileText}
              title="Nenhum relatório neste procedimento"
              description={canAddReport ? 'Registre o primeiro acompanhamento deste tratamento.' : 'Este procedimento foi concluído sem relatórios.'}
              action={canAddReport ? <ButtonLink to={newReportPath}>Registrar primeiro relatório</ButtonLink> : undefined}
            />
          )}
          {procedure.status === 'completed' && (
            <p className="mt-4 text-sm text-muted">Procedimento concluído: novos relatórios não podem ser adicionados. Reabra para registrar outro acompanhamento.</p>
          )}
        </Card>
      </div>

      {editing && <EditProcedureModal procedure={procedure} onClose={() => setEditing(false)} onSubmit={handleEdit} />}

      <Modal
        open={confirmStatus}
        onClose={() => setConfirmStatus(false)}
        title={completing ? 'Concluir este procedimento?' : 'Reabrir este procedimento?'}
        description={completing
          ? 'Os relatórios continuam disponíveis, mas não será possível adicionar novos acompanhamentos até reabrir.'
          : 'O procedimento volta a aceitar novos relatórios de acompanhamento.'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmStatus(false)}>Cancelar</Button>
            <Button onClick={handleStatus}>{completing ? 'Concluir' : 'Reabrir'}</Button>
          </>
        }
      />
    </>
  );
}
