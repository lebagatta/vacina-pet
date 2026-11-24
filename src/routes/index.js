import { Router } from 'express';
import admin from './admin.js';
import auth from './auth.js';
import cadastro from './cadastro.js';
import pets from './pets.js';
import tutores from './tutores.js';
import vacinas from './vacinas.js';

const router = Router();

router.use('/', admin); // /health e /admin/reset
router.use('/auth', auth);
router.use('/cadastro', cadastro);
router.use('/vacinas', vacinas);
router.use('/tutores', tutores);
router.use('/pets', pets);

export default router;
