import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { db } from '../db.js';
import { assinarToken } from '../middleware/auth.js';
import { HttpError, exigirValido } from '../middleware/errors.js';
import { perfilTutor } from '../services/carteira.js';

const router = Router();

// 1) Login do tutor
router.post('/login', (req, res) => {
  const { email, senha } = req.body || {};
  const erros = [];
  if (typeof email !== 'string' || !email.trim()) erros.push({ campo: 'email', mensagem: 'Informe o e-mail.' });
  if (typeof senha !== 'string' || !senha) erros.push({ campo: 'senha', mensagem: 'Informe a senha.' });
  exigirValido(erros);

  const tutor = db.data.tutores.find((t) => t.email === email.trim().toLowerCase());
  if (!tutor || !bcrypt.compareSync(senha, tutor.senhaHash)) {
    throw new HttpError(401, 'CREDENCIAIS_INVALIDAS', 'E-mail ou senha incorretos.');
  }
  res.json({ token: assinarToken(tutor), tutor: perfilTutor(tutor) });
});

export default router;
