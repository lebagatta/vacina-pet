import { randomUUID } from 'node:crypto';
import { db } from '../db.js';
import { HttpError } from '../middleware/errors.js';
import { hoje, isDataValida } from './datas.js';
import { dicasExclusivas } from './dicas.js';
import { lembreteDoItem, montarItem, ordenarLembretes, proximaDose } from './regras.js';

// ---------- Serialização ----------

export const petPublico = (p) => ({ id: p.id, nome: p.nome, especie: p.especie, fase: p.fase });

export const vacinaPublica = (v) => ({
  id: v.id,
  nome: v.nome,
  descricao: v.descricao,
  especies: v.especies,
});

export const aplicacaoPublica = (a) => ({
  id: a.id,
  petId: a.petId,
  vacinaId: a.vacinaId,
  doseNumero: a.doseNumero,
  tipo: a.tipo,
  dataAplicacao: a.dataAplicacao,
  dataPrevista: a.dataPrevista,
  noPrazo: a.noPrazo,
});

// ---------- Consultas ----------

export const buscarVacina = (id) => db.data.vacinas.find((v) => v.id === id);

export const petsDoTutor = (tutorId) => db.data.pets.filter((p) => p.tutorId === tutorId);

export function aplicacoesDaVacina(petId, vacinaId) {
  return db.data.aplicacoes
    .filter((a) => a.petId === petId && a.vacinaId === vacinaId)
    .sort((a, b) => a.doseNumero - b.doseNumero);
}

export function historicoDoPet(petId) {
  return db.data.aplicacoes
    .filter((a) => a.petId === petId)
    .sort((a, b) => b.dataAplicacao.localeCompare(a.dataAplicacao) || b.doseNumero - a.doseNumero);
}

export function itensDoPet(pet, hojeStr = hoje()) {
  return pet.vacinaIds.map((vid) => montarItem(pet, buscarVacina(vid), aplicacoesDaVacina(pet.id, vid), hojeStr));
}

export function lembretesDoPet(pet, hojeStr = hoje()) {
  return ordenarLembretes(itensDoPet(pet, hojeStr).map((item) => lembreteDoItem(pet, item)));
}

export function lembretesDoTutor(tutorId, hojeStr = hoje()) {
  return ordenarLembretes(petsDoTutor(tutorId).flatMap((pet) => lembretesDoPet(pet, hojeStr)));
}

export function carteiraDoPet(pet, hojeStr = hoje()) {
  const itens = itensDoPet(pet, hojeStr);
  return {
    hoje: hojeStr,
    pet: petPublico(pet),
    vacinasDisponiveis: db.data.vacinas
      .filter((v) => v.especies.includes(pet.especie))
      .map((v) => ({ ...vacinaPublica(v), selecionada: pet.vacinaIds.includes(v.id) })),
    itens,
    lembretes: ordenarLembretes(itens.map((item) => lembreteDoItem(pet, item))),
  };
}

// ---------- Tutor VIP ("Vacinação em Dia") ----------
//
// O tutor é VIP quando, ao mesmo tempo:
//   1. já registrou ao menos uma aplicação;
//   2. nenhuma dose dos seus pets está atrasada hoje;
//   3. a última aplicação de cada vacina de cada pet foi registrada dentro do prazo.
export function situacaoVip(tutorId, hojeStr = hoje()) {
  const pets = petsDoTutor(tutorId);
  const ids = new Set(pets.map((p) => p.id));
  if (!db.data.aplicacoes.some((a) => ids.has(a.petId))) {
    return { vip: false, motivo: 'SEM_APLICACOES_REGISTRADAS' };
  }
  if (pets.some((p) => itensDoPet(p, hojeStr).some((i) => i.status === 'ATRASADA'))) {
    return { vip: false, motivo: 'DOSE_ATRASADA' };
  }
  const ultimaForaDoPrazo = pets.some((p) =>
    p.vacinaIds.some((vid) => aplicacoesDaVacina(p.id, vid).at(-1)?.noPrazo === false),
  );
  if (ultimaForaDoPrazo) return { vip: false, motivo: 'ULTIMA_DOSE_FORA_DO_PRAZO' };
  return { vip: true, motivo: 'VACINACAO_EM_DIA' };
}

export function resumoVip(tutorId, hojeStr = hoje()) {
  const { vip, motivo } = situacaoVip(tutorId, hojeStr);
  return { vip, selo: vip ? 'Tutor VIP' : null, motivoStatusVip: motivo };
}

export function perfilTutor(tutor, hojeStr = hoje()) {
  const resumo = resumoVip(tutor.id, hojeStr);
  return {
    id: tutor.id,
    nome: tutor.nome,
    email: tutor.email,
    ...resumo,
    pets: petsDoTutor(tutor.id).map(petPublico),
    dicasExclusivas: resumo.vip ? dicasExclusivas() : [],
  };
}

// ---------- Comandos ----------

export function criarPet(tutorId, { nome, especie, fase }) {
  const pet = { id: randomUUID(), tutorId, nome, especie, fase, vacinaIds: [] };
  db.data.pets.push(pet);
  return pet;
}

export function selecionarVacina(pet, vacinaId) {
  const vacina = buscarVacina(vacinaId);
  if (!vacina) throw new HttpError(404, 'VACINA_NAO_ENCONTRADA', 'Vacina não encontrada.');
  if (!vacina.especies.includes(pet.especie)) {
    throw new HttpError(
      422,
      'VACINA_INCOMPATIVEL_COM_ESPECIE',
      `A vacina ${vacina.nome} não é indicada para ${pet.especie === 'Cão' ? 'cães' : 'gatos'}.`,
    );
  }
  if (pet.vacinaIds.includes(vacinaId)) {
    throw new HttpError(409, 'VACINA_JA_SELECIONADA', 'Esta vacina já está na carteira do pet.');
  }
  pet.vacinaIds.push(vacinaId);
}

export function removerVacina(pet, vacinaId) {
  if (!pet.vacinaIds.includes(vacinaId)) {
    throw new HttpError(404, 'VACINA_FORA_DA_CARTEIRA', 'Esta vacina não está na carteira do pet.');
  }
  if (aplicacoesDaVacina(pet.id, vacinaId).length > 0) {
    throw new HttpError(
      409,
      'VACINA_COM_APLICACOES',
      'Não é possível remover uma vacina que já tem aplicações registradas.',
    );
  }
  pet.vacinaIds = pet.vacinaIds.filter((id) => id !== vacinaId);
}

// Confirma uma dose aplicada. A data prevista vem das regras de negócio; a aplicação é
// "no prazo" quando feita até a data prevista (a 1ª dose de uma vacina não tem prazo).
export function registrarAplicacao(pet, vacinaId, dataAplicacao, hojeStr = hoje()) {
  if (!pet.vacinaIds.includes(vacinaId)) {
    throw new HttpError(
      422,
      'VACINA_FORA_DA_CARTEIRA',
      'Selecione a vacina na carteira do pet antes de registrar a aplicação.',
    );
  }
  if (!isDataValida(dataAplicacao)) {
    throw new HttpError(400, 'VALIDACAO_INVALIDA', 'Dados inválidos. Revise os campos informados.', [
      { campo: 'dataAplicacao', mensagem: 'Informe uma data válida no formato AAAA-MM-DD.' },
    ]);
  }
  if (dataAplicacao > hojeStr) {
    throw new HttpError(422, 'DATA_NO_FUTURO', 'A data da aplicação não pode estar no futuro.');
  }

  const anteriores = aplicacoesDaVacina(pet.id, vacinaId);
  const ultima = anteriores.at(-1);
  if (ultima && dataAplicacao === ultima.dataAplicacao) {
    throw new HttpError(409, 'APLICACAO_DUPLICADA', 'Já existe uma aplicação desta vacina registrada nesta data.');
  }
  if (ultima && dataAplicacao < ultima.dataAplicacao) {
    throw new HttpError(
      422,
      'DATA_ANTERIOR_A_ULTIMA_APLICACAO',
      'A data da aplicação não pode ser anterior à última aplicação registrada desta vacina.',
    );
  }

  const prox = proximaDose(pet, anteriores);
  const aplicacao = {
    id: randomUUID(),
    petId: pet.id,
    vacinaId,
    doseNumero: prox.numero,
    tipo: prox.tipo,
    dataAplicacao,
    dataPrevista: prox.dataPrevista,
    noPrazo: prox.dataPrevista === null || dataAplicacao <= prox.dataPrevista,
    registradoEm: new Date().toISOString(),
  };
  db.data.aplicacoes.push(aplicacao);
  return aplicacao;
}
