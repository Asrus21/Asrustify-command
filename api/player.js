// Lógica pura dos comandos !fila, !proxima, !playlist, !pause, !play e !tocar:
// as linhas do chat e a tradução das recusas. Mesmo motivo dos outros módulos:
// dá para exercitar sem Express, sem banco e sem Spotify.

const { explicaErroDaFila } = require('./fila');
const { nomeParaChat } = require('./skip');

const FILA_NO_CHAT = 5;
const NOME_MAX = 60; // cinco faixas precisam caber numa mensagem da Twitch

function encurta(texto, max) {
  return texto.length > max ? `${texto.slice(0, max - 3).trimEnd()}...` : texto;
}

/** "Nome — Artista", ou o nome do podcast quando for episódio. */
function rotulo(item) {
  const artistas = item?.artists?.map((a) => a.name).join(', ') || item?.show?.name || '';
  const nome = nomeParaChat(item?.name) || 'Sem nome';
  const quem = nomeParaChat(artistas);
  return encurta(quem ? `${nome} — ${quem}` : nome, NOME_MAX);
}

/**
 * As próximas de verdade, a partir do GET /me/player/queue.
 *
 * Quando não há próxima, ou com a repetição ligada, o Spotify preenche a lista
 * repetindo a faixa atual. Sem tirar as repetidas, o chat veria a mesma música
 * cinco vezes.
 */
function proximas(dados) {
  const vistos = new Set([dados?.currently_playing?.uri]);
  return (dados?.queue || []).filter((i) => {
    if (!i?.uri || vistos.has(i.uri)) return false;
    vistos.add(i.uri);
    return true;
  });
}

const NADA_TOCANDO = 'O Spotify do streamer não está tocando nada agora.';

function linhaDaListaDaFila(dados) {
  const lista = proximas(dados);
  if (!lista.length) {
    return dados?.currently_playing ? 'Não tem próxima música na fila.' : NADA_TOCANDO;
  }
  return `Próximas: ${lista
    .slice(0, FILA_NO_CHAT)
    .map((i, n) => `${n + 1}) ${rotulo(i)}`)
    .join(' | ')}`;
}

function linhaDaProxima(dados) {
  const [item] = proximas(dados);
  if (item) return `Próxima: ${rotulo(item)}`;
  return dados?.currently_playing ? 'Não tem próxima música na fila.' : NADA_TOCANDO;
}

/** `contexto` é o `context` do GET /me/player; `nome` é opcional. */
function linhaDaPlaylist(tocando, contexto, nome) {
  if (!tocando) return NADA_TOCANDO;
  const link = contexto?.external_urls?.spotify;
  if (contexto?.type !== 'playlist' || !link) {
    return 'A música atual não está tocando de uma playlist.';
  }
  const limpo = encurta(nomeParaChat(nome), NOME_MAX);
  return limpo ? `Playlist: ${limpo} ${link}` : `Playlist: ${link}`;
}

/**
 * O que mandar tocar: a faixa pedida e, atrás dela, as próximas.
 *
 * Tocar uma faixa solta faz o Spotify abandonar a playlist, e a live ficaria em
 * silêncio quando ela acabasse. Só faixas: o `uris` não aceita episódio.
 */
function urisParaTocar(uri, dados) {
  const resto = proximas(dados)
    .map((i) => i.uri)
    .filter((u) => u.startsWith('spotify:track:') && u !== uri);
  return [uri, ...resto];
}

/**
 * O pedido chegou vazio? Inclui o placeholder que o bot manda cru quando
 * ninguém digitou nada ("$(1:)", "(1:)", "${1:}") — ver o histórico do !volume.
 * Aqui ele não pode passar: viraria uma busca, e uma música qualquer tocaria.
 */
function pedidoVazio(bruto) {
  const s = String(bruto ?? '').trim();
  return !s || /^\$?[({]\s*(\d+:?\d*|querystring|queryescape.*)\s*[)}]+$/i.test(s);
}

const ABRA = 'O Spotify do streamer não está aberto em nenhum lugar. Abra e dê play uma vez por lá.';
const MENSAGENS = {
  ler: {},
  pause: {
    sem_dispositivo: NADA_TOCANDO,
    sem_premium: 'Pausar exige Spotify Premium na conta do streamer.',
    restricao: 'O Spotify não deixou pausar agora — costuma ser anúncio ou já estar pausado.',
  },
  play: {
    sem_dispositivo: ABRA,
    sem_premium: 'Dar play exige Spotify Premium na conta do streamer.',
    restricao: 'O Spotify não deixou dar play agora — costuma já estar tocando.',
  },
  tocar: {
    sem_dispositivo: ABRA,
    sem_premium: 'Tocar uma música pedida exige Spotify Premium na conta do streamer.',
    restricao: 'O Spotify não deixou tocar agora — costuma ser anúncio tocando.',
  },
};

function explicaErroDoPlayer(acao, status, mensagemDoSpotify) {
  const r = explicaErroDaFila(status, mensagemDoSpotify);
  const padrao = r.motivo === 'sem_dispositivo' ? NADA_TOCANDO
    : r.motivo === 'sem_premium' ? 'Este comando exige Spotify Premium na conta do streamer.'
    : r.motivo === 'restricao' ? 'O Spotify não deixou fazer isso agora.'
    : r.mensagem;
  return MENSAGENS[acao]?.[r.motivo] || padrao;
}

module.exports = {
  rotulo,
  proximas,
  linhaDaListaDaFila,
  linhaDaProxima,
  linhaDaPlaylist,
  urisParaTocar,
  pedidoVazio,
  explicaErroDoPlayer,
};
