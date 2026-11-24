import { config } from '../config.js';
import { diferencaEmDias, somarDias } from './datas.js';

// Regras puras do calendário vacinal (sem acesso ao banco).
//
//  - Filhote: protocolo de 3 doses, com 28 dias (4 semanas) entre cada dose.
//  - Adulto (ou filhote que concluiu a 3ª dose): próximo reforço 365 dias após a última aplicação.

const { dosesFilhote, intervaloFilhoteDias, reforcoAnualDias } = config.regras;

// DOSE_FILHOTE   -> doses 1 a 3 de um pet Filhote
// DOSE_ANUAL     -> primeira aplicação registrada de um pet Adulto
// REFORCO_ANUAL  -> qualquer aplicação seguinte do ciclo anual
export function tipoDaDose(pet, numero) {
  if (pet.fase === 'Filhote' && numero <= dosesFilhote) return 'DOSE_FILHOTE';
  return numero === 1 ? 'DOSE_ANUAL' : 'REFORCO_ANUAL';
}

function intervaloAteDose(pet, numero) {
  return tipoDaDose(pet, numero) === 'DOSE_FILHOTE' ? intervaloFilhoteDias : reforcoAnualDias;
}

// Próxima dose esperada, a partir das aplicações já feitas (ordenadas por doseNumero).
// dataPrevista é null enquanto não existe nenhuma aplicação (a 1ª dose não tem prazo).
export function proximaDose(pet, aplicacoes) {
  const ultima = aplicacoes.at(-1);
  const numero = aplicacoes.length + 1;
  return {
    numero,
    tipo: tipoDaDose(pet, numero),
    dataPrevista: ultima ? somarDias(ultima.dataAplicacao, intervaloAteDose(pet, numero)) : null,
  };
}

// Monta o item da carteira de uma vacina: doses aplicadas, próxima dose e status.
export function montarItem(pet, vacina, aplicacoes, hojeStr) {
  const aplicadas = [...aplicacoes].sort((a, b) => a.doseNumero - b.doseNumero);
  const prox = proximaDose(pet, aplicadas);

  let status = 'PRIMEIRA_DOSE_PENDENTE';
  let diasRestantes = null;
  let diasAtraso = 0;
  if (prox.dataPrevista) {
    diasRestantes = diferencaEmDias(prox.dataPrevista, hojeStr);
    status = diasRestantes < 0 ? 'ATRASADA' : 'EM_DIA';
    diasAtraso = diasRestantes < 0 ? -diasRestantes : 0;
  }

  const doses = aplicadas.map((a) => ({
    numero: a.doseNumero,
    tipo: a.tipo,
    status: 'APLICADA',
    dataPrevista: a.dataPrevista,
    dataAplicacao: a.dataAplicacao,
    noPrazo: a.noPrazo,
    projetada: false,
  }));

  doses.push({
    numero: prox.numero,
    tipo: prox.tipo,
    status: status === 'ATRASADA' ? 'ATRASADA' : 'PENDENTE',
    dataPrevista: prox.dataPrevista,
    dataAplicacao: null,
    noPrazo: null,
    projetada: false,
  });

  // Doses restantes do protocolo de filhote, com datas estimadas em cadeia (+28 dias).
  if (pet.fase === 'Filhote') {
    let base = prox.dataPrevista;
    for (let n = prox.numero + 1; n <= dosesFilhote; n += 1) {
      base = base ? somarDias(base, intervaloFilhoteDias) : null;
      doses.push({
        numero: n,
        tipo: 'DOSE_FILHOTE',
        status: 'PENDENTE',
        dataPrevista: base,
        dataAplicacao: null,
        noPrazo: null,
        projetada: true,
      });
    }
  }

  return {
    vacina: { id: vacina.id, nome: vacina.nome, descricao: vacina.descricao, especies: vacina.especies },
    ciclo: pet.fase === 'Filhote' && prox.numero <= dosesFilhote ? 'FILHOTE' : 'ANUAL',
    status,
    diasAtraso,
    dosesAplicadas: aplicadas.length,
    proximaDose: { ...prox, diasRestantes },
    doses,
  };
}

export function lembreteDoItem(pet, item) {
  return {
    petId: pet.id,
    petNome: pet.nome,
    vacinaId: item.vacina.id,
    vacinaNome: item.vacina.nome,
    numero: item.proximaDose.numero,
    tipo: item.proximaDose.tipo,
    dataPrevista: item.proximaDose.dataPrevista,
    diasRestantes: item.proximaDose.diasRestantes,
    status: item.status,
  };
}

// Atrasados primeiro, depois por data; lembretes sem data (1ª dose) ao final.
export function ordenarLembretes(lembretes) {
  const peso = (l) => (l.status === 'ATRASADA' ? 0 : l.dataPrevista ? 1 : 2);
  return [...lembretes].sort(
    (a, b) => peso(a) - peso(b) || (a.dataPrevista || '').localeCompare(b.dataPrevista || ''),
  );
}
