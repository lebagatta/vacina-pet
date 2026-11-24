import bcrypt from 'bcryptjs';
import { db, limparDb } from './db.js';
import { registrarAplicacao } from './services/carteira.js';
import { hoje, somarDias } from './services/datas.js';

export const SENHA_PADRAO = 'senha123';

const VACINAS = [
  {
    id: 'vac-v10',
    nome: 'V10 (Polivalente)',
    especies: ['Cão'],
    descricao:
      'Protege os cães contra cinomose, parvovirose, hepatite infecciosa, leptospirose e outras doenças graves.',
  },
  {
    id: 'vac-antirrabica',
    nome: 'Antirrábica',
    especies: ['Cão', 'Gato'],
    descricao:
      'Protege contra a raiva, doença fatal que também pode atingir as pessoas. Reforço todos os anos.',
  },
  {
    id: 'vac-triplice-felina',
    nome: 'Tríplice Felina',
    especies: ['Gato'],
    descricao: 'Protege os gatos contra panleucopenia, rinotraqueíte e calicivirose.',
  },
];

// Popula o banco em memória. As datas são relativas a "hoje", então os cenários
// (filhote, VIP e atrasado) se mantêm verdadeiros em qualquer dia de execução.
export function popularDb() {
  limparDb();
  const h = hoje();
  const dia = (n) => somarDias(h, n);
  const senhaHash = bcrypt.hashSync(SENHA_PADRAO, 8);

  db.data.vacinas = VACINAS.map((v) => ({ ...v }));

  db.data.tutores.push(
    { id: 'tutor-ana', nome: 'Ana Souza', email: 'ana.filhote@example.com', senhaHash },
    { id: 'tutor-bruno', nome: 'Bruno Lima', email: 'bruno.vip@example.com', senhaHash },
    { id: 'tutor-carla', nome: 'Carla Mendes', email: 'carla.pendente@example.com', senhaHash },
  );

  const thor = { id: 'pet-thor', tutorId: 'tutor-ana', nome: 'Thor', especie: 'Cão', fase: 'Filhote', vacinaIds: ['vac-v10', 'vac-antirrabica'] };
  const mia = { id: 'pet-mia', tutorId: 'tutor-bruno', nome: 'Mia', especie: 'Gato', fase: 'Adulto', vacinaIds: ['vac-triplice-felina', 'vac-antirrabica'] };
  const rex = { id: 'pet-rex', tutorId: 'tutor-carla', nome: 'Rex', especie: 'Cão', fase: 'Adulto', vacinaIds: ['vac-v10', 'vac-antirrabica'] };
  db.data.pets.push(thor, mia, rex);

  // Ana — Thor (filhote): V10 com 2 das 3 doses (dose 2 aplicada exatamente no prazo);
  // Antirrábica ainda sem aplicação. Próxima dose da V10 (3ª): hoje + 26 dias.
  registrarAplicacao(thor, 'vac-v10', dia(-30), h);
  registrarAplicacao(thor, 'vac-v10', dia(-2), h);

  // Bruno — Mia (adulta): tudo em dia. Tríplice Felina aplicada há 565 dias e reforçada há 200
  // (exatamente no prazo); Antirrábica há 100 dias. Reforços em hoje + 165 e hoje + 265.
  registrarAplicacao(mia, 'vac-triplice-felina', dia(-565), h);
  registrarAplicacao(mia, 'vac-triplice-felina', dia(-200), h);
  registrarAplicacao(mia, 'vac-antirrabica', dia(-100), h);

  // Carla — Rex (adulto): V10 aplicada há 400 dias, reforço venceu há 35 dias (ATRASADA);
  // Antirrábica aplicada há 300 dias, reforço em hoje + 65.
  registrarAplicacao(rex, 'vac-v10', dia(-400), h);
  registrarAplicacao(rex, 'vac-antirrabica', dia(-300), h);
}
