const { DataTypes, Model } = require('sequelize');
const sequelize = require('../../models/server_relacional.js');

const Participante = sequelize.define('Participante', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  telefone: { type: DataTypes.STRING, allowNull: true }
}, 
{
  sequelize,
  freezeTableName: true,
  createdAt: 'criada_em',
  updatedAt: 'atualizada_em'
});

module.exports = Participante;
