// Exercita a lógica pura do !quempediu. Roda com `node test/quempediu.test.js`.
const { limpaApelido, linhaDeQuemPediu } = require('../api/quempediu');

let ok = 0;
let falhas = 0;
function eq(nome, a, b) {
  const x = JSON.stringify(a);
  const y = JSON.stringify(b);
  if (x === y) { ok++; return; }
  falhas++;
  console.log(`FALHOU ${nome}\n  esperado: ${y}\n  veio    : ${x}`);
}

for (const [v, r] of [
  ['asrus12', 'asrus12'], [' @Asrus_12 ', 'Asrus_12'], ['한국어', '한국어'],
  ['$(user)', null], ['(user)', null], ['${user}', null], ['', null], [undefined, null],
  ['a b', null], ['x'.repeat(41), null], [['a', 'b'], null],
]) eq(`apelido ${JSON.stringify(v)}`, limpaApelido(v), r);

const item = { name: 'Zero', artists: [{ name: 'LMYK' }] };
const q = (...n) => n.map((quem) => ({ quem }));
eq('um', linhaDeQuemPediu(item, q('ana')), 'Zero — LMYK foi pedida por ana.');
eq('a mesma pessoa duas vezes', linhaDeQuemPediu(item, q('Ana', 'ana')), 'Zero — LMYK foi pedida por Ana.');
eq('dois', linhaDeQuemPediu(item, q('ana', 'bia')), 'Zero — LMYK foi pedida por ana e bia.');
eq('três', linhaDeQuemPediu(item, q('ana', 'bia', 'caio')), 'Zero — LMYK foi pedida por ana, bia e caio.');
eq('ninguém', linhaDeQuemPediu(item, []), 'Não tenho pedido registrado para Zero — LMYK.');
eq('nada tocando', linhaDeQuemPediu(null, []), 'O Spotify do streamer não está tocando nada agora.');

console.log(`\n${ok} asserções passaram, ${falhas} falharam`);
process.exit(falhas ? 1 : 0);
