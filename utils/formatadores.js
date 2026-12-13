// data_uso é uma data sem horário (AAAA-MM-DD): formatar em UTC evita exibir o dia anterior
const data = (valor) => new Date(valor).toLocaleDateString('pt-BR', { timeZone: 'UTC' });

// criada_em e atualizada_em são instantes: exibidos no fuso do servidor
const dataHora = (valor) => new Date(valor).toLocaleString('pt-BR');

const PERIODOS = { MANHA: 'Manhã', TARDE: 'Tarde', NOITE: 'Noite' };
const periodo = (valor) => PERIODOS[valor] || valor;

const detalhe = (valor) => {
  if (Array.isArray(valor)) return valor.join(', ');
  if (valor !== null && typeof valor === 'object') return JSON.stringify(valor);
  if (typeof valor === 'boolean') return valor ? 'Sim' : 'Não';
  return String(valor);
};

module.exports = { data, dataHora, periodo, detalhe };
