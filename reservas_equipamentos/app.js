const path = require('path');
const express = require('express');
const sequelize = require('./models/server_relacional');
const conectarMongoDB = require('./models/server_nao_relacional');
require('./models/relacional');
const Equipamento = require('./models/nao_relacional/Equipamento');

const app = express();
const PORTA = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.locals.formatar = require('./utils/formatadores');
app.locals.termo = '';

app.use(express.urlencoded({ extended: false }));

// Bootstrap e Bootstrap Icons servidos localmente (funcionam sem internet)
app.use('/bootstrap', express.static(path.join(__dirname, 'node_modules/bootstrap/dist')));
app.use('/bootstrap-icons', express.static(path.join(__dirname, 'node_modules/bootstrap-icons/font')));

app.use('/', require('./routes/equipamentoRoutes'));
app.use('/reservas', require('./routes/reservaRoutes'));
app.use('/povoamento', require('./routes/povoamentoRoutes'));

app.use((req, res) => require('./utils/erros').naoEncontrado(res));

app.use((erro, req, res, next) => {
  console.error(erro);
  res.status(500).render('erro', { titulo: 'Erro', mensagem: 'Não foi possível concluir a operação.' });
});

async function iniciar() {
  await sequelize.authenticate();
  await sequelize.sync();      // cria as tabelas que ainda não existem
  await conectarMongoDB();
  await Equipamento.init();    // garante o índice de texto antes da primeira pesquisa
  app.listen(PORTA, () => console.log(`Aplicação em http://localhost:${PORTA}`));
}

iniciar().catch((erro) => {
  console.error('Falha ao iniciar a aplicação:', erro.message);
  process.exit(1);
});
