import { Router } from 'express';
import { db } from '../db.js';
import { HttpError } from '../middleware/errors.js';
import { vacinaPublica } from '../services/carteira.js';
import { normalizarEspecie } from '../services/validacao.js';

const router = Router();

// Catálogo de vacinas (público). Filtro opcional: ?especie=Cão|Gato
router.get('/', (req, res) => {
  let vacinas = db.data.vacinas;
  if (req.query.especie !== undefined) {
    const especie = normalizarEspecie(String(req.query.especie));
    if (!especie) {
      throw new HttpError(400, 'VALIDACAO_INVALIDA', 'Dados inválidos. Revise os campos informados.', [
        { campo: 'especie', mensagem: 'A espécie deve ser "Cão" ou "Gato".' },
      ]);
    }
    vacinas = vacinas.filter((v) => v.especies.includes(especie));
  }
  res.json(vacinas.map(vacinaPublica));
});

export default router;
