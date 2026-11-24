import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { db } from '../db.js';
import { assinarToken } from '../middleware/auth.js';
import { HttpError, exigirValido } from '../middleware/errors.js';
import { criarPet, perfilTutor, petPublico } from '../services/carteira.js';
import { validarPet, validarTutor } from '../services/validacao.js';

const router = Router();

// 2) Cadastro de Tutor + Pet (espécie e fase)
router.post('/', (req, res) => {
  const corpo = req.body || {};
  const tutorValidado = validarTutor(corpo.tutor, 'tutor');
  const petValidado = validarPet(corpo.pet, 'pet');
  exigirValido([...tutorValidado.erros, ...petValidado.erros]);

  const { nome, email, senha } = tutorValidado.valor;
  if (db.data.tutores.some((t) => t.email === email)) {
    throw new HttpError(409, 'EMAIL_JA_CADASTRADO', 'Já existe um tutor cadastrado com este e-mail.');
  }

  const tutor = { id: randomUUID(), nome, email, senhaHash: bcrypt.hashSync(senha, 8) };
  db.data.tutores.push(tutor);
  const pet = criarPet(tutor.id, petValidado.valor);

  res.status(201).json({ token: assinarToken(tutor), tutor: perfilTutor(tutor), pet: petPublico(pet) });
});

export default router;
