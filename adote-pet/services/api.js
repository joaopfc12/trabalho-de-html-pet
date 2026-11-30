import axios from 'axios';

const api = axios.create({
  baseURL: process.env.EXPO_PUBLIC_BACK4APP_URL,
  headers: {
    'X-Parse-Application-Id': process.env.EXPO_PUBLIC_BACK4APP_APP_ID,
    'X-Parse-REST-API-Key': process.env.EXPO_PUBLIC_BACK4APP_API_KEY,
    'Content-Type': 'application/json',
  },
});

const CLASSE = '/classes/Pet';

// Espécies que têm filtro próprio. Qualquer outra conta como "Outro".
export const ESPECIES_PRINCIPAIS = ['Cachorro', 'Gato'];

// Monta o "where" do Parse a partir dos filtros escolhidos na tela.
// especie: '' (todos) | 'Cachorro' | 'Gato' | 'Outro'
// porte:   '' (todos) | 'Pequeno' | 'Médio' | 'Grande'
// situacao: '' (todos) | 'disponivel' | 'adotado'
export function montarWhere({ especie = '', porte = '', situacao = '' } = {}) {
  const where = {};

  if (especie === 'Outro') {
    where.especie = { $nin: ESPECIES_PRINCIPAIS };
  } else if (especie) {
    where.especie = especie;
  }

  if (porte) {
    where.porte = porte;
  }

  if (situacao === 'adotado') {
    where.adotado = true;
  } else if (situacao === 'disponivel') {
    where.adotado = { $ne: true };
  }

  return where;
}

// Lista os pets aplicando os filtros de espécie e porte no próprio Back4App.
export async function buscarPets(filtros = {}) {
  const where = montarWhere(filtros);

  const resposta = await api.get(CLASSE, {
    params: {
      where: JSON.stringify(where),
      order: 'nome',
      limit: 1000,
    },
  });
  return resposta.data.results;
}

// Busca um pet pelo id (útil para recarregar o detalhe).
export async function buscarPetPorId(objectId) {
  const resposta = await api.get(`${CLASSE}/${objectId}`);
  return resposta.data;
}

// Salva um pet novo. Retorna { objectId, createdAt }.
export async function cadastrarPet(dados) {
  const resposta = await api.post(CLASSE, { ...dados, adotado: false });
  return resposta.data;
}

// ---------- Painel do abrigo ----------
// Alterar e remover usam o login do painel (o mesmo do envio de foto).
async function comLoginDoPainel() {
  const token = await entrarNoPainel();
  return { headers: { 'X-Parse-Session-Token': token } };
}

// Marca o pet como adotado (true) ou disponível (false).
export async function marcarAdotado(objectId, adotado) {
  const resposta = await api.put(`${CLASSE}/${objectId}`, { adotado }, await comLoginDoPainel());
  return resposta.data;
}

// Apaga o pet do banco. Não tem como desfazer.
export async function removerPet(objectId) {
  const resposta = await api.delete(`${CLASSE}/${objectId}`, await comLoginDoPainel());
  return resposta.data;
}

// ---------- Envio de foto ----------
// O Back4App só aceita arquivos de usuário logado. Por isso o app entra com um
// usuário fixo do painel do abrigo (e cria esse usuário na primeira vez).
const URL_BACK4APP = process.env.EXPO_PUBLIC_BACK4APP_URL;
const CHAVES = {
  'X-Parse-Application-Id': process.env.EXPO_PUBLIC_BACK4APP_APP_ID,
  'X-Parse-REST-API-Key': process.env.EXPO_PUBLIC_BACK4APP_API_KEY,
};
const USUARIO_PAINEL = {
  username: 'painel-abrigo',
  password: process.env.EXPO_PUBLIC_SENHA_PAINEL || 'abrigo123',
};
let sessao = null;

async function entrarNoPainel() {
  if (sessao) return sessao;

  const enviar = (rota) =>
    fetch(`${URL_BACK4APP}${rota}`, {
      method: 'POST',
      headers: { ...CHAVES, 'Content-Type': 'application/json', 'X-Parse-Revocable-Session': '1' },
      body: JSON.stringify(USUARIO_PAINEL),
    });

  let resposta = await enviar('/login');
  if (!resposta.ok) resposta = await enviar('/users'); // primeira vez: cria o usuário

  const dados = await resposta.json();
  if (!dados.sessionToken) {
    throw new Error(dados.error || 'Não foi possível entrar no painel para enviar a foto.');
  }
  sessao = dados.sessionToken;
  return sessao;
}

// Converte o texto base64 da foto em bytes (o formato que o Back4App espera).
function base64ParaBytes(base64) {
  const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const limpo = base64.replace(/[^A-Za-z0-9+/]/g, '');
  const bytes = new Uint8Array(Math.floor((limpo.length * 3) / 4));
  let buffer = 0;
  let bits = 0;
  let pos = 0;
  for (const letra of limpo) {
    buffer = (buffer << 6) | letras.indexOf(letra);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes[pos++] = (buffer >> bits) & 0xff;
    }
  }
  return bytes.subarray(0, pos);
}

// Envia os bytes com XMLHttpRequest, que no Android manda o arquivo inteiro.
function enviarBytes(url, cabecalhos, bytes) {
  return new Promise((resolver, rejeitar) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', url);
    Object.entries(cabecalhos).forEach(([nome, valor]) => xhr.setRequestHeader(nome, valor));
    xhr.onload = () => {
      try {
        resolver({ status: xhr.status, dados: JSON.parse(xhr.responseText) });
      } catch {
        rejeitar(new Error('Resposta inválida do servidor ao enviar a foto.'));
      }
    };
    xhr.onerror = () => rejeitar(new Error('Falha de conexão ao enviar a foto.'));
    xhr.send(bytes);
  });
}

// Envia a foto (em base64) para o Back4App e devolve a URL pública dela.
export async function enviarFoto(base64, tipo = 'image/jpeg') {
  if (!base64) throw new Error('A foto escolhida está vazia.');
  const token = await entrarNoPainel();
  const bytes = base64ParaBytes(base64);
  const extensao = (tipo.split('/')[1] || 'jpg').replace('jpeg', 'jpg');

  const { status, dados } = await enviarBytes(
    `${URL_BACK4APP}/files/pet.${extensao}`,
    { ...CHAVES, 'X-Parse-Session-Token': token, 'Content-Type': tipo },
    bytes
  );

  if (status >= 300 || !dados.url) {
    if (/session/i.test(dados.error || '')) sessao = null;
    throw new Error(dados.error || 'Não foi possível enviar a foto.');
  }
  return dados.url;
}
