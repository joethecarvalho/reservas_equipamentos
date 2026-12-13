function naoEncontrado(res, mensagem = 'Página não encontrada.') {
  return res.status(404).render('erro', { titulo: 'Não encontrado', mensagem });
}

module.exports = { naoEncontrado };
