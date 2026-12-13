const express = require('express');
const controller = require('../controllers/equipamentoController');

const router = express.Router();

router.get('/', controller.listar);
router.get('/pesquisa', controller.pesquisar);
router.get('/dashboard', controller.dashboard);
router.get('/equipamentos/:id', controller.detalhar);
router.get('/equipamentos/:id/quantidade', controller.formularioQuantidade);
router.post('/equipamentos/:id/quantidade', controller.alterarQuantidade);

module.exports = router;
