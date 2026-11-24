const CHAVE_TOKEN = 'vacinapet.token';

export const getToken = () => {
  try { return localStorage.getItem(CHAVE_TOKEN); } catch { return null; }
};

export const setToken = (token) => {
  try {
    if (token) localStorage.setItem(CHAVE_TOKEN, token);
    else localStorage.removeItem(CHAVE_TOKEN);
  } catch { /* armazenamento indisponível: o login vale só até recarregar a página */ }
};

// Chama a API REST (/api) e converte erros em exceções com status, codigo e detalhes.
export async function api(metodo, caminho, corpo) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const resposta = await fetch(`/api${caminho}`, {
    method: metodo,
    headers,
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });

  if (resposta.status === 204) return null;
  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    const erro = new Error(dados?.erro?.mensagem || 'Não foi possível concluir a operação. Tente novamente.');
    erro.status = resposta.status;
    erro.codigo = dados?.erro?.codigo;
    erro.detalhes = dados?.erro?.detalhes;
    throw erro;
  }
  return dados;
}
