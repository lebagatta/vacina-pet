export class HttpError extends Error {
  constructor(status, codigo, mensagem, detalhes) {
    super(mensagem);
    this.status = status;
    this.codigo = codigo;
    this.detalhes = detalhes;
  }
}

// Lança 400 quando a lista de erros de validação não está vazia.
export function exigirValido(erros) {
  if (erros.length > 0) {
    throw new HttpError(400, 'VALIDACAO_INVALIDA', 'Dados inválidos. Revise os campos informados.', erros);
  }
}

export function naoEncontrado(req, res, next) {
  next(new HttpError(404, 'ROTA_NAO_ENCONTRADA', `A rota ${req.method} ${req.originalUrl} não existe.`));
}

// eslint-disable-next-line no-unused-vars
export function tratadorErros(err, req, res, next) {
  if (err instanceof HttpError) {
    const erro = { codigo: err.codigo, mensagem: err.message };
    if (err.detalhes) erro.detalhes = err.detalhes;
    return res.status(err.status).json({ erro });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      erro: { codigo: 'JSON_INVALIDO', mensagem: 'O corpo da requisição não é um JSON válido.' },
    });
  }
  console.error(err);
  return res.status(500).json({
    erro: { codigo: 'ERRO_INTERNO', mensagem: 'Erro interno do servidor.' },
  });
}
