# Fichas de Sessão Exploratória (SBTM)

Baseado no modelo de *Session-Based Test Management* (Jonathan & James Bach) e no padrão da mentoria.

* **Ambiente Padrão:** Vacina Pet `v1.0-baseline` (commit `0df8c6d`) | `http://localhost:3000` | `APP_TODAY=2026-06-15` | Google Chrome (desktop)
* **Testador:** Leandro Bagatta

---

## Sessão 1 — Charter 1: Fluxo Feliz do Filhote e Consistência Tela vs. API

| Data e Hora do Início | Nome do Testador | Módulo |
| :--- | :--- | :--- |
| 24/11/2026 — 09:28 às 10:29 | Leandro Bagatta | Cadastro / Carteira de Vacinação / Lembretes |

* **Test Charter:** Explorar o fluxo feliz do filhote (cadastro, V10 e 3 doses) com *Landmark* e *Money Tour* (apoiado por DevTools / Network) para descobrir inconsistências entre telas e API.
* **Tamanho da Sessão:** 60 minutos (45 min planejados + 15 min de inspeção técnica).
* **Notas:**
  * `(I)` Validei `/api/health`, que retornou `{"status":"ok", "hoje":"2026-06-15", "banco":"memoria"}`.
  * `(I)` Cadastrei o tutor Luiz Silva e o pet filhote Sky; selecionei a vacina V10 na carteira (estado inicial *"Aguardando 1ª dose"*, sem selo Tutor VIP).
  * `(I)` Registrei a 1ª dose da V10 em `15/06/2026`; a interface e `/api/tutores/me/lembretes` coincidiram na previsão da 2ª dose para `13/07/2026` (`diasRestantes: 28`, status `EM_DIA`).
  * `(R)` Ao abrir o formulário da 2ª dose, o navegador bloqueou o envio com `13/07/2026` no campo: *"O valor deve ser 15/06/2026 ou anterior."* A origem do preenchimento ficou pendente de confirmação (`A-001`).
  * `(I)` Cadastrei um segundo filhote (Flor) para testar fluxo retroativo; houve bloqueio/dificuldade ao registrar a 2ª dose em `15/06/2026` (a reproduzir com passos exatos).
* **Defeitos / Achados Identificados:**
  * `A-001`: Formulário da 2ª dose bloqueado com data `13/07/2026` maior que `APP_TODAY` (`15/06/2026`).
* **Cobertura (O que não foi testado):**
  * Ciclo completo até a 3ª dose e reforço anual de 365 dias.
  * Persistência de estado após logout/login e reload da página.
* **Perguntas:**
  * O formulário da 2ª dose pré-preenche a data prevista (`13/07/2026`) ou o campo abre vazio?
  * Como a API (`POST`) trata datas futuras quando enviada sem a trava HTML?

---

## Sessão 2 — Charter 2: Datas de Aplicação e Regras Temporais

| Data e Hora do Início | Nome do Testador | Módulo |
| :--- | :--- | :--- |
| 25/11/2026 | Leandro Bagatta | Registro de Aplicação / Cálculo de Doses / Protocolos |

* **Test Charter:** Explorar as datas de aplicação (hoje, passado, futuro e inválidas) com *SFDIPOT (Data e Time)* e *Análise de Valor Limite* para descobrir regras de data ausentes ou ambíguas.
* **Tamanho da Sessão:** ~45 minutos.
* **Notas:**
  * `(I)` Cadastrei um filhote novo e registrei a 1ª dose da V10 retroativa em `15/05/2026` (31 dias antes de `APP_TODAY=2026-06-15`). O sistema calculou a 2ª dose para `12/06/2026` (+28 dias) e estimou a 3ª dose para `10/07/2026`, exibindo alerta de topo (*"Dose atrasada: converse com seu veterinário e vacine o quanto antes."*) e badge *"Atrasada há 3 dias"*.
  * `(I)` Tentei registrar a 2ª dose com data anterior à 1ª dose (`15/05/2026`) e o sistema bloqueou, preservando a ordem cronológica.
  * `(I)` Registrei a 2ª dose em `15/06/2026` (3 dias após `12/06/2026`); o sistema aceitou, rotulou como `(fora do prazo)` e recalculou a 3ª dose para `13/07/2026` (+28 dias a partir da aplicação real), mas o selo Tutor VIP permaneceu oculto (`A-002`).
  * `(R)` Testei a data antiga `01/01/2001` no registro de aplicação e o sistema aceitou sem limite mínimo ou validação contra o nascimento/idade do pet (`A-003`).
  * `(I)` Na vacina Antirrábica, testei `16/06/2026` (`APP_TODAY + 1`) e o formulário bloqueou nativamente com *"O valor deve ser 15/06/2026 ou anterior."*
  * `(I)` Testei envio com o campo *"Data da aplicação"* em branco e o navegador bloqueou com *"Preencha esse campo."*
  * `(R)` Observei conflito textual no card da Antirrábica para filhotes: subtítulo *"Protocolo de filhote • 3 doses, a cada 28 dias"* junto da descrição *"Reforço todos os anos"* (`A-004`).
* **Defeitos / Achados Identificados:**
  * `A-002`: Selo "Tutor VIP" não reaparece após regularização de dose aplicada fora do prazo.
  * `A-003`: Sistema aceita datas muito antigas (`01/01/2001`) sem limite mínimo ou vínculo com nascimento do pet.
  * `A-004`: Vacina Antirrábica em filhote exibe protocolo de 3 doses a cada 28 dias em conflito com descrição de reforço anual.
* **Cobertura (O que não foi testado):**
  * Bypass direto via API (`POST`) para datas futuras (`2026-06-16`) e datas antigas (`2001-01-01`).
* **Perguntas:**
  * Qual é a data mínima válida para o registro de uma aplicação vacinal?
  * O protocolo de 3 doses a cada 28 dias na Antirrábica de filhotes é intencional no protótipo?

---

## Sessão 3 — Charter 3: Selo Tutor VIP e Explicabilidade + Checking de Cadastro

| Data e Hora do Início | Nome do Testador | Módulo |
| :--- | :--- | :--- |
| 26/11/2026 | Leandro Bagatta | Selo Tutor VIP / Autenticação / Cadastro de Tutor e Pet |

* **Test Charter:** Explorar o ciclo de ativação, perda, explicabilidade e recuperação do selo **Tutor VIP** com *FEW HICCUPS (Explainability & Claims)*, complementado por testes de valor limite em Login e Cadastro.
* **Tamanho da Sessão:** ~45 minutos.
* **Notas:**
  * `(I)` **Conta nova sem doses:** O selo Tutor VIP não aparece e o painel exibe o bloqueio explicativo: *"🔒 Dicas exclusivas do Tutor VIP — Registre a primeira dose aplicada no prazo para conquistar o selo Tutor VIP e liberar dicas preventivas exclusivas."*
  * `(I)` **Ativação imediata:** Ao registrar a 1ª dose da V10 em `15/06/2026` (`APP_TODAY`), a vacina assumiu o status `✓ Em dia` (2ª dose para `13/07/2026`, 3ª estimada para `10/08/2026`), o badge dourado **Tutor VIP** apareceu no cabeçalho e o checkbox da V10 foi travado com *"Já tem doses registradas e não pode ser removida."*
  * `(I)` **Conta com dose atrasada (Carla):** Com V10 atrasada há 35 dias (prevista para `11/05/2026`) e Antirrábica `✓ Em dia` (`19/08/2026`), o selo VIP fica oculto e a tela explica: *"Há uma dose atrasada. Vacine e registre a aplicação; o selo Tutor VIP volta quando a próxima dose for registrada dentro do prazo."*
  * `(I)` **Login e Cadastro (Partição e Valor Limite):**
    * Login bloqueia e-mail ou senha vazios com linha vermelha acima do formulário (*"Informe o e-mail"* / *"Informe a senha"*).
    * Cadastro valida formato de e-mail (exige `@` e `.com`) e exige mínimo de 2 caracteres para nome do tutor.
  * `(R)` **Brechas no Cadastro:** O sistema aceitou senha composta apenas por 6 espaços (`"      "`) (`A-005`), permitiu cadastrar pet com apenas 1 caractere (`"A"`) (`A-006`) e aceitou senha de 1 caractere (`"0"`) (`A-007`).
* **Defeitos / Achados Identificados:**
  * `A-005`: Cadastro aceita senha composta exclusivamente por 6 espaços em branco.
  * `A-006`: Nome do pet aceita 1 caractere (`"A"`), divergindo do mínimo de 2 caracteres do tutor.
  * `A-007`: Cadastro aceita senha de 1 caractere (`"0"`), contrariando o mínimo de 6 caracteres.
* **Cobertura (O que não foi testado):**
  * Testes automatizados via API (Swagger/cURL) e E2E (Playwright) — reservados para a etapa final de execução.
* **Perguntas:**
  * Por que a mensagem da Carla afirma que *"o selo Tutor VIP volta quando a próxima dose for registrada dentro do prazo"*, se na Sessão 2 ao regularizar a dose atrasada em `15/06/2026` ela foi marcada como `(fora do prazo)` e o selo continuou ausente (`A-002`)?
