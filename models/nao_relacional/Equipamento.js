const mongoose = require('mongoose');

const CATEGORIAS = ['AUDIO', 'VIDEO', 'INFORMATICA'];

const equipamentoSchema = new mongoose.Schema({
  nome: { type: String, required: true, trim: true },
  categoria: { type: String, required: true, enum: CATEGORIAS },
  quantidade_disponivel: { type: Number, required: true, min: 0 },
  detalhes: { type: mongoose.Schema.Types.Mixed }
}, {
  timestamps: { createdAt: 'criada_em', updatedAt: 'atualizada_em' }
});

// Índice de texto usado pela pesquisa por nome
equipamentoSchema.index({ nome: 'text' }, { default_language: 'portuguese' });

const Equipamento = mongoose.model('Equipamento', equipamentoSchema);
Equipamento.CATEGORIAS = CATEGORIAS;

module.exports = Equipamento;