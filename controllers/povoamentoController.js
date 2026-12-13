// Povoamento: executar uma única vez, com os dois bancos vazios
const sequelize = require('../models/server_relacional');
const { Participante, Espaco, Reserva } = require('../models/relacional');
const Equipamento = require('../models/nao_relacional/Equipamento');

const participantes = [
  { nome: 'Alexandre André', email: 'alexandre.andre@teste.com', telefone: '(92) 99999-0001' },
  { nome: 'Carla Emanuelle', email: 'carla.emanuelle@teste.com', telefone: '(92) 99999-0002' },
  { nome: 'Helena Silva', email: 'helena.silva@ifam.edu.br' }
];

const espacos = [
  { nome: 'Auditório', localizacao: 'Bloco A, térreo', capacidade_pessoas: 120 },
  { nome: 'Sala de Reuniões', localizacao: 'Bloco B, 1º andar', capacidade_pessoas: 12 },
  { nome: 'Laboratório', localizacao: 'Bloco C, 2º andar', capacidade_pessoas: 30 }
];

const equipamentos = [
  { nome: 'Caixa de Som Amplificada', categoria: 'AUDIO', quantidade_disponivel: 4,
    detalhes: { potencia: '200 W', conexoes: ['Bluetooth', 'P10', 'USB'] } },
  { nome: 'Microfone sem Fio', categoria: 'AUDIO', quantidade_disponivel: 2,
    detalhes: { frequencia: 'UHF', alcance: '50 m', alimentacao: '2 pilhas AA' } },
  { nome: 'Mesa de Som', categoria: 'AUDIO', quantidade_disponivel: 0,
    detalhes: { canais: 8, phantom_power: true } },
  { nome: 'Projetor Multimídia', categoria: 'VIDEO', quantidade_disponivel: 3,
    detalhes: { luminosidade: '3600 lumens', resolucao: '1920x1080', saidas: ['HDMI', 'VGA'] } },
  { nome: 'Filmadora Digital', categoria: 'VIDEO', quantidade_disponivel: 1,
    detalhes: { resolucao: '4K', zoom_optico: '20x' } },
  { nome: 'Televisor 55 polegadas', categoria: 'VIDEO', quantidade_disponivel: 0,
    detalhes: { tela: 'LED 55"', resolucao: '4K', entradas_hdmi: 3 } },
  { nome: 'Notebook', categoria: 'INFORMATICA', quantidade_disponivel: 10,
    detalhes: { processador: 'Intel Core i5', memoria: '16 GB', armazenamento: 'SSD 512 GB' } },
  { nome: 'Computador Desktop', categoria: 'INFORMATICA', quantidade_disponivel: 5,
    detalhes: { processador: 'AMD Ryzen 5', memoria: '8 GB', armazenamento: 'SSD 256 GB' } },
  { nome: 'Impressora Laser', categoria: 'INFORMATICA', quantidade_disponivel: 2,
    detalhes: { tipo: 'Monocromática', conexao: 'Wi-Fi', paginas_por_minuto: 30 } },
  { nome: 'Tablet', categoria: 'INFORMATICA', quantidade_disponivel: 6,
    detalhes: { tela: '10,4 polegadas', armazenamento: '64 GB' } }
];

exports.povoar = async (req, res) => {
  // Transação: se algo falhar, nenhum registro relacional é gravado
  await sequelize.transaction(async (transaction) => {
    const pessoas = [];
    for (const dados of participantes) pessoas.push(await Participante.create(dados, { transaction }));
    const [ana, bruno, carla] = pessoas;

    const locais = [];
    for (const dados of espacos) locais.push(await Espaco.create(dados, { transaction }));

    const criados = await Equipamento.insertMany(equipamentos);
    const equipamento = (nome) => criados.find((item) => item.nome === nome)._id.toString();

    const reservas = [
      { participante: ana, espaco: locais[0], equipamento: 'Projetor Multimídia',
        data_uso: '2027-01-11', periodo: 'MANHA', quantidade: 1, status: 'PENDENTE' },
      { participante: bruno, espaco: locais[1], equipamento: 'Microfone sem Fio',
        data_uso: '2027-01-12', periodo: 'TARDE', quantidade: 2, status: 'CONFIRMADA' },
      { participante: carla, espaco: locais[2], equipamento: 'Notebook',
        data_uso: '2027-01-13', periodo: 'NOITE', quantidade: 5, status: 'CANCELADA' }
    ];

    for (const item of reservas) {
      await Reserva.create({
        data_uso: item.data_uso,
        periodo: item.periodo,
        quantidade: item.quantidade,
        status: item.status,
        participante_id: item.participante.id,
        espaco_id: item.espaco.id,
        equipamento_mongodb_id: equipamento(item.equipamento)
      }, { transaction });
    }
  });

  res.redirect('/');
};
