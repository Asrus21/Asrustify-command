// Lógica pura do !quempediu: aceitar o apelido que o bot manda e montar a
// linha do chat. Mesmo motivo dos outros módulos: exercitar sem banco.

const { rotulo } = require('./player');

// Por quanto tempo um pedido conta, e por quanto tempo o apelido fica guardado.
// Cobre uma live longa; mais do que isso, uma música da playlist de amanhã
// sairia com o nome de quem a pediu hoje.
const HORAS_DO_PEDIDO = 12;

/**
 * O apelido, ou null. Exigir que tudo seja letra, número ou "_" descarta de
 * graça o placeholder cru ("$(user)") que o bot manda quando não o resolve.
 */
function limpaApelido(bruto) {
  const s = String(bruto ?? '').trim().replace(/^@/, '');
  return /^[\p{L}\p{N}_]{1,40}$/u.test(s) ? s : null;
}

/** `pedidos`: linhas { quem }, da mais antiga para a mais nova. */
function linhaDeQuemPediu(item, pedidos) {
  if (!item) return 'O Spotify do streamer não está tocando nada agora.';
  const nomes = new Map();
  for (const { quem } of pedidos) {
    if (!nomes.has(quem.toLowerCase())) nomes.set(quem.toLowerCase(), quem);
  }
  const lista = [...nomes.values()].slice(0, 3);
  // Sem nome não dá para afirmar que é da playlist: o pedido pode ter vindo de
  // um comando que ainda não manda o apelido.
  if (!lista.length) return `Não tenho pedido registrado para ${rotulo(item)}.`;
  // A mesma música pedida por dois: não há como saber de quem é esta vez.
  const quem = lista.length > 1 ? `${lista.slice(0, -1).join(', ')} e ${lista.at(-1)}` : lista[0];
  return `${rotulo(item)} foi pedida por ${quem}.`;
}

module.exports = { HORAS_DO_PEDIDO, limpaApelido, linhaDeQuemPediu };
