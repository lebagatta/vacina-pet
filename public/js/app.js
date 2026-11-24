import { api, getToken, setToken } from './api.js';

const SENHA_DEMO = 'senha123';

const $ = (seletor, raiz = document) => raiz.querySelector(seletor);
const esc = (v) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const dataBR = (iso) => (iso ? iso.split('-').reverse().join('/') : '—');
const icone = (especie) => (especie === 'Gato' ? '🐱' : '🐶');
const plural = (n, singular, pluralTxt) => `${n} ${n === 1 ? singular : pluralTxt}`;

const estado = { tutor: null, petId: null, carteira: null, lembretes: [] };

const MOTIVOS_VIP = {
  SEM_APLICACOES_REGISTRADAS:
    'Registre a primeira dose aplicada no prazo para conquistar o selo Tutor VIP e liberar dicas preventivas exclusivas.',
  DOSE_ATRASADA:
    'Há uma dose atrasada. Vacine e registre a aplicação; o selo Tutor VIP volta quando a próxima dose for registrada dentro do prazo.',
  ULTIMA_DOSE_FORA_DO_PRAZO:
    'A última dose foi registrada fora do prazo. O selo Tutor VIP volta quando a próxima dose for registrada dentro do prazo.',
  VACINACAO_EM_DIA: 'Vacinação em dia.',
};

// ---------- Utilidades de interface ----------

function mostrarTela(nome) {
  document.querySelectorAll('[data-view]').forEach((el) => {
    el.hidden = el.id !== `tela-${nome}`;
  });
  $('#area-usuario').hidden = nome !== 'carteira';
  limparAviso();
  window.scrollTo({ top: 0 });
}

let timerAviso;
function limparAviso() {
  clearTimeout(timerAviso);
  $('#aviso').hidden = true;
}

function avisar(mensagem, tipo = 'info') {
  const el = $('#aviso');
  clearTimeout(timerAviso);
  el.textContent = mensagem;
  el.className = `aviso aviso-${tipo}`;
  el.hidden = false;
  if (tipo === 'sucesso') timerAviso = setTimeout(limparAviso, 12000);
}

function mensagemDeErro(e) {
  return e.detalhes?.length ? e.detalhes.map((d) => d.mensagem).join(' ') : e.message;
}

function sair(mensagem) {
  setToken(null);
  Object.assign(estado, { tutor: null, petId: null, carteira: null, lembretes: [] });
  mostrarTela('login');
  if (mensagem) avisar(mensagem, 'info');
}

function tratarErro(e) {
  if (e.status === 401 && getToken()) return sair('Sua sessão expirou. Entre novamente.');
  return avisar(mensagemDeErro(e), 'erro');
}

// ---------- Rótulos ----------

function rotuloDose(d) {
  if (d.tipo === 'REFORCO_ANUAL') return 'Reforço anual';
  if (d.tipo === 'DOSE_ANUAL') return 'Dose anual';
  return `${d.numero}ª dose`;
}

function textoPrazo(dias) {
  if (dias === null || dias === undefined) return '';
  if (dias === 0) return 'hoje';
  return dias > 0 ? `em ${plural(dias, 'dia', 'dias')}` : `há ${plural(-dias, 'dia', 'dias')}`;
}

function chipDoStatus(item) {
  if (item.status === 'ATRASADA') {
    return { classe: 'chip-atrasada', texto: `Atrasada há ${plural(item.diasAtraso, 'dia', 'dias')}` };
  }
  if (item.status === 'PRIMEIRA_DOSE_PENDENTE') return { classe: 'chip-pendente', texto: 'Aguardando 1ª dose' };
  return { classe: 'chip-em-dia', texto: 'Em dia' };
}

// ---------- Renderização ----------

function renderCabecalho() {
  $('#nome-tutor').textContent = estado.tutor.nome;
  $('#selo-vip').hidden = !estado.tutor.vip;
}

function renderLembretes() {
  const lista = $('#lista-lembretes');
  if (!estado.lembretes.length) {
    lista.innerHTML =
      '<li class="muted">Nenhum lembrete por enquanto. Escolha as vacinas do seu pet para começar a acompanhar os prazos.</li>';
    return;
  }
  lista.innerHTML = estado.lembretes
    .map((l) => {
      const classe = l.status === 'ATRASADA' ? 'lembrete-atrasada' : l.status === 'PRIMEIRA_DOSE_PENDENTE' ? 'lembrete-pendente' : '';
      const icone_ = l.status === 'ATRASADA' ? '⚠️' : l.status === 'PRIMEIRA_DOSE_PENDENTE' ? '💉' : '📅';
      const quando = l.dataPrevista
        ? `${dataBR(l.dataPrevista)} <small>${l.status === 'ATRASADA' ? 'atrasada ' : ''}${textoPrazo(l.diasRestantes)}</small>`
        : '<small>registre quando for aplicada</small>';
      return `<li class="lembrete ${classe}" data-testid="lembrete-${esc(l.petId)}-${esc(l.vacinaId)}">
        <span aria-hidden="true">${icone_}</span>
        <span><strong>${esc(l.petNome)}</strong> · ${esc(l.vacinaNome)} · ${rotuloDose(l)}<br>${quando}</span>
      </li>`;
    })
    .join('');
}

function renderVip() {
  const box = $('#painel-vip');
  if (estado.tutor.vip) {
    box.className = 'card painel-vip vip-ativo';
    box.innerHTML = `<h2>⭐ Dicas exclusivas para Tutores VIP</h2>
      <p class="muted">Você mantém a vacinação em dia. Obrigado por proteger seus pets!</p>
      <ul class="lista-dicas" data-testid="dicas-vip">
        ${estado.tutor.dicasExclusivas.map((d) => `<li><strong>${esc(d.titulo)}</strong><span>${esc(d.texto)}</span></li>`).join('')}
      </ul>`;
  } else {
    box.className = 'card painel-vip vip-bloqueado';
    box.innerHTML = `<h2>🔒 Dicas exclusivas do Tutor VIP</h2>
      <p data-testid="motivo-vip">${esc(MOTIVOS_VIP[estado.tutor.motivoStatusVip] || '')}</p>
      <p class="muted">Tutores que registram as doses no prazo ganham o selo e liberam dicas preventivas exclusivas.</p>`;
  }
}

function renderPets() {
  $('#lista-pets').innerHTML = estado.tutor.pets
    .map(
      (p) => `<button type="button" class="aba-pet" data-pet-id="${esc(p.id)}" aria-selected="${p.id === estado.petId}" data-testid="aba-pet-${esc(p.id)}">
        <span>${icone(p.especie)} ${esc(p.nome)}</span><small>${esc(p.especie)} · ${esc(p.fase)}</small>
      </button>`,
    )
    .join('');
}

function htmlDose(d) {
  const nome = rotuloDose(d);
  if (d.status === 'APLICADA') {
    const fora = d.noPrazo === false ? ' <em class="fora-prazo">(fora do prazo)</em>' : '';
    return `<li class="dose dose-aplicada"><span class="dose-marca" aria-hidden="true">✓</span>
      <span><strong>${nome}</strong> — aplicada em ${dataBR(d.dataAplicacao)}${fora}</span></li>`;
  }
  const atrasada = d.status === 'ATRASADA';
  const texto = d.dataPrevista
    ? `prevista para ${dataBR(d.dataPrevista)}${d.projetada ? ' (estimada)' : ''}${atrasada ? ' — atrasada' : ''}`
    : 'aguardando a aplicação';
  return `<li class="dose ${atrasada ? 'dose-atrasada' : 'dose-pendente'}">
    <span class="dose-marca" aria-hidden="true">${atrasada ? '!' : '○'}</span>
    <span><strong>${nome}</strong> — ${texto}</span></li>`;
}

function htmlItem(item, hoje) {
  const id = esc(item.vacina.id);
  const prox = item.proximaDose;
  const chip = chipDoStatus(item);
  const ciclo =
    item.ciclo === 'FILHOTE' ? 'Protocolo de filhote · 3 doses, a cada 28 dias' : 'Reforço anual · a cada 365 dias';
  return `<article class="vacina-card" data-testid="carteira-item-${id}">
    <header class="vacina-cabecalho">
      <h3>${esc(item.vacina.nome)}</h3>
      <span class="chip ${chip.classe}" data-testid="status-${id}">${chip.texto}</span>
    </header>
    <p class="muted">${esc(item.vacina.descricao)}</p>
    <p class="ciclo">${ciclo}</p>
    <p class="proxima">
      <span>Próxima dose · ${rotuloDose(prox)}</span>
      <strong class="proxima-data" data-testid="proxima-data-${id}">${prox.dataPrevista ? dataBR(prox.dataPrevista) : 'A definir'}</strong>
    </p>
    <ol class="doses" data-testid="doses-${id}">${item.doses.map(htmlDose).join('')}</ol>
    <button type="button" class="btn btn-primario" data-acao="abrir-registro" data-testid="btn-registrar-${id}">
      Registrar aplicação · ${rotuloDose(prox)}
    </button>
    <form class="form-registro" data-form="registro" data-vacina="${id}" hidden>
      <label class="campo">Data da aplicação
        <input type="date" name="data" value="${esc(hoje)}" max="${esc(hoje)}" required data-testid="input-data-${id}">
      </label>
      <div class="acoes">
        <button type="submit" class="btn btn-primario" data-testid="btn-confirmar-${id}">Confirmar aplicação</button>
        <button type="button" class="btn btn-texto" data-acao="cancelar-registro">Cancelar</button>
      </div>
    </form>
  </article>`;
}

function renderCarteira() {
  const c = estado.carteira;
  if (!c) return;
  $('#carteira-cabecalho').innerHTML = `<h2>${icone(c.pet.especie)} Carteira de ${esc(c.pet.nome)}
    <small class="muted">· ${esc(c.pet.especie)} ${esc(c.pet.fase)}</small></h2>`;

  const aplicadas = new Map(c.itens.map((i) => [i.vacina.id, i.dosesAplicadas]));
  $('#vacinas-disponiveis').innerHTML = c.vacinasDisponiveis
    .map((v) => {
      const travada = v.selecionada && aplicadas.get(v.id) > 0;
      const id = esc(v.id);
      return `<label class="vacina-opcao">
        <input type="checkbox" data-vacina-check="${id}" ${v.selecionada ? 'checked' : ''} ${travada ? 'disabled' : ''} data-testid="vacina-check-${id}">
        <span><strong>${esc(v.nome)}</strong><small>${esc(v.descricao)}</small>
        ${travada ? '<small class="trava">Já tem doses registradas e não pode ser removida.</small>' : ''}</span>
      </label>`;
    })
    .join('');

  $('#carteira-itens').innerHTML = c.itens.length
    ? c.itens.map((i) => htmlItem(i, c.hoje)).join('')
    : '<div class="card muted" data-testid="carteira-vazia">Selecione acima as vacinas que deseja acompanhar. As datas dos lembretes aparecem aqui.</div>';
}

function renderTudo() {
  renderCabecalho();
  renderLembretes();
  renderVip();
  renderPets();
  renderCarteira();
}

// ---------- Carregamento de dados ----------

const carregarTutor = async () => { estado.tutor = await api('GET', '/tutores/me'); };
const carregarLembretes = async () => { estado.lembretes = await api('GET', '/tutores/me/lembretes'); };
const carregarCarteira = async () => { estado.carteira = await api('GET', `/pets/${estado.petId}/carteira`); };

async function atualizar() {
  await carregarTutor();
  if (!estado.tutor.pets.some((p) => p.id === estado.petId)) estado.petId = estado.tutor.pets[0]?.id ?? null;
  await Promise.all([carregarLembretes(), estado.petId ? carregarCarteira() : Promise.resolve()]);
  renderTudo();
}

async function abrirCarteira() {
  mostrarTela('carteira');
  await atualizar();
}

// ---------- Eventos ----------

document.addEventListener('click', (ev) => {
  const ir = ev.target.closest('[data-ir]');
  if (ir) mostrarTela(ir.dataset.ir);

  const demo = ev.target.closest('[data-demo]');
  if (demo) {
    $('#login-email').value = demo.dataset.demo;
    $('#login-senha').value = SENHA_DEMO;
    $('#form-login button[type="submit"]').focus();
  }
});

$('#btn-sair').addEventListener('click', () => sair());

$('#form-login').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const form = ev.currentTarget;
  const f = form.elements;
  try {
    const r = await api('POST', '/auth/login', { email: f.email.value, senha: f.senha.value });
    setToken(r.token);
    form.reset();
    await abrirCarteira();
  } catch (e) {
    avisar(mensagemDeErro(e), 'erro');
  }
});

$('#form-cadastro').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const form = ev.currentTarget;
  try {
    const r = await api('POST', '/cadastro', {
      tutor: { nome: $('#cad-nome').value, email: $('#cad-email').value, senha: $('#cad-senha').value },
      pet: { nome: $('#cad-pet-nome').value, especie: $('#cad-pet-especie').value, fase: $('#cad-pet-fase').value },
    });
    setToken(r.token);
    estado.petId = r.pet.id;
    form.reset();
    await abrirCarteira();
    avisar('Cadastro realizado! Agora escolha as vacinas do seu pet para ver os lembretes.', 'sucesso');
  } catch (e) {
    avisar(mensagemDeErro(e), 'erro');
  }
});

$('#form-novo-pet').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const form = ev.currentTarget;
  try {
    const pet = await api('POST', '/pets', {
      nome: $('#novo-pet-nome').value,
      especie: $('#novo-pet-especie').value,
      fase: $('#novo-pet-fase').value,
    });
    estado.petId = pet.id;
    form.reset();
    form.closest('details').open = false;
    await atualizar();
    avisar(`${pet.nome} foi cadastrado! Escolha as vacinas para acompanhar.`, 'sucesso');
  } catch (e) {
    tratarErro(e);
  }
});

$('#lista-pets').addEventListener('click', async (ev) => {
  const aba = ev.target.closest('[data-pet-id]');
  if (!aba || aba.dataset.petId === estado.petId) return;
  estado.petId = aba.dataset.petId;
  try {
    await carregarCarteira();
    renderPets();
    renderCarteira();
  } catch (e) {
    tratarErro(e);
  }
});

$('#vacinas-disponiveis').addEventListener('change', async (ev) => {
  const caixa = ev.target.closest('input[data-vacina-check]');
  if (!caixa) return;
  const vacinaId = caixa.dataset.vacinaCheck;
  try {
    if (caixa.checked) await api('POST', `/pets/${estado.petId}/carteira/vacinas`, { vacinaId });
    else await api('DELETE', `/pets/${estado.petId}/carteira/vacinas/${encodeURIComponent(vacinaId)}`);
    await atualizar();
  } catch (e) {
    tratarErro(e);
    await atualizar().catch(() => {});
  }
});

$('#carteira-itens').addEventListener('click', (ev) => {
  const card = ev.target.closest('.vacina-card');
  if (!card) return;
  const form = $('form[data-form="registro"]', card);
  const botao = $('[data-acao="abrir-registro"]', card);
  if (ev.target.closest('[data-acao="abrir-registro"]')) {
    form.hidden = false;
    botao.hidden = true;
    $('input[name="data"]', form).focus();
  } else if (ev.target.closest('[data-acao="cancelar-registro"]')) {
    form.hidden = true;
    botao.hidden = false;
  }
});

$('#carteira-itens').addEventListener('submit', async (ev) => {
  const form = ev.target.closest('form[data-form="registro"]');
  if (!form) return;
  ev.preventDefault();
  const botao = $('button[type="submit"]', form);
  botao.disabled = true;
  try {
    const vipAntes = estado.tutor.vip;
    const r = await api('POST', `/pets/${estado.petId}/aplicacoes`, {
      vacinaId: form.dataset.vacina,
      dataAplicacao: form.elements.data.value || undefined,
    });

    const prox = r.proximaDose;
    let msg = `Dose registrada${r.aplicacao.noPrazo ? '' : ' (fora do prazo)'}! Próximo lembrete: ${rotuloDose(prox)} em ${dataBR(prox.dataPrevista)}.`;
    if (!vipAntes && r.tutor.vip) msg += ' 🎉 Você conquistou o selo Tutor VIP!';
    if (vipAntes && !r.tutor.vip) msg += ' O selo Tutor VIP fica suspenso até a próxima dose registrada no prazo.';

    await atualizar();
    avisar(msg, 'sucesso');
  } catch (e) {
    botao.disabled = false;
    tratarErro(e);
  }
});

// ---------- Início ----------

(async function iniciar() {
  if (getToken()) {
    try {
      await abrirCarteira();
      return;
    } catch {
      setToken(null);
    }
  }
  mostrarTela('login');
})();
