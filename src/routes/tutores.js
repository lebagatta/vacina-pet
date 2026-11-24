import { Router } from 'express';
import { autenticar } from '../middleware/auth.js';
import { lembretesDoTutor, perfilTutor } from '../services/carteira.js';

const router = Router();
router.use(autenticar);

// Perfil do tutor logado: pets, selo "Tutor VIP" e dicas exclusivas (somente VIP).
router.get('/me', (req, res) => {
  res.json(perfilTutor(req.tutor));
});

// Próximos lembretes de todos os pets do tutor (atrasados primeiro).
router.get('/me/lembretes', (req, res) => {
  res.json(lembretesDoTutor(req.tutor.id));
});

export default router;
