import { Alert, Image, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { usePets } from '../hooks/usePets';
import { emojiDaEspecie } from '../utils/filtros';
import { botoes, espacos, texto } from '../styles/tema';
import styles from '../styles/adocao';

const DICAS = [
  {
    titulo: '🏠 Espaço',
    texto: 'Veja se a sua casa comporta o tamanho e a energia do animal, e se o condomínio permite pets.',
  },
  {
    titulo: '⏰ Tempo',
    texto: 'Pets precisam de companhia, passeios, brincadeiras e cuidados diários. Alguns vivem mais de 15 anos.',
  },
  {
    titulo: '💰 Custos',
    texto: 'Inclua no orçamento ração, vacinas, vermífugo, castração, veterinário e imprevistos.',
  },
  {
    titulo: '👨‍👩‍👧 Família',
    texto: 'Todos em casa precisam concordar com a adoção. Verifique também se alguém tem alergia.',
  },
];


const ABRIGOS = [
  {
    nome: 'Adota Pet Recife',
    tipo: 'Plataforma da Prefeitura',
    local: 'Recife',
    descricao:
      'Site da Prefeitura do Recife com cães e gatos para adoção. Dá para ver os animais e começar o pedido de adoção pela internet.',
    url: 'https://adotapet.recife.pe.gov.br',
    rotuloLink: 'Abrir site',
  },
  {
    nome: 'Eu Amo Animais PE',
    tipo: 'Abrigo',
    local: 'Prado, Recife',
    descricao: 'Abrigo criado em 2014 que acolhe cães e gatos resgatados das ruas do Grande Recife.',
    url: 'https://www.instagram.com/euamoanimaispe/',
    rotuloLink: 'Ver Instagram',
  },
  {
    nome: 'Projeto Amor Sem Fronteiras',
    tipo: 'Abrigo',
    local: 'Casa Amarela, Recife',
    descricao: 'Resgata cães e gatos abandonados e vítimas de maus-tratos na Zona Norte do Recife.',
    url: 'https://www.instagram.com/_projetoamorsemfronteiras/',
    rotuloLink: 'Ver Instagram',
  },
  {
    nome: 'Mundo do Marley',
    tipo: 'ONG',
    local: 'Olinda',
    descricao: 'Abrigo na área rural de Olinda que cuida de cães e gatos resgatados de abandono e maus-tratos.',
    url: 'https://www.instagram.com/mundo.domarley/',
    rotuloLink: 'Ver Instagram',
  },
];

async function abrirLink(url) {
  try {
    await Linking.openURL(url);
  } catch {
    Alert.alert('Erro', 'Não foi possível abrir o link.');
  }
}

function CartaoAbrigo({ abrigo }) {
  const conteudo = (
    <>
      <Text style={styles.cartaoTitulo}>{abrigo.nome}</Text>
      <Text style={styles.abrigoTipo}>
        {abrigo.tipo} · {abrigo.local}
      </Text>
      <Text style={styles.cartaoTexto}>{abrigo.descricao}</Text>
      {abrigo.url && <Text style={texto.link}>{abrigo.rotuloLink || 'Abrir link'} ↗</Text>}
    </>
  );

  if (abrigo.url) {
    return (
      <Pressable
        onPress={() => abrirLink(abrigo.url)}
        accessibilityRole="link"
        accessibilityHint={`Abre ${abrigo.url}`}
        style={({ pressed }) => [styles.cartao, pressed && botoes.pressionado]}
      >
        {conteudo}
      </Pressable>
    );
  }
  return <View style={styles.cartao}>{conteudo}</View>;
}

// Pets que já foram adotados, em duas colunas.
function FinaisFelizes({ navigation }) {
  const { pets } = usePets({ situacao: 'adotado' });
  if (!pets || pets.length === 0) return null;

  return (
    <>
      <Text style={styles.secao} accessibilityRole="header">
        💚 Finais felizes
      </Text>
      <Text style={styles.felizesSub}>
        {pets.length === 1 ? '1 pet já encontrou' : `${pets.length} pets já encontraram`} uma família
      </Text>
      <View style={styles.grade}>
        {pets.map((pet) => (
          <Pressable
            key={pet.objectId}
            onPress={() => navigation.navigate('Detalhe', { pet })}
            accessibilityRole="button"
            accessibilityLabel={`${pet.nome}, adotado`}
            style={({ pressed }) => [styles.feliz, pressed && botoes.pressionado]}
          >
            <View style={styles.felizFoto}>
              {pet.fotoURL ? (
                <Image source={{ uri: pet.fotoURL }} style={styles.felizImagem} resizeMode="cover" />
              ) : (
                <Text style={styles.felizEmoji}>{emojiDaEspecie(pet.especie)}</Text>
              )}
            </View>
            <Text style={styles.felizNome} numberOfLines={1}>
              {pet.nome}
            </Text>
            <Text style={styles.felizSelo}>Adotado ✓</Text>
          </Pressable>
        ))}
      </View>
    </>
  );
}

export default function AdocaoScreen({ navigation }) {
  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      <Text style={styles.intro}>
        Adotar é um compromisso para a vida toda do animal. Antes de decidir, pense nestes pontos:
      </Text>

      {DICAS.map((dica) => (
        <View key={dica.titulo} style={styles.cartao} accessible>
          <Text style={styles.cartaoTitulo}>{dica.titulo}</Text>
          <Text style={styles.cartaoTexto}>{dica.texto}</Text>
        </View>
      ))}

      <Text style={styles.secao} accessibilityRole="header">
        Abrigos e ONGs
      </Text>
      {ABRIGOS.map((abrigo) => (
        <CartaoAbrigo key={abrigo.nome} abrigo={abrigo} />
      ))}
      <Text style={styles.aviso}>Toque em um abrigo para abrir o site ou o Instagram.</Text>

      <FinaisFelizes navigation={navigation} />

      <Pressable
        onPress={() => navigation.navigate('Lista')}
        accessibilityRole="button"
        style={({ pressed }) => [
          botoes.primario,
          { marginTop: espacos.g },
          pressed && botoes.pressionado,
        ]}
      >
        <Text style={botoes.primarioTexto}>Ver animais para adoção</Text>
      </Pressable>
    </ScrollView>
  );
}
