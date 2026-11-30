// Estilos: Painel do abrigo (PainelScreen)
import { StyleSheet } from 'react-native';
import { base, cores, espacos, fontes, raios, sombra, texto } from './tema';

export default StyleSheet.create({
  container: base.tela,
  lista: { ...base.conteudo, padding: espacos.g, gap: espacos.m },
  titulo: { ...texto.titulo, fontSize: fontes.tamanho.titulo },
  subtitulo: { ...texto.subtitulo, fontSize: 14, marginBottom: espacos.m },
  resumo: { flexDirection: 'row', gap: espacos.p, marginVertical: espacos.m },
  numero: {
    flex: 1,
    backgroundColor: cores.card,
    borderRadius: raios.pequeno,
    paddingVertical: 10,
    alignItems: 'center',
    ...sombra,
  },
  numeroValor: { fontSize: 22, fontWeight: fontes.peso.extra, color: cores.tinta },
  numeroRotulo: { fontSize: 12, color: cores.suave },
  busca: { ...base.input, fontSize: fontes.tamanho.normal },
  erro: { ...texto.erro, fontSize: 14 },
  vazio: { textAlign: 'center', color: cores.suave, fontSize: fontes.tamanho.normal, marginTop: 40 },

  // Cartão de cada animal
  cartao: { ...base.cartao, padding: 10 },
  topo: { flexDirection: 'row', alignItems: 'center' },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 12,
    backgroundColor: cores.primariaClara,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  foto: { width: 64, height: 64 },
  emoji: { fontSize: 30 },
  info: { flex: 1, marginLeft: 12 },
  nome: { fontSize: fontes.tamanho.grande, fontWeight: fontes.peso.negrito, color: cores.tinta },
  detalhe: { fontSize: 13, color: cores.suave, marginTop: 2 },
  selo: { paddingVertical: 3, paddingHorizontal: 8, borderRadius: 10, backgroundColor: cores.primariaClara },
  seloAdotado: { backgroundColor: '#E6F4EA' },
  seloTexto: { color: cores.primariaEscura, fontWeight: fontes.peso.medio, fontSize: 12 },
  seloTextoAdotado: { color: cores.sucesso },

  // Botões do cartão
  acoes: { flexDirection: 'row', gap: espacos.p, marginTop: 10 },
  acao: {
    flex: 1,
    minHeight: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  acaoAdotar: { backgroundColor: cores.primaria },
  acaoAdotarTexto: { color: cores.branco, fontWeight: fontes.peso.negrito, fontSize: 13 },
  acaoVoltar: { borderWidth: 1.5, borderColor: cores.primaria },
  acaoVoltarTexto: { color: cores.primariaEscura, fontWeight: fontes.peso.negrito, fontSize: 13 },
  acaoRemover: { borderWidth: 1.5, borderColor: cores.erro },
  acaoRemoverTexto: { color: cores.erro, fontWeight: fontes.peso.negrito, fontSize: 13 },

  // Janela de confirmação
  veu: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: espacos.gg,
  },
  janela: { backgroundColor: cores.card, borderRadius: raios.foto, padding: 22, width: '100%', maxWidth: 340 },
  janelaTitulo: { fontSize: fontes.tamanho.grande, fontWeight: fontes.peso.negrito, color: cores.tinta },
  janelaTexto: { fontSize: 14, color: cores.suave, lineHeight: 20, marginTop: espacos.p },
  janelaAcoes: { flexDirection: 'row', justifyContent: 'flex-end', gap: espacos.gg, marginTop: espacos.gg },
  janelaCancelar: { color: cores.suave, fontWeight: fontes.peso.negrito, fontSize: 14, padding: 6 },
  janelaRemover: { color: cores.erro, fontWeight: fontes.peso.negrito, fontSize: 14, padding: 6 },
});
