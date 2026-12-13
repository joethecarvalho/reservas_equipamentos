const mongoose = require('mongoose');
const Equipamento = require('../models/nao_relacional/Equipamento');
const { naoEncontrado } = require('../utils/erros');

const CAMPOS_CARD = 'nome categoria quantidade_disponivel'; // o _id é incluído por padrão
const LIMITE = 6;

exports.listar = async (req, res) => {
  const equipamentos = await Equipamento.find({}, CAMPOS_CARD).sort({ nome: 1 }).limit(LIMITE);
  res.render('equipamentos/lista', { titulo: 'Equipamentos', equipamentos, termo: '' });
};

exports.pesquisar = async (req, res) => {
  const termo = String(req.query.termo || '').trim();
  if (!termo) return res.redirect('/');

  const equipamentos = await Equipamento.find({ $text: { $search: termo } }, CAMPOS_CARD)
    .sort({ nome: 1 })
    .limit(LIMITE);
  res.render('equipamentos/lista', { titulo: `Resultados para "${termo}"`, equipamentos, termo });
};

exports.detalhar = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return naoEncontrado(res, 'Equipamento não encontrado.');
  const equipamento = await Equipamento.findById(req.params.id);
  if (!equipamento) return naoEncontrado(res, 'Equipamento não encontrado.');
  res.render('equipamentos/detalhes', { titulo: equipamento.nome, equipamento });
};

exports.formularioQuantidade = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return naoEncontrado(res, 'Equipamento não encontrado.');
  const equipamento = await Equipamento.findById(req.params.id, 'nome quantidade_disponivel');
  if (!equipamento) return naoEncontrado(res, 'Equipamento não encontrado.');
  res.render('equipamentos/quantidade', { titulo: 'Alterar quantidade', equipamento, erro: null });
};

exports.alterarQuantidade = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return naoEncontrado(res, 'Equipamento não encontrado.');
  const equipamento = await Equipamento.findById(req.params.id, 'nome quantidade_disponivel');
  if (!equipamento) return naoEncontrado(res, 'Equipamento não encontrado.');

  const informado = String(req.body?.quantidade_disponivel ?? '').trim();
  const quantidade = Number(informado);
  if (informado === '' || !Number.isInteger(quantidade) || quantidade < 0) {
    return res.status(400).render('equipamentos/quantidade', {
      titulo: 'Alterar quantidade',
      equipamento,
      erro: 'Informe um número inteiro maior ou igual a 0.'
    });
  }

  // Atualiza somente a quantidade (o Mongoose também registra atualizada_em)
  await Equipamento.updateOne(
    { _id: equipamento._id },
    { $set: { quantidade_disponivel: quantidade } },
    { runValidators: true }
  );
  res.redirect(`/equipamentos/${equipamento._id}`);
};

exports.dashboard = async (req, res) => {
  const [total, indisponiveis, baixa, normal, audio, video, informatica] = await Promise.all([
    Equipamento.countDocuments(),
    Equipamento.countDocuments({ quantidade_disponivel: 0 }),
    Equipamento.countDocuments({ quantidade_disponivel: { $gt: 0, $lt: 3 } }),
    Equipamento.countDocuments({ quantidade_disponivel: { $gte: 3 } }),
    Equipamento.countDocuments({ categoria: 'AUDIO' }),
    Equipamento.countDocuments({ categoria: 'VIDEO' }),
    Equipamento.countDocuments({ categoria: 'INFORMATICA' })
  ]);

  res.render('equipamentos/dashboard', {
    titulo: 'Dashboard de Equipamentos',
    total, indisponiveis, baixa, normal, audio, video, informatica
  });
};
