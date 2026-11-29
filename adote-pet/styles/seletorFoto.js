// Estilos: escolha da foto no cadastro (SeletorFoto)
import { StyleSheet } from 'react-native';
import { cores, espacos, fontes, raios } from './tema';

export default StyleSheet.create({
  campo: { marginBottom: espacos.m, gap: 6 },
  previa: {
    height: 180,
    borderRadius: raios.pequeno,
    backgroundColor: cores.primariaClara,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  imagem: { width: '100%', height: '100%' },
  semFoto: { color: cores.primariaEscura, fontSize: fontes.tamanho.normal },
  botoes: { flexDirection: 'row', gap: espacos.p },
  botao: { flex: 1 },
  link: { fontSize: 14 },
});
