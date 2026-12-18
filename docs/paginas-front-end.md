# Documentação das páginas — Front-end

Sistema Odontológico (TCC) · versão de demonstração `0.1.0`

Este documento descreve as páginas do front-end que já estão implementadas: rota, perfil de acesso, objetivo,
conteúdo, ações, validações e estados de tela. Back-end e API não fazem parte deste escopo.

---

## 1. Visão geral

| Item | Descrição |
|---|---|
| Tecnologias | React 19, React Router 7, Tailwind CSS 4, ícones Lucide, Vite 6 |
| Dados | Fictícios (`src/data/`), com alterações salvas no `localStorage` do navegador; o PDF do contrato padrão fica no `IndexedDB` |
| Perfis | **Dentista**, **Cliente** (paciente) e **Administrador** |
| Total de páginas | 23 arquivos em `src/pages/` |
| Carregamento | Todas as páginas são carregadas sob demanda (`lazy`), com estado de carregamento enquanto abrem |

### 1.1 Estrutura comum às páginas autenticadas

Todas as páginas, exceto o Login e o Cadastro de clínica, são exibidas dentro do `AppLayout`:

- **Cabeçalho escuro fixo** (`AppHeader`): ícone de dente à esquerda (leva ao início do perfil) e menu à direita.
  Em telas pequenas, o menu vira um botão que abre o `MobileMenu` (fecha com Esc ou ao navegar).
- **Conteúdo central** com largura máxima e link de acessibilidade "Ir para o conteúdo".
- **Rodapé**: "Ambiente de demonstração. Todos os dados exibidos são fictícios."
- Ao trocar de página, a tela volta ao topo e o foco vai para o conteúdo (leitores de tela).
- O título da aba do navegador é definido por página (`usePageTitle`).

**Itens de menu por perfil**

| Dentista | Cliente | Administrador |
|---|---|---|
| Início | Início | Painel |
| Pacientes | Meus relatórios | Usuários |
| Procedimentos | Configuração | Relatórios |
| Configuração · Sair | Sair | Configuração · Sair |

### 1.2 Proteção de rotas

Definida em `src/app/guards.jsx` e `src/utils/permissions.js`:

- `PublicOnly` — o Login e o Cadastro de clínica só são acessíveis sem sessão. Quem já está logado é redirecionado para o início do seu perfil
  (ou para a página que tentou abrir antes do login, se ela for permitida ao seu cargo).
- `RequireAuth` — sem sessão, redireciona para `/login` guardando a rota pretendida.
- `RequireRole` — valida o cargo **na rota** (esconder o link do menu não basta). Cargo sem permissão vê a página
  *Acesso negado*.
- `/` redireciona para o início do perfil: Dentista → `/inicio`, Cliente → `/cliente`, Administrador → `/admin`.
- Além do cargo, cada página de paciente/relatório valida o **vínculo** (clínica, paciente, compartilhamento) antes de
  exibir qualquer dado.

---

## 2. Mapa de rotas

| Rota | Página | Perfil |
|---|---|---|
| `/login` | Login | Visitante |
| `/cadastro-clinica` | Cadastro de clínica | Visitante |
| `/inicio` | Início do dentista | Dentista |
| `/pacientes` | Pacientes | Dentista |
| `/pacientes/:patientId` | Dados do cliente | Dentista |
| `/pacientes/:patientId/anamnese` | Registrar / atualizar anamnese | Dentista |
| `/pacientes/:patientId/relatorios` | Relatórios do cliente | Dentista |
| `/pacientes/:patientId/relatorios/novo` | Novo relatório (aceita `?procedimento=<id>`) | Dentista |
| `/pacientes/:patientId/procedimentos/novo` | Novo procedimento | Dentista |
| `/procedimentos` | Procedimentos | Dentista |
| `/procedimentos/:procedureId` | Detalhes do procedimento | Dentista |
| `/relatorios/:reportId` | Leitura do relatório | Dentista |
| `/relatorios/:reportId/editar` | Editar relatório | Dentista (responsável) |
| `/cliente` | Início do cliente | Cliente |
| `/cliente/relatorios` | Meus relatórios | Cliente |
| `/cliente/relatorios/:reportId` | Leitura do relatório (cliente) | Cliente |
| `/admin` | Painel administrativo | Administrador |
| `/admin/pacientes` | Pacientes (recepção) | Administrador |
| `/admin/usuarios` | Usuários | Administrador |
| `/admin/relatorios` | Relatórios (administrativo) | Administrador |
| `/configuracoes` | Configurações | Todos os perfis logados |
| `*` (qualquer outra) | Página não encontrada | Todos os perfis logados |
| — | Acesso negado | Exibida pelo `RequireRole` |

---

## 3. Página pública

### 3.1 Login — `/login`

**Arquivo:** `src/pages/LoginPage.jsx` · **Título da aba:** Entrar

**Objetivo:** autenticar o usuário e enviá-lo à área do seu perfil.

**Conteúdo**
- Ícone do sistema, título "Bem-vindo ao seu espaço de cuidado." e subtítulo.
- Formulário com **E-mail** e **Senha** (botão para exibir/ocultar a senha) e botão **Entrar**.
- Link **Esqueci minha senha**, que abre um modal.
- Painel recolhível **Contas de demonstração**: lista as contas fictícias com botão **Usar** (preenche o formulário)
  e o link **Restaurar dados de demonstração** (apaga as alterações locais e a sessão).

**Validações e mensagens**
| Situação | Mensagem |
|---|---|
| E-mail vazio | Informe seu e-mail. |
| E-mail inválido | Informe um e-mail válido. |
| Senha vazia | Informe sua senha. |
| E-mail ou senha errados | E-mail ou senha incorretos. |
| Conta desativada | Esta conta está desativada. Procure o administrador da sua clínica. |

O foco vai para o primeiro campo com erro.

**Modal "Esqueci minha senha"**: pede o e-mail, valida o formato e mostra a confirmação "Solicitação registrada".
É um fluxo demonstrativo: nenhum e-mail é enviado.

- Link **Cadastre sua clínica** (abaixo do formulário) → `/cadastro-clinica`.
- Vindo do cadastro de clínica, mostra o aviso **"Clínica cadastrada"** e já preenche o e-mail do administrador.

**Após o login:** o redirecionamento por cargo é feito automaticamente pela rota pública.

### 3.2 Cadastro de clínica — `/cadastro-clinica`

**Arquivo:** `src/pages/CompanySignupPage.jsx` · **Título da aba:** Cadastrar clínica · **Backend:** `POST /api/v1/companies`

**Objetivo:** uma clínica nova se cadastra sozinha e cria a conta do seu primeiro administrador.

**Conteúdo**
- **Dados da clínica**: Razão social (até 150), Nome fantasia (até 120, é o nome exibido no sistema), **CNPJ**,
  Telefone (opcional) e E-mail da clínica.
- **Administrador da clínica**: Nome completo, E-mail de acesso (login), Senha e Confirmar senha, com a lista de
  requisitos da senha atualizada enquanto se digita.
- Link *Já tem conta? Entrar*.

**CNPJ**
- Aceita o formato **numérico** e o **alfanumérico** (Receita Federal, desde julho de 2026): 12 posições com
  números e letras + 2 dígitos verificadores numéricos.
- Máscara automática `AA.AAA.AAA/AAAA-00`, com letras convertidas para maiúsculas; letras não entram nos dígitos
  finais.
- Ícone verde quando os dígitos verificadores conferem (também anunciado para leitores de tela).
- Validação pelo cálculo oficial (módulo 11, valor ASCII − 48), igual no front (`src/utils/cnpj.js`) e no backend.

**Validações e mensagens**
| Situação | Mensagem |
|---|---|
| CNPJ vazio | Informe o CNPJ. |
| CNPJ com dígito errado ou formato inválido | CNPJ inválido. Confira os números e os dígitos verificadores. |
| CNPJ já cadastrado | Já existe uma clínica cadastrada com este CNPJ. |
| E-mail do administrador em uso | Este e-mail já está em uso. |
| Senha fora da regra | A senha deve ter pelo menos 8 caracteres. / … uma letra. / … um número. |
| Confirmação diferente | As senhas não conferem. |
| Telefone incompleto | Informe o telefone com DDD (10 ou 11 dígitos). |

As chaves dos erros seguem o contrato da API (`company.cnpj`, `admin.email`…), para a integração com o backend.

**Após cadastrar:** volta ao Login com o aviso "Clínica cadastrada" e o e-mail preenchido. O administrador entra
e vê o painel da clínica nova (sem dentistas, pacientes ou relatórios) e só os usuários dela.

> Nesta versão do front, o cadastro usa a camada de dados demonstrativa (navegador). O backend já implementa o
> mesmo contrato; a troca acontece na etapa de integração.

---

## 4. Páginas do Dentista

> Escopo: o dentista só vê pacientes vinculados à **sua clínica** e relatórios **da sua clínica**.

### 4.1 Início — `/inicio`

**Arquivo:** `src/pages/HomePage.jsx` · **Título:** Início

**Objetivo:** ponto de partida do profissional.

**Conteúdo:** cabeçalho "Bem-vindo ao seu espaço de cuidado." e três cartões de acesso:
- **Pacientes** — "Cuidado começa por aqui." → botão *Acessar pacientes* (`/pacientes`).
- **Procedimentos** — "Tratamentos em etapas." → botão *Ver procedimentos* (`/procedimentos`).
- **Configuração** — "Tudo do seu jeito." → botão *Abrir configurações* (`/configuracoes`).

### 4.2 Pacientes — `/pacientes`

**Arquivo:** `src/pages/PatientsPage.jsx` · **Título:** Pacientes

**Objetivo:** encontrar um paciente e acessar seus dados.

**Conteúdo**
- Trilha de navegação (Início › Pacientes) e título "Encontre seu paciente". O dentista **não cadastra** pacientes: o
  cadastro é feito pela recepção (administrador) em 6.4, antes da consulta.
- Cartão **Buscar paciente**: busca por nome, e-mail ou CPF (com ou sem pontuação; sem diferenciar acentos e
  maiúsculas).
- Lista **Pacientes cadastrados** com contador e botão *Limpar busca* quando há busca ativa. Cada item leva aos dados
  do paciente.

**Estados vazios**
- Busca sem resultado: "Nenhum paciente encontrado" + botão *Ver todos os pacientes*.
- Clínica sem pacientes: "Nenhum paciente cadastrado", explicando que a recepção faz o cadastro.

### 4.3 Campos da anamnese

O dentista não cadastra mais pacientes (D20): quem cadastra é a recepção (6.4). Esta seção descreve os campos da
anamnese, que o dentista registra na tela 4.5 na primeira consulta.

**Seções**
1. **Anamnese: queixa e histórico de saúde** — queixa principal; está em tratamento médico? (com detalhes);
   condições de saúde (múltipla escolha) e outras condições; usa medicamentos? (com detalhes); tem alergias? (com
   detalhes); gestante ou lactante?; fuma?; cirurgias ou internações anteriores.
2. **Anamnese: histórico odontológico** — última consulta, escovação, fio dental, sintomas ou hábitos relatados e
   observações adicionais.

**Regras**
- As perguntas críticas (tratamento, medicamentos, alergias, gestação, tabagismo) **não têm resposta padrão**: deixar
  em branco não equivale a "não". Quando a resposta é "Sim", o campo de detalhes passa a ser obrigatório.
- Erros: alerta "Não foi possível salvar" com a quantidade de campos destacados; foco no primeiro campo com erro.
- **Cancelar** com dados preenchidos abre a confirmação "Descartar as informações?".

### 4.4 Dados do cliente — `/pacientes/:patientId`

**Arquivo:** `src/pages/PatientDetailsPage.jsx` · **Título:** Dados do cliente

**Objetivo:** reunir contato, anamnese e acesso aos relatórios do paciente.

**Conteúdo**
- Trilha (Pacientes › Dados do cliente).
- **Informações pessoais**: nome, e-mail, CPF formatado, telefone e data de nascimento com idade. Somente leitura:
  só o próprio paciente altera esses dados, pela conta dele.
- **Anamnese** (somente a registrada pela clínica do dentista):
  - Bloco **Pontos de atenção informados pelo paciente** em destaque (alergias, condições, medicamentos, tratamento,
    gestação).
  - Histórico completo de saúde e odontológico.
  - Sem anamnese na clínica: "Anamnese não registrada", com acesso para registrá-la.
- Cartão **Procedimentos**: procedimentos do paciente na clínica (status, início, nº de relatórios) e botão
  *Novo procedimento*.
- Cartão **Relatórios deste cliente** → botão *Acessar relatórios*.

**Aviso de retorno:** "Anamnese salva com sucesso."

**Sem permissão ou paciente inexistente:** "Paciente não encontrado ou indisponível" + botão *Buscar pacientes*
(a mesma mensagem é usada em todas as páginas de paciente, para não revelar se o registro existe).

### 4.5 Registrar / atualizar anamnese — `/pacientes/:patientId/anamnese`

**Arquivo:** `src/pages/PatientAnamnesisPage.jsx` (usa `PatientForm` em modo `anamnesis`) · **Título:** Anamnese

**Objetivo:** registrar ou atualizar a anamnese **da clínica do dentista** para um paciente já cadastrado.

**Conteúdo:** trilha (Pacientes › Dados do cliente › Anamnese); título *Registrar anamnese* ou *Atualizar anamnese*
(se já existir); cartão de identificação do paciente; as duas seções de anamnese descritas em 4.3, já preenchidas
quando houver registro anterior. Paciente recém-cadastrado pela recepção chega sem anamnese ("Anamnese não
registrada" em 4.4).

**Regras:** as da seção 4.3. A anamnese é dado de saúde e fica restrita aos dentistas da clínica
(administrador e cliente não acessam).

**Após salvar:** volta para *Dados do cliente* com "Anamnese salva com sucesso."

### 4.6 Relatórios do cliente — `/pacientes/:patientId/relatorios`

**Arquivo:** `src/pages/PatientReportsPage.jsx` · **Título:** Relatórios do cliente

**Objetivo:** histórico de relatórios do paciente na clínica.

**Conteúdo**
- Trilha (Dados do cliente › Relatórios), subtítulo "Um histórico de cuidado, sempre organizado."
- Cartão de identificação do paciente e botão **Novo relatório**.
- Lista **Relatórios salvos** com contador, do mais recente ao mais antigo. Cada item mostra o selo do procedimento ao
  qual pertence (ou *Consulta avulsa*) e se ainda não foi compartilhado com o paciente. Cada item abre a leitura.

**Estado vazio:** "Nenhum relatório registrado" + botão *Criar primeiro relatório*.

### 4.7 Novo relatório — `/pacientes/:patientId/relatorios/novo`

**Arquivo:** `src/pages/CreateReportPage.jsx` (usa `ReportForm`) · **Título:** Novo relatório

**Objetivo:** registrar as informações de um atendimento.

**Conteúdo**
- Link de volta para *Relatórios do cliente* (ou para o procedimento, quando aberto a partir dele), título e cartão de
  identificação do paciente.
- **Tipo de atendimento**: campo *Procedimento* com a opção padrão **Consulta avulsa (sem procedimento)** e os
  procedimentos **em andamento** do paciente na clínica. Assim o dentista agrupa o relatório em um tratamento ou registra
  uma consulta de rotina sem agrupar. Sem procedimentos em andamento, o campo é substituído por um aviso com o link
  *Criar um procedimento*. Com `?procedimento=<id>` na rota, o procedimento já vem selecionado.
- **Dente do relatório** (padrão FDI, 32 dentes):
  - **Odontograma** clicável para selecionar um ou mais dentes, com barra mostrando a seleção atual.
  - **Identificação dos dentes**: seleção pelos quadrantes/identificadores, como alternativa ao desenho.
  - Em telas grandes, o odontograma fica à esquerda (fixo na rolagem) e a identificação à direita.
- **Dados do relatório**: Título (até 120 caracteres), Conteúdo (até 5.000 caracteres) e a caixa
  **Compartilhar com o paciente** (marcada por padrão).
- **Contrato do paciente** (obrigatório — ver seção 8): mostra o contrato padrão do dentista com os botões
  *Imprimir contrato* e *Abrir PDF*, e a caixa **"O contrato foi assinado pelo paciente?"**.

**Validações:** "Informe o título do relatório.", "Descreva o conteúdo do relatório." e "Confirme que o contrato foi
assinado pelo paciente para continuar."; foco no primeiro erro.
**Cancelar** com algo preenchido abre "Descartar este relatório?".

**Regras:** o paciente vem da rota já validada; o dentista e a clínica vêm da conta logada. O conteúdo é gravado como
"Avaliação". O procedimento escolhido precisa ser do mesmo paciente e clínica e estar em andamento (validado também na
camada de dados). A assinatura é gravada com a data e o nome do PDF usado.

**Após salvar:** abre a leitura com "Relatório salvo com sucesso." e a indicação de visibilidade para o paciente.

### 4.8 Leitura do relatório (dentista) — `/relatorios/:reportId`

**Arquivo:** `src/pages/ReportDetailsPage.jsx` (usa `ReportDetails`, público `professional`) · **Título:** título do relatório

**Conteúdo**
- Link de volta para o procedimento (se houver) ou para *Relatórios do cliente*.
- Título, data de registro, data de atualização (se houver), categoria (se houver) e selo de compartilhamento
  ("Compartilhado com o paciente" / "Ainda não compartilhado com o paciente").
- **Procedimento** (link para a tela do procedimento) ou *Consulta avulsa*, e a linha
  **"Contrato assinado pelo paciente em dd/mm/aaaa"**.
- Cartão de identificação do paciente.
- Seções **Avaliação**, **Observações e orientações**, **Dentes relacionados** (selos + odontograma somente leitura) e
  **Profissional responsável** (nome, CRO, especialidade, clínica).

**Ações**
- **Dentista responsável:** *Editar relatório* e *Compartilhar com o paciente* / *Deixar de compartilhar com o
  paciente*, com aviso de confirmação.
- **Outro dentista da mesma clínica:** apenas leitura ("Somente o dentista responsável pode editar este relatório.").

**Sem permissão:** "Relatório não encontrado ou indisponível"; nenhum dado do registro é exibido.

### 4.9 Editar relatório — `/relatorios/:reportId/editar`

**Arquivo:** `src/pages/EditReportPage.jsx` (usa `ReportForm` em modo `edit`) · **Título:** Editar: *título*

**Objetivo:** permitir ao dentista responsável corrigir ou complementar um relatório.

**Conteúdo:** mesmo formulário do Novo relatório, já preenchido, com o campo extra opcional
**Observações e orientações**. No lugar da confirmação do contrato, mostra a assinatura já registrada.
Botão *Salvar alterações*.

**Regras**
- Editáveis: procedimento (incluir, trocar ou voltar para consulta avulsa), título, conteúdo, observações, dentes e
  compartilhamento. A lista de procedimentos mostra os em andamento e o vínculo atual, mesmo que já concluído.
- Preservados: paciente, dentista, clínica, identificador, data de criação e **assinatura do contrato**. O registro
  recebe a data de atualização.
- Permissão validada na rota, na interface e na camada de dados.
- **Cancelar** com alterações abre "Descartar as alterações?".

**Estados de acesso**
- Sem acesso ao relatório: "Relatório não encontrado ou indisponível".
- Pode ler mas não é o responsável: "Você não pode editar este relatório" + *Voltar ao relatório*.

**Após salvar:** volta à leitura com "Relatório atualizado com sucesso."

### 4.10 Procedimentos — `/procedimentos`

**Arquivo:** `src/pages/ProceduresPage.jsx` · **Título:** Procedimentos

**Objetivo:** reunir os tratamentos da clínica que têm vários acompanhamentos (cada acompanhamento é um relatório).

**Conteúdo**
- Trilha (Início › Procedimentos) e botão **Novo procedimento**, que abre um modal para escolher o paciente e leva a
  `/pacientes/:id/procedimentos/novo`.
- **Filtros**: busca por nome do procedimento ou do paciente, *Status* (Todos / Em andamento / Concluídos) e
  *Somente os meus*.
- Lista **Procedimentos da clínica** (em andamento primeiro, depois os mais recentes): nome, selo de status, data de
  início, quantidade de relatórios, paciente e dentista responsável → *Abrir procedimento*.

**Estados vazios:** "Nenhum procedimento registrado" (com *Novo procedimento*) e "Nenhum procedimento com esses filtros".

### 4.11 Novo procedimento — `/pacientes/:patientId/procedimentos/novo`

**Arquivo:** `src/pages/CreateProcedurePage.jsx` (usa `ProcedureForm`) · **Título:** Novo procedimento

**Objetivo:** abrir um tratamento para o paciente. **O contrato é assinado aqui, antes de o procedimento começar.**

**Conteúdo**
- Trilha (Pacientes › Dados do cliente › Novo procedimento) e cartão de identificação do paciente.
- **Dados do procedimento**: Nome (obrigatório, até 120 caracteres) e Descrição e plano de tratamento (opcional).
- **Contrato do paciente**: contrato padrão para imprimir/abrir e a caixa **"O contrato foi assinado pelo paciente?"**.

**Validações:** "Informe o nome do procedimento." e "Confirme que o contrato foi assinado pelo paciente para
continuar." **Cancelar** com algo preenchido abre "Descartar este procedimento?".

**Após salvar:** abre o procedimento com "Procedimento criado com o contrato assinado." O procedimento nasce
**Em andamento**, vinculado ao dentista logado e à sua clínica.

### 4.12 Detalhes do procedimento — `/procedimentos/:procedureId`

**Arquivo:** `src/pages/ProcedureDetailsPage.jsx` · **Título:** nome do procedimento

**Conteúdo**
- Link de volta para *Procedimentos*.
- Nome, selo de status, data de início, data de conclusão (se concluído), dentista responsável e a linha
  **"Contrato assinado pelo paciente em dd/mm/aaaa"**.
- Cartão de identificação do paciente e **Descrição e plano de tratamento**.
- **Relatórios de acompanhamento** em ordem cronológica ("1º acompanhamento · título", "2º acompanhamento · …"), cada
  um levando à leitura do relatório.

**Ações**
| Ação | Quem pode | Observação |
|---|---|---|
| Novo relatório neste procedimento | qualquer dentista da clínica | só com o procedimento **em andamento**; abre o Novo relatório já com o procedimento selecionado |
| Editar dados | dentista responsável | modal com nome e descrição |
| Concluir procedimento | dentista responsável | confirmação; depois disso não entram novos relatórios |
| Reabrir procedimento | dentista responsável | volta a aceitar relatórios |

**Sem permissão (outra clínica, paciente fora do escopo ou id inexistente):** "Procedimento não encontrado ou
indisponível" + *Ver procedimentos*.

---

## 5. Páginas do Cliente

> Escopo: o cliente só vê relatórios **do próprio paciente** e **compartilhados** com ele, de qualquer clínica.

### 5.1 Início do cliente — `/cliente`

**Arquivo:** `src/pages/ClientDashboardPage.jsx` · **Título:** Início

**Conteúdo**
- Saudação com o primeiro nome ("Olá, Marina.").
- **Resumo da conta**: quantidade de relatórios disponíveis, data do mais recente e e-mail da conta.
- Cartões de atalho: **Relatórios** (*Meus relatórios*) e **Configuração** (*Configurações*).

Não há nenhum dado administrativo ou de outros pacientes.

### 5.2 Meus relatórios — `/cliente/relatorios`

**Arquivo:** `src/pages/ClientReportsPage.jsx` · **Título:** Meus relatórios

**Objetivo:** lista consolidada dos relatórios compartilhados com o paciente, de todos os dentistas e clínicas.

**Conteúdo**
- **Filtros** (aparecem só se houver relatórios): *A partir de*, *Até* e *Dentista* (apenas dentistas com relatórios
  visíveis), com *Limpar filtros*.
- Lista **Relatórios disponíveis** com contador, do mais recente ao mais antigo, mostrando dentista e clínica.

**Estados vazios**
- Nenhum relatório: "Você ainda não tem relatórios disponíveis".
- Filtros sem resultado: "Nenhum relatório com esses filtros" + *Limpar filtros*.

### 5.3 Leitura do relatório (cliente) — `/cliente/relatorios/:reportId`

**Arquivo:** `src/pages/ClientReportDetailsPage.jsx` (usa `ReportDetails`, público `client`) · **Título:** título do relatório

**Conteúdo:** igual à leitura do dentista, **sem** o selo de compartilhamento e **sem** ações de edição. O nome do
procedimento aparece como texto (sem link) e a data da assinatura do contrato também é exibida.

**Validação em etapas:** localizar o relatório → conferir se pertence ao paciente → conferir se está compartilhado →
só então exibir.

**Sem permissão:** mensagem única "Relatório não encontrado ou indisponível" para os casos "não existe",
"é de outro paciente" e "não compartilhado", sem revelar qual deles ocorreu. Botão *Voltar para Meus relatórios*.

---

## 6. Páginas do Administrador

> Escopo: apenas a **organização do administrador**. Ele vê os **metadados** dos relatórios, nunca o conteúdo clínico,
> e não acessa anamneses.

### 6.1 Painel administrativo — `/admin`

**Arquivo:** `src/pages/AdminDashboardPage.jsx` · **Título:** Painel administrativo

**Conteúdo**
- Subtítulo com o nome da clínica e o **CNPJ** formatado.
- Três indicadores: **Dentistas**, **Pacientes** e **Relatórios** da organização.
- **Relatórios recentes**: os 5 mais recentes, com paciente e dentista (levam a `/admin/relatorios`).
- Cartão **Gerenciar**: número de contas ativas na organização e botões *Gerenciar usuários* e *Ver relatórios*.

### 6.2 Usuários — `/admin/usuarios`

**Arquivo:** `src/pages/AdminUsersPage.jsx` (usa `UserFormModal`) · **Título:** Usuários

**Objetivo:** criar, editar, desativar e reativar contas da organização.

**Conteúdo**
- Botão **Novo usuário**.
- **Filtros**: busca por nome ou e-mail, *Cargo* e *Status* (Ativo / Desativado), com *Limpar filtros*.
- Lista com foto/iniciais, nome, e-mail, selo do cargo e selo do status, e os botões *Editar* e *Desativar*/*Reativar*.
  O administrador não pode desativar a própria conta (botão desabilitado).
- **Clientes não têm *Editar***: no lugar aparece "Dados alterados pelo paciente". Só o próprio paciente altera os
  dados pessoais, em Configurações (7.1). Paciente sem conta: o administrador cria a conta e o paciente corrige.

**Modal Novo / Editar usuário**
- Campos: Cargo (só na criação), Nome completo, E-mail e Senha inicial (só na criação).
- Dentista: Registro profissional (CRO) e Especialidade.
- Cliente (só na criação): CPF e Telefone (opcional).

**Validações**
| Campo | Regra |
|---|---|
| Nome | obrigatório |
| E-mail | obrigatório, formato válido, não pode estar em uso |
| Senha inicial | mínimo de 8 caracteres, com letras e números |
| CRO e Especialidade | obrigatórios para dentista |
| CPF | 11 dígitos e não pode estar cadastrado (cliente) |

**Desativar / reativar:** modal de confirmação ("Desativar usuário?" / "Reativar usuário?"). Conta desativada não
consegue entrar no sistema. Mensagens de sucesso aparecem no topo da página.

**Estado vazio:** "Nenhum usuário encontrado".

### 6.3 Relatórios (administrativo) — `/admin/relatorios`

**Arquivo:** `src/pages/AdminReportsPage.jsx` · **Título:** Relatórios

**Objetivo:** acompanhar os registros da organização **sem o conteúdo clínico** (minimização de dados — LGPD).

**Conteúdo**
- **Filtros**: Paciente, Dentista, Organização (bloqueada quando o acesso é a uma única organização), *A partir de*,
  *Até* e Status de compartilhamento, com *Limpar filtros*.
- Lista com título, paciente, dentista, data e selo *Compartilhado* / *Não compartilhado*; botão *Ver detalhes*.
- **Modal de detalhes**: paciente, dentista, organização, data de registro, categoria, procedimento (ou *Consulta
  avulsa*), contrato (data da assinatura), dentes registrados e compartilhamento, com o aviso "O conteúdo clínico é visível apenas ao profissional responsável e ao paciente."

**Estados vazios:** "Nenhum relatório na organização" ou "Nenhum relatório com esses filtros".

---

### 6.4 Pacientes (recepção) — `/admin/pacientes`

**Arquivo:** `src/pages/AdminPatientsPage.jsx` (usa `UserFormModal`) · **Título:** Pacientes

**Objetivo:** a recepção (administrador) cadastra o paciente **antes da consulta** e confere se ele já está
cadastrado (D20). Assim o paciente chega ao consultório com o cadastro feito e o dentista só registra a anamnese.

**Conteúdo**
- Botão **Cadastrar paciente**: abre o formulário de cliente (sem o campo Cargo) com Nome completo, E-mail, Senha
  inicial, CPF, Telefone (opcional) e Data de nascimento (opcional). Cria o cadastro do paciente na clínica e a conta de
  acesso dele.
- **Busca** por nome ou parte do CPF e filtro **Acesso** (Todos, Com acesso, Sem acesso), com *Limpar filtros*.
- Lista com **só o necessário** para saber se o paciente já existe: nome, CPF mascarado (`***.333.444-**`) e selo
  *Com acesso* / *Sem acesso*. Não mostra e-mail, telefone, nascimento, anamnese nem relatórios (LGPD).
- Paciente *Sem acesso* (cadastrado antes deste fluxo): botão **Criar acesso**, que pede só a senha inicial (e,
  opcionalmente, outro e-mail de acesso se o do cadastro já for usado por outra conta).

**Validações:** as do cadastro de cliente em 6.2 (CPF já cadastrado → "Este CPF já está cadastrado.": confira na lista
e use *Criar acesso*); data de nascimento entre 1900 e hoje; senha com 8 caracteres, letras e números.

**Mensagens:** "Fulano foi cadastrado(a). O paciente já pode entrar com o e-mail e a senha inicial." / "Acesso criado
para Fulano. Ele entra com o e-mail do cadastro e a senha inicial."

**Dados de demonstração:** a paciente *Ana Beatriz Ramos* (clínica 1) vem sem acesso e sem anamnese, para mostrar o
fluxo. Se ela não aparecer, use *Restaurar dados de demonstração* na tela de login.

## 7. Páginas comuns

### 7.1 Configurações — `/configuracoes`

**Arquivo:** `src/pages/SettingsPage.jsx` · **Título:** Configurações · **Perfis:** todos

Seções independentes, cada uma com seu botão e sua mensagem de retorno:

| Seção | Conteúdo | Validações |
|---|---|---|
| **Perfil** | Foto (alterar, remover, prévia antes de salvar), Nome, Cargo e E-mail (somente leitura) | Nome obrigatório; imagem JPG/PNG/WebP de até 5 MB (reduzida para 256×256) |
| **Dados pessoais** (só cliente) | CPF (somente leitura: "O CPF não pode ser alterado."), Telefone e Data de nascimento. Só o próprio paciente altera estes dados; as clínicas que o atendem passam a ver os dados novos. O nome muda em *Perfil* e o e-mail em *Alterar e-mail* | Nascimento entre 1900 e hoje |
| **Contrato padrão** (só dentista) | PDF do contrato usado nos relatórios e nos procedimentos: enviar, imprimir, abrir em nova aba, substituir e remover (com confirmação) | Somente PDF, até 10 MB |
| **Alterar e-mail** | E-mail atual, Novo e-mail, Senha para confirmar | Formato válido, diferente do atual, senha correta |
| **Alterar senha** | Senha atual, Nova senha, Confirmar nova senha, lista de requisitos atualizada enquanto se digita | Senha atual correta; mínimo de 8 caracteres com letra e número; confirmação igual |
| **Aparência** | Chave **Modo escuro** | Aplicado na hora e lembrado no navegador |

Aviso final: "Alterações ficam salvas apenas neste navegador (demonstração)."

### 7.2 Página não encontrada — rota `*`

**Arquivo:** `src/pages/NotFoundPage.jsx` · **Título:** Página não encontrada

Exibida para qualquer endereço inexistente (usuário logado). Mensagem "O endereço acessado não existe…" e botão
*Voltar ao início*, que leva ao início do perfil.

### 7.3 Acesso negado

**Arquivo:** `src/pages/AccessDeniedPage.jsx` · **Título:** Acesso negado

Exibida quando o cargo não tem permissão para a rota (ex.: cliente abrindo `/admin`). Mensagem "Seu cargo não tem
permissão para acessar esta página." e botão *Voltar ao início*.

---

## 8. Contrato assinado pelo paciente

- O dentista envia **uma vez** o PDF do contrato padrão em **Configurações › Contrato padrão**. O mesmo arquivo serve
  para relatórios e procedimentos. Cada dentista tem o seu.
- Nos formulários de **Novo relatório** e **Novo procedimento**, o bloco **Contrato do paciente** permite imprimir o PDF
  na hora (*Imprimir contrato* abre a janela de impressão do navegador; *Abrir PDF* abre em nova aba).
- A caixa **"O contrato foi assinado pelo paciente?"** é obrigatória: sem ela o relatório ou o procedimento não é
  salvo (validação na tela e na camada de dados).
- **Procedimento:** assinado uma vez, na criação, antes do tratamento começar. **Relatório:** todo relatório,
  avulso ou dentro de um procedimento, tem a sua própria confirmação.
- Fica registrado: `contract: { signed: true, signedAt: 'AAAA-MM-DD', templateName: 'arquivo.pdf' | null }`.
- Sem PDF enviado, o formulário mostra o aviso "Contrato padrão não enviado" com link para Configurações, mas ainda
  permite confirmar (para o caso de um contrato impresso por outro meio).
- Relatórios salvos antes desta versão aparecem com "Contrato não registrado".

---

## 9. Fluxos principais

**Recepção — antes da consulta (D20)**
`/admin/pacientes` → buscar por nome ou CPF → se não existir, *Cadastrar paciente* (dados + senha inicial); se existir
sem acesso, *Criar acesso*.

**Dentista — primeira consulta**
`/pacientes` → buscar → *Acessar paciente* → "Anamnese não registrada" → *Registrar anamnese* → segue o fluxo de
relatórios.

**Dentista — configuração inicial**
`/configuracoes` → *Contrato padrão* → *Enviar PDF do contrato*.

**Dentista — consulta avulsa (rotina)**
`/pacientes` → paciente → *Acessar relatórios* → *Novo relatório* (Consulta avulsa) → imprimir contrato → paciente
assina → marcar "O contrato foi assinado?" → *Salvar relatório*.

**Dentista — procedimento com vários acompanhamentos**
`/procedimentos` → *Novo procedimento* → escolher paciente → imprimir contrato → paciente assina → marcar a
confirmação → *Criar procedimento* → *Novo relatório neste procedimento* (contrato assinado de novo) → repetir a cada
acompanhamento → *Concluir procedimento*.

**Cliente — consulta**
`/login` → `/cliente` → *Meus relatórios* → filtros → leitura do relatório.

**Administrador — gestão**
`/login` → `/admin` → *Pacientes* (cadastro) → *Gerenciar usuários* (criar/editar/desativar) → *Ver relatórios*
(metadados).

---

## 10. Quem vê o quê

| Informação | Dentista | Cliente | Administrador |
|---|---|---|---|
| Lista de pacientes | da sua clínica | — | nome, CPF mascarado e se tem acesso |
| Dados pessoais do paciente | da sua clínica (leitura) | os próprios (altera) | informa no cadastro, não altera depois |
| Cadastrar paciente | — | — | sim (recepção) |
| Anamnese | da sua clínica | — | — |
| Conteúdo do relatório | da sua clínica | próprio e compartilhado | — |
| Metadados do relatório | da sua clínica | próprio e compartilhado | da sua organização |
| Editar relatório | só o responsável | — | — |
| Procedimentos | da sua clínica | nome do procedimento na leitura do relatório | nome no detalhe do relatório |
| Editar / concluir procedimento | só o responsável | — | — |
| Contrato padrão (PDF) | o próprio | — | — |
| Gerenciar usuários | — | — | da sua organização |

---

## 11. Limitações da versão atual

- Login, senhas (em texto puro) e autorização rodam no navegador e **não representam segurança de produção**. No
  back-end, as regras de `src/utils/reportAccess.js` e `src/utils/permissions.js` precisarão ser aplicadas no
  servidor.
- "Esqueci minha senha" é apenas demonstrativo (nenhum e-mail é enviado).
- Os dados ficam no `localStorage` (chaves `odonto.data.v1`, `odonto.session`, `odonto.theme`) e podem ser
  restaurados pelo link na tela de login.
- O validador de CPF confere apenas os 11 dígitos, não o dígito verificador.
- O PDF do contrato fica só no navegador em que foi enviado (`IndexedDB`, banco `odonto-contracts`). No back-end ele
  deverá ser salvo no servidor, vinculado ao dentista. "Restaurar dados de demonstração" também apaga o PDF.
- A assinatura é uma **confirmação do dentista** (caixa de seleção); o documento assinado em papel não é digitalizado
  nem anexado nesta versão.
