import { Router } from 'express';
import { db } from '../db.js';
import { autenticar } from '../middleware/auth.js';
import { HttpError, exigirValido } from '../middleware/errors.js';
import {
  aplicacaoPublica,
  buscarVacina,
  carteiraDoPet,
  criarPet,
  historicoDoPet,
  itensDoPet,
  lembretesDoPet,
  petPublico,
  petsDoTutor,
  registrarAplicacao,
  removerVacina,
  resumoVip,
  selecionarVacina,
} from '../services/carteira.js';
import { hoje } from '../services/datas.js';
import { validarPet } from '../services/validacao.js';

const router = Router();
router.use(autenticar);

// Pets de outro tutor são tratados como inexistentes (não vazamos a existência do recurso).
function petDoTutor(req) {
  const pet = db.data.pets.find((p) => p.id === req.params.petId && p.tutorId === req.tutor.id);
  if (!pet) throw new HttpError(404, 'PET_NAO_ENCONTRADO', 'Pet não encontrado.');
  return pet;
}

function exigirVacinaId(valor) {
  exigirValido(
    typeof valor === 'string' && valor.trim() ? [] : [{ campo: 'vacinaId', mensagem: 'Informe o id da vacina.' }],
  );
  return valor.trim();
}

// ----- Cadastro de pets adicionais -----

router.get('/', (req, res) => {
  res.json(petsDoTutor(req.tutor.id).map(petPublico));
});

router.post('/', (req, res) => {
  const { erros, valor } = validarPet(req.body, 'pet');
  exigirValido(erros);
  res.status(201).json(petPublico(criarPet(req.tutor.id, valor)));
});

// ----- 3) Carteira de vacinação -----

router.get('/:petId/carteira', (req, res) => {
  res.json(carteiraDoPet(petDoTutor(req)));
});

router.post('/:petId/carteira/vacinas', (req, res) => {
  const pet = petDoTutor(req);
  selecionarVacina(pet, exigirVacinaId(req.body?.vacinaId));
  res.status(201).json(carteiraDoPet(pet));
});

router.delete('/:petId/carteira/vacinas/:vacinaId', (req, res) => {
  const pet = petDoTutor(req);
  removerVacina(pet, req.params.vacinaId);
  res.json(carteiraDoPet(pet));
});

// ----- 4) Registro de aplicação -----

router.get('/:petId/aplicacoes', (req, res) => {
  const pet = petDoTutor(req);
  res.json(
    historicoDoPet(pet.id).map((a) => ({ ...aplicacaoPublica(a), vacinaNome: buscarVacina(a.vacinaId)?.nome })),
  );
});

router.post('/:petId/aplicacoes', (req, res) => {
  const pet = petDoTutor(req);
  const vacinaId = exigirVacinaId(req.body?.vacinaId);
  const hojeStr = hoje();
  const dataAplicacao = req.body.dataAplicacao ?? hojeStr;

  const aplicacao = registrarAplicacao(pet, vacinaId, dataAplicacao, hojeStr);
  const item = itensDoPet(pet, hojeStr).find((i) => i.vacina.id === vacinaId);

  res.status(201).json({
    aplicacao: aplicacaoPublica(aplicacao),
    proximaDose: item.proximaDose, // data do próximo lembrete já calculada
    item,
    lembretes: lembretesDoPet(pet, hojeStr),
    tutor: resumoVip(req.tutor.id, hojeStr),
  });
});

export default router;
