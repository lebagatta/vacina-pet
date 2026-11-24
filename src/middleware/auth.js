import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { db } from '../db.js';
import { HttpError } from './errors.js';

export function assinarToken(tutor) {
  return jwt.sign({ sub: tutor.id }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
}

// Exige "Authorization: Bearer <token>" e disponibiliza o tutor em req.tutor.
export function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !token) {
    return next(new HttpError(401, 'NAO_AUTENTICADO', 'Informe o token de acesso no cabeçalho Authorization.'));
  }
  try {
    const { sub } = jwt.verify(token, config.jwtSecret);
    const tutor = db.data.tutores.find((t) => t.id === sub);
    if (!tutor) throw new Error('tutor inexistente');
    req.tutor = tutor;
    return next();
  } catch {
    return next(new HttpError(401, 'TOKEN_INVALIDO', 'Token inválido ou expirado. Faça login novamente.'));
  }
}
