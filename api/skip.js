// Lógica pura dos comandos de pular e de voltar música: a linha do chat e a tradução da
// recusa. Separada do index.js pelo mesmo motivo da fila e do volume: aqui dá
// para exercitá-la sem Express, sem banco e sem Spotify.

const { explicaErroDaFila } = require('./fila');

/**
 * Nome de música como o chat aguenta.
 *
 * Emoji e "%" ficam de fora pelo que o !volume viveu em produção: a mensagem
 * sumia inteira no StreamElements (ver linhaDoVolume). Lá o texto é todo nosso;
 * aqui o nome vem do Spotify, e uma faixa chamada "100%" calaria o comando.
 */
function nomeParaChat(nome) {
  return String(nome ?? '')
    .replace(/[%\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * A linha que vai ao chat quando dá certo. Os dois nomes são opcionais: ler o
 * que toca é enfeite, e a falta dele não pode esconder que o pulo aconteceu.
 */
function linhaDoSkip(pulada, proxima) {
  const de = nomeParaChat(pulada);
  const para = nomeParaChat(proxima);
  return (de ? `Pulei: ${de}.` : 'Música pulada.') + (para ? ` Agora: ${para}` : '');
}

// Só o que muda em relação à fila. Escopo, autorização, limite e a recusa
// desconhecida dizem a mesma coisa nos dois comandos.
const MENSAGENS = {
  sem_dispositivo:
    'O Spotify do streamer não está tocando em nenhum lugar, então não há o que pular.',
  sem_premium: 'Pular música exige Spotify Premium na conta do streamer.',
  restricao:
    'O Spotify não deixou pular agora — costuma ser anúncio tocando ou não ter ' +
    'próxima música na fila.',
};

function explicaErroDoSkip(status, mensagemDoSpotify) {
  const r = explicaErroDaFila(status, mensagemDoSpotify);
  return { motivo: r.motivo, mensagem: MENSAGENS[r.motivo] || r.mensagem };
}

/**
 * A linha do !back. `agora` é lido depois de voltar, e o Spotify demora um
 * instante para trocar: se ainda vier a mesma faixa de antes, o nome fica de
 * fora em vez de anunciar a música errada.
 */
function linhaDoBack(antes, agora) {
  const para = agora && agora !== antes ? nomeParaChat(agora) : '';
  return 'Voltei para a música anterior' + (para ? `: ${para}` : '.');
}

const MENSAGENS_BACK = {
  sem_dispositivo:
    'O Spotify do streamer não está tocando em nenhum lugar, então não há para onde voltar.',
  sem_premium: 'Voltar música exige Spotify Premium na conta do streamer.',
  restricao:
    'O Spotify não deixou voltar agora — costuma ser anúncio tocando ou não ter ' +
    'música anterior.',
};

function explicaErroDoBack(status, mensagemDoSpotify) {
  const r = explicaErroDaFila(status, mensagemDoSpotify);
  return { motivo: r.motivo, mensagem: MENSAGENS_BACK[r.motivo] || r.mensagem };
}

module.exports = {
  nomeParaChat,
  linhaDoSkip,
  explicaErroDoSkip,
  linhaDoBack,
  explicaErroDoBack,
};
