# Condições e Casos de Teste (ISO-29119-3)

* **Sistema:** Vacina Pet (`v1.0-baseline`, `APP_TODAY=2026-06-15`)
* **Padrão:** ISO/IEC/IEEE 29119-3 (conforme templates da mentoria)

---

## 1. Condições de Teste

### Grupo A — Autenticação e Cadastro (Tutor e Pet)
**Requisitos / Regras Testadas:** Validação de campos obrigatórios, formato de e-mail, política de senha e cadastro de pet.

| ID | Condição de Teste | Técnica | Prioridade |
| :--- | :--- | :--- | :--- |
| **CN-01** | Bloqueio de envio no Login quando e-mail ou senha estão em branco | Partição de Equivalência (Inválida) | Alta |
| **CN-02** | Validação de formato de e-mail no cadastro (presença obrigatória de `@` e domínio `.com`) | Partição de Equivalência | Alta |
| **CN-03** | Limite mínimo de caracteres no nome do tutor (1 caractere bloqueado vs. 2 caracteres aceito) | Análise de Valor Limite | Média |
| **CN-04** | Validação de senha no cadastro (comprimento mínimo, rejeição de espaços em branco e caracteres únicos) | Análise de Valor Limite / Strings | Alta |
| **CN-05** | Cadastro de pet por espécie (*Cão*/*Gato*), fase (*Filhote*/*Adulto*) e comprimento mínimo do nome | Partição de Equivalência / Limite | Média |

### Grupo B — Carteira Vacinal, Datas e Selo Tutor VIP
**Requisitos / Regras Testadas:** Cálculo de intervalos (+28 e +365 dias), limites de data (`APP_TODAY`), ordem cronológica e regras do selo Tutor VIP.

| ID | Condição de Teste | Técnica | Prioridade |
| :--- | :--- | :--- | :--- |
| **CN-06** | Limite superior de data de aplicação (`15/06/2026` aceito vs. `16/06/2026` bloqueado) | Análise de Valor Limite | Alta |
| **CN-07** | Bloqueio de campo de data vazio e prevenção de ordem cronológica invertida entre doses | Partição Inválida / Estado | Alta |
| **CN-08** | Cálculo de protocolo de filhote (+28 dias entre 1ª, 2ª e 3ª dose) e trava de remoção de vacina com dose | Transição de Estados | Alta |
| **CN-09** | Detecção de dose atrasada, marcação `(fora do prazo)` e recálculo da próxima dose (+28 dias sobre aplicação real) | Transição de Estados / Tempo | Alta |
| **CN-10** | Ativação do selo Tutor VIP (1ª dose no prazo), bloqueio com dose atrasada e mensagem de recuperação | Transição de Estados | Alta |
| **CN-11** | Limite inferior de data no passado distante (`01/01/2001`) na interface e via API | Análise de Valor Limite / API | Média |

---

## 2. Casos de Teste Detalhados

### CT-01 — Validar bloqueio de campos obrigatórios em branco no Login
| Campo | Valor |
| :--- | :--- |
| **ID** | CT-01 |
| **Título** | Validar bloqueio de envio no Login quando e-mail ou senha não são informados |
| **Prioridade** | Alta |
| **Rastreabilidade** | CN-01 / Fluxo de Autenticação |
| **Pré-Condições** | Aplicação acessível em `http://localhost:3000`; usuário não autenticado na tela de Login. |

| Passos | Ação | Resultados Esperados |
| :--- | :--- | :--- |
| **Passo 1** | Acessar a tela de Login da aplicação | Formulário de login exibido com campos E-mail e Senha |
| **Passo 2** | Deixar o campo E-mail vazio, preencher Senha e clicar em entrar | Envio bloqueado; linha vermelha exibida acima do formulário com *"Informe o e-mail"* |
| **Passo 3** | Preencher um e-mail válido, deixar o campo Senha vazio e clicar em entrar | Envio bloqueado; linha vermelha exibida acima do formulário com *"Informe a senha"* |

* **Pós-Condições:** Nenhuma sessão autenticada é iniciada.

---

### CT-02 — Validar bloqueio de data futura (`16/06/2026`) e campo vazio no registro de aplicação
| Campo | Valor |
| :--- | :--- |
| **ID** | CT-02 |
| **Título** | Validar bloqueio de data futura (`APP_TODAY + 1`) e campo vazio no formulário de aplicação |
| **Prioridade** | Alta |
| **Rastreabilidade** | CN-06, CN-07 / Charter 2 |
| **Pré-Condições** | Aplicação em `http://localhost:3000` com `APP_TODAY=2026-06-15`; tutor autenticado com pet e vacina selecionada na carteira. |

| Passos | Ação | Resultados Esperados |
| :--- | :--- | :--- |
| **Passo 1** | Abrir o formulário de registro de aplicação de uma vacina | Modal/formulário exibido com o campo *"Data da aplicação"* |
| **Passo 2** | Informar `16/06/2026` (`APP_TODAY + 1`) e confirmar o envio | Sistema bloqueia o envio e exibe *"O valor deve ser 15/06/2026 ou anterior."* |
| **Passo 3** | Limpar o campo *"Data da aplicação"* e confirmar o envio | Sistema bloqueia o envio e exibe *"Preencha esse campo."* |

* **Pós-Condições:** Nenhuma dose é gravada na carteira do pet.

---

### CT-03 — Validar cálculo de +28 dias, trava de remoção e ativação do selo Tutor VIP na 1ª dose em dia
| Campo | Valor |
| :--- | :--- |
| **ID** | CT-03 |
| **Título** | Validar previsão das próximas doses (+28 dias) e ativação do selo Tutor VIP ao registrar 1ª dose no prazo |
| **Prioridade** | Alta |
| **Rastreabilidade** | CN-08, CN-10 / Charter 1 e Charter 3 |
| **Pré-Condições** | Conta recém-criada com pet filhote sem doses aplicadas; `APP_TODAY=2026-06-15`. |

| Passos | Ação | Resultados Esperados |
| :--- | :--- | :--- |
| **Passo 1** | Verificar o cabeçalho e o painel de dicas antes de registrar doses | Selo Tutor VIP ausente; aviso *"🔒 Dicas exclusivas do Tutor VIP"* instruindo registrar a 1ª dose no prazo |
| **Passo 2** | Selecionar a vacina **V10 (Polivalente)** na carteira do filhote | Card da V10 exibido com status *"Aguardando 1ª dose"* |
| **Passo 3** | Registrar a 1ª dose com data `15/06/2026` (`APP_TODAY`) | Dose salva; status muda para `✓ Em dia`; 2ª dose prevista para `13/07/2026` e 3ª dose estimada para `10/08/2026` |
| **Passo 4** | Verificar o cabeçalho do tutor e o seletor superior da V10 | Badge dourado **Tutor VIP** exibido no topo; checkbox da V10 desabilitado com *"Já tem doses registradas e não pode ser removida."* |

* **Pós-Condições:** Tutor passa a deter o selo Tutor VIP ativo e dicas preventivas desbloqueadas.

---

### CT-04 — Validar detecção de atraso, recálculo de dose (+28 dias) e perda do selo Tutor VIP
| Campo | Valor |
| :--- | :--- |
| **ID** | CT-04 |
| **Título** | Validar status de atraso, perda do selo Tutor VIP e recálculo da 3ª dose após aplicação fora do prazo |
| **Prioridade** | Alta |
| **Rastreabilidade** | CN-09, CN-10 / Charter 2 e Charter 3 (`A-002`) |
| **Pré-Condições** | Pet filhote cadastrado com V10 selecionada; `APP_TODAY=2026-06-15`. |

| Passos | Ação | Resultados Esperados |
| :--- | :--- | :--- |
| **Passo 1** | Registrar a 1ª dose da V10 com data retroativa `15/05/2026` | 2ª dose calculada para `12/06/2026`; sistema exibe alerta de atraso (*"Atrasada há 3 dias"*) e oculta o selo Tutor VIP |
| **Passo 2** | Tentar registrar a 2ª dose com data anterior a `15/05/2026` | Sistema bloqueia o envio por inconsistência cronológica |
| **Passo 3** | Registrar a 2ª dose na data atual `15/06/2026` | Dose registrada como `(fora do prazo)` e 3ª dose recalculada para `13/07/2026` (+28 dias sobre `15/06/2026`) |

* **Pós-Condições:** Próxima dose agendada para `13/07/2026`; comportamento do selo VIP documentado no achado `A-002`.

---

### CT-05 — Validar formato de e-mail e limite mínimo de nome do tutor no cadastro
| Campo | Valor |
| :--- | :--- |
| **ID** | CT-05 |
| **Título** | Validar bloqueio de e-mail inválido (sem `@` ou `.com`) e nome de tutor com menos de 2 caracteres |
| **Prioridade** | Média |
| **Rastreabilidade** | CN-02, CN-03 / Checking de Cadastro |
| **Pré-Condições** | Usuário na tela de criação de conta em `http://localhost:3000`. |

| Passos | Ação | Resultados Esperados |
| :--- | :--- | :--- |
| **Passo 1** | Informar nome com 1 caractere (`"A"`), e-mail válido e senha válida e submeter | Sistema bloqueia o cadastro exigindo mínimo de 2 caracteres no nome do usuário |
| **Passo 2** | Informar nome válido (`"Ana"`), e-mail sem `@` (`"ana.example.com"`) e senha válida e submeter | Sistema bloqueia o cadastro por formato de e-mail inválido |
| **Passo 3** | Informar nome válido (`"Ana"`), e-mail sem `.com` (`"ana@example"`) e senha válida e submeter | Sistema bloqueia o cadastro por formato de e-mail inválido |

* **Pós-Condições:** Nenhuma conta inválida é criada.
