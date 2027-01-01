// Exercita a lógica pura do !skip. Roda com `node test/skip.test.js`.
const { nomeParaChat, linhaDoSkip, explicaErroDoSkip } = require('../api/skip');

let ok = 0;
let falhas = 0;
function eq(nome, a, b) {
  const x = JSON.stringify(a);
  const y = JSON.stringify(b);
  if (x === y) { ok++; return; }
  falhas++;
  console.log(`FALHOU ${nome}\n  esperado: ${y}\n  veio    : ${x}`);
}

// ─── A linha do chat ───────────────────────────────────────────────────────
eq('com os dois nomes', linhaDoSkip('Zero', 'FLARE'), 'Pulei: Zero. Agora: FLARE');
eq('sem a próxima', linhaDoSkip('Zero', null), 'Pulei: Zero.');
eq('sem a atual', linhaDoSkip(null, 'FLARE'), 'Música pulada. Agora: FLARE');
eq('sem nenhum dos dois ainda confirma', linhaDoSkip(null, null), 'Música pulada.');

// ─── Caracteres que somem com a mensagem no StreamElements ─────────────────
eq('tira o %', nomeParaChat('100% Você'), '100 Você');
eq('tira emoji', nomeParaChat('Sol ☀️ e 🔥'), 'Sol e');
eq('preserva acento, número e pontuação', nomeParaChat("0 (zero) - Canção #1"), '0 (zero) - Canção #1');
eq('nome só de emoji vira ausente', linhaDoSkip('🔥', '%'), 'Música pulada.');

// ─── Recusas ───────────────────────────────────────────────────────────────
for (const [status, msg, motivo] of [
  [404, 'Player command failed: No active device found', 'sem_dispositivo'],
  [403, 'Player command failed: Premium required', 'sem_premium'],
  [403, 'Player command failed: Restriction violated', 'restricao'],
  [403, 'Insufficient client scope', 'sem_escopo'],
  [401, 'The access token expired', 'autorizacao'],
  [429, '', 'limite'],
  [500, 'boom', 'erro'],
]) {
  const r = explicaErroDoSkip(status, msg);
  eq(`${status} ${msg} -> ${motivo}`, r.motivo, motivo);
  eq(`${motivo} não fala de pôr na fila`, /pôr música|recusou a fila|a fila volta/i.test(r.mensagem), false);
}

console.log(`\n${ok} asserções passaram, ${falhas} falharam`);
process.exit(falhas ? 1 : 0);
