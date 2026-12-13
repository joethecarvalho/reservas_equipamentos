const { DataTypes } = require('sequelize');
const sequelize = require('../../models/server_relacional.js');
const Participante = require('./Participante');
const Espaco = require('./Espaco');

const PERIODOS = ['MANHA', 'TARDE', 'NOITE'];
const STATUS = ['PENDENTE', 'CONFIRMADA', 'CANCELADA'];

const Reserva = sequelize.define('Reserva', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  data_uso: { type: DataTypes.DATEONLY, allowNull: false },
  periodo: { type: DataTypes.STRING, allowNull: false, validate: { isIn: [PERIODOS] } },
  quantidade: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
  status: { type: DataTypes.STRING, allowNull: false, defaultValue: 'PENDENTE', validate: { isIn: [STATUS] } },
  equipamento_mongodb_id: { type: DataTypes.STRING, allowNull: false }
}, 
{
  sequelize,
  freezeTableName: true,
  createdAt: 'criada_em',
  updatedAt: 'atualizada_em'
});

// Participante 1:N Reserva
Participante.hasMany(Reserva, { as: 'reservas', foreignKey: { name: 'participante_id', allowNull: false } });
Reserva.belongsTo(Participante, { as: 'participante', foreignKey: { name: 'participante_id', allowNull: false } });

// Espaco 1:N Reserva
Espaco.hasMany(Reserva, { as: 'reservas', foreignKey: { name: 'espaco_id', allowNull: false } });
Reserva.belongsTo(Espaco, { as: 'espaco', foreignKey: { name: 'espaco_id', allowNull: false } });

Reserva.PERIODOS = PERIODOS;
Reserva.STATUS = STATUS;

module.exports = Reserva;
