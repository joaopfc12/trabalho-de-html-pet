import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { abrirWhatsApp } from '../utils/whatsapp';
import { emojiDaEspecie } from '../utils/filtros';
import { base, botoes, espacos, texto } from '../styles/tema';
import styles from '../styles/detalhe';

function Linha({ rotulo, valor }) {
  return (
    <View style={styles.linha}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <Text style={styles.valor}>{valor || '—'}</Text>
    </View>
  );
}

export default function DetalheScreen({ route, navigation }) {
  const { pet } = route.params;
  const podeAdotar = !pet.adotado;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.conteudo}>
      {pet.fotoURL ? (
        <Image
          source={{ uri: pet.fotoURL }}
          style={styles.foto}
          resizeMode="cover"
          accessibilityLabel={`Foto de ${pet.nome}`}
        />
      ) : (
        <View style={[styles.foto, styles.semFoto]}>
          <Text style={styles.emoji}>{emojiDaEspecie(pet.especie)}</Text>
        </View>
      )}

      <Text style={styles.nome} accessibilityRole="header">
        {pet.nome}
      </Text>
      {pet.adotado ? (
        <Text style={styles.adotado}>Este pet já foi adotado 💚</Text>
      ) : (
        <Text style={texto.sucesso}>Disponível para adoção</Text>
      )}

      <View style={styles.cartao}>
        <Linha rotulo="Espécie" valor={pet.especie} />
        <Linha rotulo="Raça" valor={pet.raca} />
        <Linha rotulo="Porte" valor={pet.porte} />
        <Linha rotulo="Idade" valor={pet.idade} />
        <View style={[base.divisor, { marginVertical: 0 }]} />
        <Linha rotulo="Abrigo" valor={pet.abrigo} />
      </View>

      <Text style={styles.secao} accessibilityRole="header">
        Temperamento e histórico
      </Text>
      <Text style={styles.descricao}>{pet.descricao || 'Sem descrição cadastrada.'}</Text>

      <Pressable
        style={({ pressed }) => [
          botoes.primario,
          styles.botaoWhats,
          !podeAdotar && botoes.desativado,
          pressed && botoes.pressionado,
        ]}
        disabled={!podeAdotar}
        onPress={() => abrirWhatsApp(pet)}
        accessibilityRole="button"
        accessibilityHint="Abre o WhatsApp com uma mensagem para o abrigo"
      >
        <Text style={botoes.primarioTexto}>
          {podeAdotar ? 'Quero adotar (WhatsApp)' : 'Indisponível para adoção'}
        </Text>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          botoes.secundario,
          { marginTop: espacos.m },
          pressed && botoes.pressionado,
        ]}
        onPress={() => navigation.navigate('Adocao')}
        accessibilityRole="button"
      >
        <Text style={botoes.secundarioTexto}>Dicas de adoção responsável</Text>
      </Pressable>
    </ScrollView>
  );
}
