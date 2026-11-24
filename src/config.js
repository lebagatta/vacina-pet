// Configuração central. Tudo pode ser ajustado por variáveis de ambiente.
export const config = {
  port: Number(process.env.PORT) || 3000,
  jwtSecret: process.env.JWT_SECRET || 'vacina-pet-segredo-de-desenvolvimento',
  jwtExpiresIn: '8h',

  // Fuso usado para descobrir "hoje" quando APP_TODAY não é informado.
  timeZone: process.env.APP_TIMEZONE || 'America/Sao_Paulo',

  // Congela a data de "hoje" (AAAA-MM-DD). Útil para testes externos determinísticos.
  hojeFixo: process.env.APP_TODAY?.trim() || null,

  // Habilita POST /api/admin/reset (restaura o banco em memória com os dados de teste).
  enableReset: process.env.ENABLE_RESET !== 'false',

  // Regras de negócio do calendário vacinal.
  regras: {
    dosesFilhote: 3,
    intervaloFilhoteDias: 28, // 4 semanas
    reforcoAnualDias: 365,
  },
};
