import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, TextInput, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import Chips from '../components/Chips';
import PetCard from '../components/PetCard';
import { usePets } from '../hooks/usePets';
import { FILTROS_ESPECIE, FILTROS_PORTE, FILTROS_SITUACAO } from '../utils/filtros';
import { base, botoes, cores, texto } from '../styles/tema';
import styles from '../styles/lista';

function Atalho({ titulo, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.atalho, pressed && botoes.pressionado]}
    >
      <Text style={styles.atalhoTexto}>{titulo}</Text>
    </Pressable>
  );
}

export default function ListaScreen({ navigation }) {
  const [situacao, setSituacao] = useState('disponivel');
  const [especie, setEspecie] = useState('');
  const [porte, setPorte] = useState('');
  const [busca, setBusca] = useState('');
  const [buscaFocada, setBuscaFocada] = useState(false);

  const { pets, isLoading, isError, error, refetch, isRefetching } = usePets({
    especie,
    porte,
    situacao,
    busca,
  });

  const subtitulo = pets ? `${pets.length} pet(s) encontrado(s)` : 'Buscando pets...';
  const mensagemVazia = busca.trim()
    ? `Nenhum pet encontrado para "${busca.trim()}".`
    : 'Nenhum pet encontrado com esses filtros.';

  const cabecalho = (
    <View>
      <Text style={styles.titulo} accessibilityRole="header">
        Adote um pet
      </Text>
      <Text style={styles.subtitulo}>{subtitulo}</Text>

      <View style={styles.atalhos}>
        <Atalho titulo="💡 Adoção responsável" onPress={() => navigation.navigate('Adocao')} />
        <Atalho titulo="🔐 Área do abrigo" onPress={() => navigation.navigate('Painel')} />
      </View>

      <TextInput
        style={[styles.busca, buscaFocada && base.inputFocado]}
        placeholder="Buscar por nome ou raça"
        placeholderTextColor={cores.suave}
        value={busca}
        onChangeText={setBusca}
        onFocus={() => setBuscaFocada(true)}
        onBlur={() => setBuscaFocada(false)}
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
        accessibilityLabel="Buscar por nome ou raça"
      />

      <View style={styles.filtros}>
        <Text style={texto.legenda}>Situação</Text>
        <Chips rotulo="Situação" opcoes={FILTROS_SITUACAO} valor={situacao} onChange={setSituacao} />
        <Text style={texto.legenda}>Espécie</Text>
        <Chips rotulo="Espécie" opcoes={FILTROS_ESPECIE} valor={especie} onChange={setEspecie} />
        <Text style={texto.legenda}>Porte</Text>
        <Chips rotulo="Porte" opcoes={FILTROS_PORTE} valor={porte} onChange={setPorte} />
      </View>

      {isError && (
        <Text style={styles.erro}>
          Erro: {error.message}. Confira o arquivo .env e a internet.
        </Text>
      )}
    </View>
  );

  function renderVazio() {
    if (isLoading) {
      return <ActivityIndicator size="large" color={cores.primaria} style={{ marginTop: 40 }} />;
    }
    if (isError) return null;
    return <Text style={styles.vazio}>{mensagemVazia}</Text>;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={pets || []}
        keyExtractor={(pet) => pet.objectId}
        ListHeaderComponent={cabecalho}
        ListEmptyComponent={renderVazio()}
        contentContainerStyle={styles.lista}
        refreshing={isRefetching}
        onRefresh={refetch}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <PetCard pet={item} onPress={() => navigation.navigate('Detalhe', { pet: item })} />
        )}
      />

      <StatusBar style="dark" />
    </View>
  );
}
