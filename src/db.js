import { Low, Memory } from 'lowdb';

// Banco de dados em memória (LowDB + adaptador Memory).
// Os dados existem apenas enquanto o processo estiver rodando.
const dadosVazios = () => ({
  tutores: [],
  pets: [], // cada pet guarda em vacinaIds as vacinas selecionadas na carteira
  vacinas: [],
  aplicacoes: [],
});

export const db = new Low(new Memory(), dadosVazios());

export function limparDb() {
  db.data = dadosVazios();
}
