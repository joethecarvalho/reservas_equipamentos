const { DataTypes, Model } = require('sequelize');
const sequelize = require('../../models/server_relacional.js');

const Espaco = sequelize.define('Espaco', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nome: { type: DataTypes.STRING, allowNull: false },
  localizacao: { type: DataTypes.STRING, allowNull: false },
  capacidade_pessoas: { type: DataTypes.INTEGER, allowNull: false }
}, 
{
  sequelize,
  freezeTableName: true,
  createdAt: 'criada_em',
  updatedAt: 'atualizada_em'
});

module.exports = Espaco;
