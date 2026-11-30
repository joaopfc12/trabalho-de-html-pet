import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import TelaSenha from '../components/TelaSenha';
import { useMarcarAdotado, usePets, useRemoverPet } from '../hooks/usePets';
import { emojiDaEspecie } from '../utils/filtros';
import { base, botoes, cores } from '../styles/tema';
import styles from '../styles/painel';

function Numero({ valor, rotulo }) {
  return (
    <View style={styles.numero}>
      <Text style={styles.numeroValor}>{valor}</Text>
      <Text style={styles.numeroRotulo}>{rotulo}</Text>
    </View>
  );
}

function Acao({ titulo, estilo, estiloTexto, onPress, desativado }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desativado}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.acao,
        estilo,
        desativado && botoes.desativado,
        pressed && botoes.pressionado,
      ]}
    >
      <Text style={estiloTexto}>{titulo}</Text>
    </Pressable>
  );
}

// Cartão de um animal com os botões de adotado e remover.
function CartaoPainel({ pet, ocupado, onAlternarAdotado, onRemover }) {
  const detalhes = [pet.especie, pet.raca, pet.idade].filter(Boolean).join(' · ');

  return (
    <View style={styles.cartao}>
      <View style={styles.topo}>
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
          <Text style={[styles.seloTexto, pet.adotado && styles.seloTextoAdotado]}>
            {pet.adotado ? 'Adotado' : 'Disponível'}
          </Text>
        </View>
      </View>

      <View style={styles.acoes}>
        {pet.adotado ? (
          <Acao
            titulo="↩️ Voltar p/ disponível"
            estilo={styles.acaoVoltar}
            estiloTexto={styles.acaoVoltarTexto}
            onPress={onAlternarAdotado}
            desativado={ocupado}
          />
        ) : (
          <Acao
            titulo="💚 Marcar adotado"
            estilo={styles.acaoAdotar}
            estiloTexto={styles.acaoAdotarTexto}
            onPress={onAlternarAdotado}
            desativado={ocupado}
          />
        )}
        <Acao
          titulo="🗑️ Remover"
          estilo={styles.acaoRemover}
          estiloTexto={styles.acaoRemoverTexto}
          onPress={onRemover}
          desativado={ocupado}
        />
      </View>
    </View>
  );
}

// Janela que pergunta antes de apagar.
function ConfirmarRemocao({ pet, removendo, onCancelar, onConfirmar }) {
  return (
    <Modal visible={!!pet} transparent animationType="fade" onRequestClose={onCancelar}>
      <View style={styles.veu}>
        <View style={styles.janela}>
          <Text style={styles.janelaTitulo}>Remover {pet?.nome}?</Text>
          <Text style={styles.janelaTexto}>
            {pet?.nome} será apagado(a) do banco de dados e sairá do app. Não é possível desfazer.
          </Text>
          <Text style={styles.janelaTexto}>
            Se ele(a) foi adotado(a), use "Marcar adotado" em vez de remover.
          </Text>
          <View style={styles.janelaAcoes}>
            <Pressable onPress={onCancelar} disabled={removendo} accessibilityRole="button">
              <Text style={styles.janelaCancelar}>CANCELAR</Text>
            </Pressable>
            <Pressable onPress={onConfirmar} disabled={removendo} accessibilityRole="button">
              <Text style={styles.janelaRemover}>{removendo ? 'REMOVENDO...' : 'REMOVER'}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function Painel({ navigation }) {
  const [busca, setBusca] = useState('');
  const [buscaFocada, setBuscaFocada] = useState(false);
  const [paraRemover, setParaRemover] = useState(null);
  const { pets, data, isLoading, isError, error, refetch, isRefetching } = usePets({ busca });
  const adotar = useMarcarAdotado();
  const remover = useRemoverPet();

  const todos = data || [];
  const adotados = todos.filter((pet) => pet.adotado).length;
  const ocupadoId = adotar.isPending ? adotar.variables?.objectId : null;

  function alternarAdotado(pet) {
    adotar.mutate(
      { objectId: pet.objectId, adotado: !pet.adotado },
      { onError: (erro) => Alert.alert('Erro ao salvar', erro.message) }
    );
  }

  function confirmarRemocao() {
    remover.mutate(paraRemover.objectId, {
      onSuccess: () => setParaRemover(null),
      onError: (erro) => {
        setParaRemover(null);
        Alert.alert('Erro ao remover', erro.message);
      },
    });
  }

  const cabecalho = (
    <View>
      <Text style={styles.titulo} accessibilityRole="header">
        Painel do abrigo
      </Text>
      <Text style={styles.subtitulo}>Gerencie os animais cadastrados</Text>

      <Pressable
        onPress={() => navigation.navigate('Cadastro', { liberado: true })}
        accessibilityRole="button"
        style={({ pressed }) => [botoes.primario, pressed && botoes.pressionado]}
      >
        <Text style={botoes.primarioTexto}>➕ Cadastrar novo animal</Text>
      </Pressable>

      <View style={styles.resumo}>
        <Numero valor={todos.length} rotulo="no total" />
        <Numero valor={todos.length - adotados} rotulo="disponíveis" />
        <Numero valor={adotados} rotulo="adotados" />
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
        accessibilityLabel="Buscar no painel"
      />

      {isError && <Text style={styles.erro}>Erro: {error.message}</Text>}
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={pets || []}
        keyExtractor={(pet) => pet.objectId}
        ListHeaderComponent={cabecalho}
        ListEmptyComponent={
          isLoading ? (
            <ActivityIndicator size="large" color={cores.primaria} style={{ marginTop: 40 }} />
          ) : (
            !isError && <Text style={styles.vazio}>Nenhum animal encontrado.</Text>
          )
        }
        contentContainerStyle={styles.lista}
        refreshing={isRefetching}
        onRefresh={refetch}
        keyboardShouldPersistTaps="handled"
        renderItem={({ item }) => (
          <CartaoPainel
            pet={item}
            ocupado={ocupadoId === item.objectId}
            onAlternarAdotado={() => alternarAdotado(item)}
            onRemover={() => setParaRemover(item)}
          />
        )}
      />

      <ConfirmarRemocao
        pet={paraRemover}
        removendo={remover.isPending}
        onCancelar={() => setParaRemover(null)}
        onConfirmar={confirmarRemocao}
      />
    </View>
  );
}

export default function PainelScreen({ navigation }) {
  const [liberado, setLiberado] = useState(false);

  if (!liberado) return <TelaSenha onLiberar={() => setLiberado(true)} />;
  return <Painel navigation={navigation} />;
}
