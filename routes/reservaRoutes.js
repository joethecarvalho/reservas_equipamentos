const express = require('express');
const controller = require('../controllers/reservaController');

const router = express.Router();

router.get('/', controller.gerenciar);
router.get('/nova/:equipamentoId', controller.formulario);
router.post('/nova/:equipamentoId', controller.criar);
router.get('/:id/confirmacao', controller.confirmacao);
router.post('/:id/status', controller.alterarStatus);

module.exports = router;
