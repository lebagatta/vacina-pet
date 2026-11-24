import { Router } from 'express';
import { config } from '../config.js';
import { HttpError } from '../middleware/errors.js';
import { popularDb } from '../seed.js';
import { hoje } from '../services/datas.js';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', hoje: hoje(), banco: 'memoria' });
});

// Restaura o banco em memória com os dados de teste (útil entre execuções de testes externos).
router.post('/admin/reset', (req, res) => {
  if (!config.enableReset) {
    throw new HttpError(403, 'RESET_DESABILITADO', 'O reset do banco está desabilitado (ENABLE_RESET=false).');
  }
  popularDb();
  res.json({ mensagem: 'Banco em memória restaurado com os dados de teste.' });
});

export default router;
