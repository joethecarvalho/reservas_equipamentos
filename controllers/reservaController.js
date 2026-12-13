const mongoose = require('mongoose');
const { Op } = require('sequelize');
const { Participante, Espaco, Reserva } = require('../models/relacional');
const Equipamento = require('../models/nao_relacional/Equipamento');
const { naoEncontrado } = require('../utils/erros');

// Simula o usuário autenticado: é localizado pelo e-mail cadastrado no povoamento
const EMAIL_USUARIO_LOGADO = 'ana.souza@exemplo.com';

async function buscarEquipamento(id) {
  if (!mongoose.isValidObjectId(id)) return null;
  return Equipamento.findById(id, 'nome categoria quantidade_disponivel');
}

async function renderizarFormulario(res, equipamento, erro = null, valores = {}) {
  const espacos = await Espaco.findAll({ order: [['nome', 'ASC']] });
  res.status(erro ? 400 : 200).render('reservas/formulario', {
    titulo: 'Reservar equipamento',
    equipamento, espacos, erro, valores,
    periodos: Reserva.PERIODOS
  });
}

exports.formulario = async (req, res) => {
  const equipamento = await buscarEquipamento(req.params.equipamentoId);
  if (!equipamento) return naoEncontrado(res, 'Equipamento não encontrado.');
  await renderizarFormulario(res, equipamento);
};

exports.criar = async (req, res) => {
  const equipamento = await buscarEquipamento(req.params.equipamentoId);
  if (!equipamento) return naoEncontrado(res, 'Equipamento não encontrado.');
  if (equipamento.quantidade_disponivel === 0) return renderizarFormulario(res, equipamento);

  const valores = req.body || {};
  const { data_uso, periodo, espaco_id } = valores;
  const quantidade = Number(valores.quantidade);

  const dataValida = /^\d{4}-\d{2}-\d{2}$/.test(data_uso || '')
    && !Number.isNaN(Date.parse(data_uso))
    && new Date(data_uso).toISOString().startsWith(data_uso);
  const espaco = espaco_id ? await Espaco.findByPk(espaco_id) : null;

  let erro = null;
  if (!dataValida) erro = 'Informe uma data de uso válida.';
  else if (!Reserva.PERIODOS.includes(periodo)) erro = 'Selecione um período.';
  else if (!Number.isInteger(quantidade) || quantidade < 1 || quantidade > equipamento.quantidade_disponivel) {
    erro = `A quantidade deve estar entre 1 e ${equipamento.quantidade_disponivel}.`;
  } else if (!espaco) erro = 'Selecione um espaço cadastrado.';
  if (erro) return renderizarFormulario(res, equipamento, erro, valores);

  const participante = await Participante.findOne({ where: { email: EMAIL_USUARIO_LOGADO } });
  if (!participante) {
    return renderizarFormulario(res, equipamento, 'Usuário não encontrado. Execute o povoamento.', valores);
  }

  // O status PENDENTE vem do valor padrão do modelo; a quantidade do equipamento não é alterada
  const reserva = await Reserva.create({
    data_uso,
    periodo,
    quantidade,
    participante_id: participante.id,
    espaco_id: espaco.id,
    equipamento_mongodb_id: equipamento._id.toString()
  });

  res.redirect(`/reservas/${reserva.id}/confirmacao`);
};

// Junta os dados dos dois bancos para uma reserva
async function detalharReserva(reserva) {
  const [participante, espaco, equipamento] = await Promise.all([
    reserva.getParticipante(),
    reserva.getEspaco(),
    Equipamento.findById(reserva.equipamento_mongodb_id, 'nome')
  ]);
  return {
    reserva,
    participante,
    espaco,
    nomeEquipamento: equipamento ? equipamento.nome : 'Equipamento não encontrado'
  };
}

exports.confirmacao = async (req, res) => {
  const reserva = await Reserva.findByPk(req.params.id);
  if (!reserva) return naoEncontrado(res, 'Reserva não encontrada.');
  res.render('reservas/confirmacao', { titulo: 'Reserva registrada', ...(await detalharReserva(reserva)) });
};

exports.gerenciar = async (req, res) => {
  const reservas = await Reserva.findAll({
    where: { status: { [Op.in]: Reserva.STATUS } },
    order: [['criada_em', 'DESC'], ['id', 'DESC']]
  });
  const itens = await Promise.all(reservas.map(detalharReserva));

  const espacos = await Espaco.findAll({ order: [['nome', 'ASC']] });
  const reservasPorEspaco = await Promise.all(espacos.map(async (espaco) => ({
    nome: espaco.nome,
    total: await espaco.countReservas()
  })));

  res.render('reservas/gerenciamento', {
    titulo: 'Gerenciamento de Reservas',
    itens, reservasPorEspaco,
    listaStatus: Reserva.STATUS
  });
};

exports.alterarStatus = async (req, res) => {
  const { status } = req.body || {};
  if (!Reserva.STATUS.includes(status)) {
    return res.status(400).render('erro', { titulo: 'Requisição inválida', mensagem: 'Status inválido.' });
  }
  const reserva = await Reserva.findByPk(req.params.id);
  if (!reserva) return naoEncontrado(res, 'Reserva não encontrada.');

  await reserva.update({ status });
  res.redirect('/reservas');
};
