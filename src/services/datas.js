import { config } from '../config.js';

// Todas as datas do sistema são strings AAAA-MM-DD (sem hora), evitando problemas de fuso.

const FORMATO = /^\d{4}-\d{2}-\d{2}$/;

export function isDataValida(valor) {
  if (typeof valor !== 'string' || !FORMATO.test(valor)) return false;
  const [a, m, d] = valor.split('-').map(Number);
  const dt = new Date(Date.UTC(a, m - 1, d));
  return dt.getUTCFullYear() === a && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

// "Hoje" no fuso configurado, ou a data fixa definida em APP_TODAY.
export function hoje() {
  if (config.hojeFixo) return config.hojeFixo;
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: config.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function somarDias(data, dias) {
  const [a, m, d] = data.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d + dias)).toISOString().slice(0, 10);
}

// Diferença a - b, em dias inteiros.
export function diferencaEmDias(a, b) {
  const utc = (s) => {
    const [ano, mes, dia] = s.split('-').map(Number);
    return Date.UTC(ano, mes - 1, dia);
  };
  return Math.round((utc(a) - utc(b)) / 86400000);
}
