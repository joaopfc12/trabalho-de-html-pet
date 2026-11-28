import { Image, Pressable, Text, View } from 'react-native';
import { emojiDaEspecie } from '../utils/filtros';
import { botoes } from '../styles/tema';
import styles from '../styles/petCard';

export default function PetCard({ pet, onPress }) {
  const detalhes = [...new Set([pet.especie, pet.raca, pet.idade, pet.porte])]
    .filter(Boolean)
    .join(' · ');
  const situacao = pet.adotado ? 'Adotado' : 'Disponível';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${pet.nome}, ${pet.especie}, ${situacao}`}
      accessibilityHint="Abre os detalhes do pet"
      style={({ pressed }) => [styles.card, pressed && botoes.pressionado]}
    >
      <View style={styles.avatar}>
        {pet.fotoURL ? (
          <Image source={{ uri: pet.fotoURL }} style={styles.foto} resizeMode="cover" />
        ) : (
          <Text style={styles.emoji}>{emojiDaEspecie(pet.especie)}</Text>
        )}
      </View>

      <View style={styles.info}>
        <Text style={styles.nome} numberOfLines={1}>
          {pet.nome}
        </Text>
        <Text style={styles.detalhe} numberOfLines={2}>
          {detalhes}
        </Text>
      </View>

      <View style={[styles.selo, pet.adotado && styles.seloAdotado]}>
        <Text style={[styles.seloTexto, pet.adotado && styles.seloTextoAdotado]}>{situacao}</Text>
      </View>
    </Pressable>
  );
}
