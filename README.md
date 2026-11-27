# 🐾 Vacina Pet

API REST e site para **tutores de cães e gatos** controlarem a vacinação dos seus pets, com foco educativo e preventivo.

## O que é esta aplicação

O objetivo é empoderar o tutor para que ele **nunca perca os prazos de vacinação** e entenda a importância do **reforço anual**.

A aplicação tem 4 funcionalidades principais:

1. **Login do tutor**
2. **Cadastro** de tutor e pet (espécie: Cão ou Gato; fase: Filhote ou Adulto)
3. **Carteira de vacinação**: visualização das doses recomendadas e seleção das vacinas
4. **Registro de aplicação**: confirma a dose tomada e gera automaticamente as datas dos próximos lembretes, na tela e na API

O sistema também concede o selo **Tutor VIP (Vacinação em Dia)** a quem mantém as doses no prazo, liberando dicas preventivas exclusivas.

**Stack:** Node.js + Express 5, banco em memória com LowDB (adaptador `Memory`), JWT para autenticação, Swagger UI para a documentação e front-end em HTML/CSS/JS puro (sem build).

> ℹ️ O banco é **em memória**: tudo o que for criado se perde ao reiniciar o servidor, e os dados de teste são recriados a cada inicialização.
>
> ## Qualidade e Testes (QA)

- **Baseline e data de referência:** `v1.0-baseline` (commit `0df8c6d`) em `http://localhost:3000`, com data congelada em `APP_TODAY=2026-06-15` (verificável em `/api/health`).
- **Testes automatizados (Playwright):** Suíte E2E disponível em `tests/` cobrindo os fluxos críticos da interface (validação de login vazio e regras/explicabilidade do selo **Tutor VIP**). Requer a aplicação em execução com `APP_TODAY=2026-06-15` antes de rodar `npx playwright test`.
- **Testes de API (execução manual):** 3 cenários validados via Swagger (`/api/pets/{petId}/aplicacoes` e `/api/cadastro`), cobrindo data futura (`422` — `DATA_NO_FUTURO`), data anterior à última aplicação (`422` — `DATA_ANTERIOR_A_ULTIMA_APLICACAO`) e e-mail duplicado (`409` — `EMAIL_JA_CADASTRADO`), com capturas em `docs/evidencias/`.
- **Cobertura e documentação:** Artefatos em `docs/` (`plano-de-testes.md`, `sessoes-exploratorias.md`, `condicoes-e-casos-de-teste.md`, `achados-e-issues.md` e `openapi.yaml`). A documentação detalha 5 casos de teste (`CT-01` a `CT-05`) a partir das condições mapeadas; demais condições e achados (`A-001` a `A-007`) foram cobertos por exploração manual (SBTM) e testes pontuais de API, ficando o restante fora da automação E2E nesta entrega.

## Como instalar

Pré-requisito: **Node.js 18 ou superior**.

```bash
npm install
```

## Como executar

```bash
npm start          # inicia o servidor
npm run dev        # inicia com recarga automática ao editar o código
```

Por padrão o servidor sobe em `http://localhost:3000`. O terminal mostra as URLs ao iniciar.

### Variáveis de ambiente (todas opcionais)

| Variável | Padrão | Descrição |
|---|---|---|
| `PORT` | `3000` | Porta do servidor |
| `APP_TODAY` | data real | Congela a data de "hoje" (`AAAA-MM-DD`). Útil para testes determinísticos |
| `APP_TIMEZONE` | `America/Sao_Paulo` | Fuso usado para calcular "hoje" |
| `JWT_SECRET` | segredo de desenvolvimento | Segredo para assinar os tokens. **Troque fora de desenvolvimento** |
| `ENABLE_RESET` | `true` | `false` desabilita `POST /api/admin/reset` |

Exemplo: `PORT=4000 APP_TODAY=2026-11-18 npm start`

## Dados de teste incluídos

Carregados automaticamente no banco em memória a cada inicialização. **Senha de todos os usuários: `senha123`**

### Vacinas (produtos)

| Id | Vacina | Indicada para |
|---|---|---|
| `vac-v10` | V10 (Polivalente) | Cão |
| `vac-antirrabica` | Antirrábica | Cão e Gato |
| `vac-triplice-felina` | Tríplice Felina | Gato |

### Tutores

| Tutor | E-mail | Pet | Cenário |
|---|---|---|---|
| Ana Souza | `ana.filhote@example.com` | Thor, Cão **Filhote** | V10 com 2 das 3 doses (a 3ª vence em hoje + 26 dias). Antirrábica ainda sem 1ª dose. **Tutor VIP** |
| Bruno Lima | `bruno.vip@example.com` | Mia, Gato **Adulto** | Tudo em dia: Tríplice Felina (reforço em hoje + 165 dias) e Antirrábica (reforço em hoje + 265 dias). **Tutor VIP** |
| Carla Mendes | `carla.pendente@example.com` | Rex, Cão **Adulto** | **V10 atrasada há 35 dias**. Antirrábica em dia. **Não é VIP** |

As datas do seed são relativas a "hoje", então os cenários valem em qualquer dia de execução. Os ids fixos são: tutores `tutor-ana`, `tutor-bruno`, `tutor-carla`; pets `pet-thor`, `pet-mia`, `pet-rex`.

## Regras de negócio

1. **Ciclo de filhotes:** pets "Filhote" seguem um protocolo de **3 doses**, com intervalo de **28 dias (4 semanas)** entre cada uma. A data de cada dose é calculada a partir da aplicação anterior. As doses futuras aparecem na carteira com data **estimada** (`projetada: true`), que passa a ser exata quando a dose anterior é registrada.
2. **Reforço anual:** pets "Adulto", ou filhotes que concluíram a 3ª dose, têm o próximo lembrete calculado para **365 dias** após a última aplicação.
3. **Tutor VIP (Vacinação em Dia):** o tutor recebe o selo e libera as dicas preventivas exclusivas quando, ao mesmo tempo:
   - já registrou ao menos uma aplicação;
   - nenhum dos seus pets tem dose atrasada hoje;
   - a última aplicação de cada vacina de cada pet foi registrada **dentro do prazo**.

   Se uma dose é registrada com atraso, o selo é suspenso e volta quando a próxima dose for registrada no prazo. O campo `motivoStatusVip` explica a situação: `VACINACAO_EM_DIA`, `SEM_APLICACOES_REGISTRADAS`, `DOSE_ATRASADA` ou `ULTIMA_DOSE_FORA_DO_PRAZO`.

Detalhes de implementação:

- **No prazo:** uma aplicação é "no prazo" quando feita **até** a data prevista (inclusive nela). A **1ª dose de uma vacina não tem prazo**, então nunca conta como atraso.
- **Status da vacina na carteira:** `PRIMEIRA_DOSE_PENDENTE` (nenhuma dose ainda), `EM_DIA` ou `ATRASADA` (a data prevista já passou).
- **Ao registrar uma aplicação:** a vacina precisa estar na carteira do pet; a data não pode ser futura nem anterior à última aplicação da vacina; duas aplicações da mesma vacina na mesma data são rejeitadas (409). Se a data não for informada, vale hoje.
- **Carteira:** só é possível selecionar vacinas indicadas para a espécie do pet. Uma vacina com aplicações registradas não pode ser removida da carteira.
- O protocolo de 3 doses para filhotes é aplicado a todas as vacinas, conforme a especificação do projeto.
- As dicas exclusivas são orientações gerais; o veterinário do pet define o protocolo.

## URLs importantes

Com o servidor rodando na porta padrão:

| O quê | URL |
|---|---|
| **Site** (login, cadastro, carteira) | http://localhost:3000/ |
| **Documentação Swagger** | http://localhost:3000/docs |
| Especificação OpenAPI (YAML) | http://localhost:3000/docs/openapi.yaml |
| Base da API REST | http://localhost:3000/api |
| Health check | http://localhost:3000/api/health |
| Resetar o banco de teste (`POST`) | http://localhost:3000/api/admin/reset |

A especificação completa está em [`docs/openapi.yaml`](docs/openapi.yaml). Para testar pelo Swagger: faça `POST /api/auth/login`, copie o `token`, clique em **Authorize** e cole apenas o token.

### Endpoints

| Método | Rota | Auth | Função |
|---|---|---|---|
| `POST` | `/api/auth/login` | não | Login do tutor |
| `POST` | `/api/cadastro` | não | Cadastro de tutor + pet |
| `GET` | `/api/vacinas` | não | Catálogo de vacinas (`?especie=Cão\|Gato`) |
| `GET` | `/api/tutores/me` | sim | Perfil, selo VIP e dicas exclusivas |
| `GET` | `/api/tutores/me/lembretes` | sim | Próximos lembretes de todos os pets |
| `GET` `POST` | `/api/pets` | sim | Listar / cadastrar pet adicional |
| `GET` | `/api/pets/{petId}/carteira` | sim | Carteira de vacinação |
| `POST` | `/api/pets/{petId}/carteira/vacinas` | sim | Selecionar vacina |
| `DELETE` | `/api/pets/{petId}/carteira/vacinas/{vacinaId}` | sim | Remover vacina (sem aplicações) |
| `GET` `POST` | `/api/pets/{petId}/aplicacoes` | sim | Histórico / registrar aplicação |

Erros seguem o formato `{ "erro": { "codigo": "...", "mensagem": "...", "detalhes": [...] } }`.

## Banner de conscientização

O componente de destaque usa a classe **`.banner-conscientizacao`**. Para trocar os textos, edite apenas os parágrafos `.banner-titulo`, `.banner-frase` (frase de efeito) e `.banner-apoio` em [`public/index.html`](public/index.html). O visual fica em [`public/css/styles.css`](public/css/styles.css).

Texto atual da frase de efeito (`data-testid="banner-frase"`): `Ele não sabe contar os dias. Quem protege a vida dele é você.`

## Preparado para testes externos

Esta aplicação **não contém testes automatizados**. Ela foi preparada para recebê-los depois (API e E2E):

- `src/app.js` exporta `criarApp()`, que cria o app Express sem abrir porta.
- Os elementos principais da interface têm atributos `data-testid` (ex.: `login-email`, `login-submit`, `banner-conscientizacao`, `banner-frase`, `selo-vip`, `lista-lembretes`, `carteira-item-<vacinaId>`, `status-<vacinaId>`, `proxima-data-<vacinaId>`, `btn-registrar-<vacinaId>`, `input-data-<vacinaId>`, `btn-confirmar-<vacinaId>`, `vacina-check-<vacinaId>`).
- `APP_TODAY` congela a data de "hoje" para resultados determinísticos.
- `POST /api/admin/reset` restaura os dados de teste entre execuções.
- Os dados de seed têm ids e e-mails fixos.

## Estrutura do projeto

```
├── docs/openapi.yaml        # Especificação Swagger/OpenAPI da API
├── public/                  # Site (HTML, CSS e JS sem build)
│   ├── index.html
│   ├── css/styles.css
│   └── js/{app.js,api.js}
├── src/
│   ├── server.js            # Ponto de entrada
│   ├── app.js               # Configuração do Express, /docs e arquivos estáticos
│   ├── config.js            # Configuração e constantes das regras
│   ├── db.js                # Banco em memória (LowDB)
│   ├── seed.js              # Vacinas, tutores e pets de teste
│   ├── middleware/          # Autenticação (JWT) e tratamento de erros
│   ├── routes/              # Rotas da API
│   └── services/            # Regras de negócio, datas, validação e dicas
└── package.json
```

## Versionamento (Git)

O repositório já está inicializado, com `.gitignore` (ignora `node_modules`, `.env` e logs) e `.gitattributes`. Mantenha o `package-lock.json` versionado.

```bash
git add -A
git commit -m "Vacina Pet: API REST e site para controle de vacinação"
```
