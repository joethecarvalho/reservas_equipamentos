const express = require('express');
const controller = require('../controllers/povoamentoController');

const router = express.Router();

router.get('/', controller.povoar);

module.exports = router;
