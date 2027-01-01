// Exercita a lógica pura dos comandos do player. Roda com `node test/player.test.js`.
const P = require('../api/player');

let ok = 0;
let falhas = 0;
function eq(nome, a, b) {
  const x = JSON.stringify(a);
  const y = JSON.stringify(b);
  if (x === y) { ok++; return; }
  falhas++;
  console.log(`FALHOU ${nome}\n  esperado: ${y}\n  veio    : ${x}`);
}
const t = (id, name = id, artista = 'Art') => ({ uri: `spotify:track:${id}`, name, artists: [{ name: artista }] });
const ep = { uri: 'spotify:episode:e', name: 'Ep 1', show: { name: 'Pod' } };
const dados = (queue, atual = t('a')) => ({ currently_playing: atual, queue });

// ─── Fila e próxima ────────────────────────────────────────────────────────
eq('fila numera', P.linhaDaListaDaFila(dados([t('b'), t('c')])), 'Próximas: 1) b — Art | 2) c — Art');
eq('fila para em cinco', P.linhaDaListaDaFila(dados([...'bcdefgh'].map((x) => t(x)))).includes('6)'), false);
eq('repetição da atual não é fila', P.linhaDaListaDaFila(dados([t('a'), t('a')])), 'Não tem próxima música na fila.');
eq('repetidas aparecem uma vez', P.proximas(dados([t('b'), t('b'), t('c')])).length, 2);
eq('nada tocando', P.linhaDaListaDaFila({ currently_playing: null, queue: [] }), 'O Spotify do streamer não está tocando nada agora.');
eq('resposta vazia não quebra', P.linhaDaProxima(''), 'O Spotify do streamer não está tocando nada agora.');
eq('próxima', P.linhaDaProxima(dados([t('b', 'Zero', 'LMYK')])), 'Próxima: Zero — LMYK');
eq('próxima sendo podcast', P.linhaDaProxima(dados([ep])), 'Próxima: Ep 1 — Pod');
eq('limpa % e emoji', P.rotulo(t('x', '100% 🔥', 'A%B')), '100 — AB');
const longa = P.linhaDaListaDaFila(dados([...'bcdef'].map((x) => t(x, x.repeat(200)))));
eq('cinco nomes enormes cabem numa mensagem', longa.length <= 400, true);

// ─── Playlist ──────────────────────────────────────────────────────────────
const ctx = { type: 'playlist', external_urls: { spotify: 'https://open.spotify.com/playlist/p' } };
eq('playlist com nome', P.linhaDaPlaylist(true, ctx, 'Live 🔥'), 'Playlist: Live https://open.spotify.com/playlist/p');
eq('playlist sem nome', P.linhaDaPlaylist(true, ctx, null), 'Playlist: https://open.spotify.com/playlist/p');
eq('álbum não é playlist', P.linhaDaPlaylist(true, { ...ctx, type: 'album' }), 'A música atual não está tocando de uma playlist.');
eq('sem contexto', P.linhaDaPlaylist(true, null), 'A música atual não está tocando de uma playlist.');
eq('playlist sem nada tocando', P.linhaDaPlaylist(false, ctx), 'O Spotify do streamer não está tocando nada agora.');

// ─── Tocar ─────────────────────────────────────────────────────────────────
eq('pedida primeiro, resto atrás, sem repetir nem episódio',
  P.urisParaTocar('spotify:track:c', dados([t('b'), ep, t('c'), t('d')])),
  ['spotify:track:c', 'spotify:track:b', 'spotify:track:d']);
eq('sem fila toca só a pedida', P.urisParaTocar('spotify:track:c', null), ['spotify:track:c']);
for (const v of ['', '  ', undefined, '$(1:)', '(1:)', '${1:}', '{1:}', '$(1)', '$(querystring)', '${queryescape ${1:}}']) {
  eq(`vazio: ${v}`, P.pedidoVazio(v), true);
}
for (const v of ['zero by lmyk', '0 (zero)', '(I Can\'t Get No) Satisfaction', '1999', 'https://open.spotify.com/track/x']) {
  eq(`não vazio: ${v}`, P.pedidoVazio(v), false);
}

// ─── Recusas ───────────────────────────────────────────────────────────────
for (const acao of ['ler', 'pause', 'play', 'tocar']) {
  for (const [s, m] of [[404, ''], [403, 'Premium required'], [403, 'Restriction violated']]) {
    const r = P.explicaErroDoPlayer(acao, s, m);
    eq(`${acao} ${s} ${m} não fala de fila`, Boolean(r) && !/fila/i.test(r), true);
  }
  eq(`${acao} escopo manda reautorizar`, P.explicaErroDoPlayer(acao, 403, 'Insufficient client scope').includes('reautorizar'), true);
}

console.log(`\n${ok} asserções passaram, ${falhas} falharam`);
process.exit(falhas ? 1 : 0);
