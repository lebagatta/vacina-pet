const semAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Aceita "Cão", "cao", "CÃO"... e devolve o valor canônico.
export function normalizarEspecie(valor) {
  if (typeof valor !== 'string') return null;
  const chave = semAcento(valor.trim());
  if (chave === 'cao') return 'Cão';
  if (chave === 'gato') return 'Gato';
  return null;
}

export function normalizarFase(valor) {
  if (typeof valor !== 'string') return null;
  const chave = semAcento(valor.trim());
  if (chave === 'filhote') return 'Filhote';
  if (chave === 'adulto') return 'Adulto';
  return null;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarTutor(entrada, prefixo = 'tutor') {
  const obj = entrada && typeof entrada === 'object' ? entrada : {};
  const nome = typeof obj.nome === 'string' ? obj.nome.trim() : '';
  const email = typeof obj.email === 'string' ? obj.email.trim().toLowerCase() : '';
  const senha = typeof obj.senha === 'string' ? obj.senha : '';
  const erros = [];
  if (nome.length < 2) erros.push({ campo: `${prefixo}.nome`, mensagem: 'Informe o nome do tutor (mínimo 2 caracteres).' });
  if (!EMAIL.test(email)) erros.push({ campo: `${prefixo}.email`, mensagem: 'Informe um e-mail válido.' });
  if (senha.length < 6) erros.push({ campo: `${prefixo}.senha`, mensagem: 'A senha deve ter no mínimo 6 caracteres.' });
  return { erros, valor: { nome, email, senha } };
}

export function validarPet(entrada, prefixo = 'pet') {
  const obj = entrada && typeof entrada === 'object' ? entrada : {};
  const nome = typeof obj.nome === 'string' ? obj.nome.trim() : '';
  const especie = normalizarEspecie(obj.especie);
  const fase = normalizarFase(obj.fase);
  const erros = [];
  if (nome.length < 1) erros.push({ campo: `${prefixo}.nome`, mensagem: 'Informe o nome do pet.' });
  if (!especie) erros.push({ campo: `${prefixo}.especie`, mensagem: 'A espécie deve ser "Cão" ou "Gato".' });
  if (!fase) erros.push({ campo: `${prefixo}.fase`, mensagem: 'A fase deve ser "Filhote" ou "Adulto".' });
  return { erros, valor: { nome, especie, fase } };
}
