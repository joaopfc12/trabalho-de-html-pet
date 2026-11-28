import { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import Chips from '../components/Chips';
import { useCadastrarPet } from '../hooks/usePets';
import { ESPECIES_PRINCIPAIS } from '../services/api';
import { FILTROS_PORTE } from '../utils/filtros';
import { PET_VAZIO, limparDados, senhaCorreta, validarPet } from '../utils/validacao';
import { base, botoes, cores, espacos, texto } from '../styles/tema';
import styles from '../styles/cadastro';

const OPCOES_ESPECIE = [
  { valor: 'Cachorro', rotulo: 'Cachorro' },
  { valor: 'Gato', rotulo: 'Gato' },
  { valor: 'Outro', rotulo: 'Outro' },
];

const OPCOES_PORTE = FILTROS_PORTE.filter((opcao) => opcao.valor);

function Campo({ rotulo, erro, dica, ...props }) {
  const [focado, setFocado] = useState(false);

  return (
    <View style={styles.campo}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <TextInput
        style={[styles.input, focado && base.inputFocado, erro && styles.inputErro]}
        placeholderTextColor={cores.suave}
        onFocus={() => setFocado(true)}
        onBlur={() => setFocado(false)}
        accessibilityLabel={rotulo.replace(' *', '')}
        {...props}
      />
      {erro ? (
        <Text style={styles.erro}>{erro}</Text>
      ) : (
        dica && <Text style={texto.legenda}>{dica}</Text>
      )}
    </View>
  );
}

function Escolha({ rotulo, erro, ...props }) {
  return (
    <View style={styles.campo}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <Chips rotulo={rotulo.replace(' *', '')} {...props} />
      {erro && <Text style={styles.erro}>{erro}</Text>}
    </View>
  );
}

function BotaoPrincipal({ titulo, onPress, desativado }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={desativado}
      accessibilityRole="button"
      style={({ pressed }) => [
        botoes.primario,
        desativado && botoes.desativado,
        pressed && botoes.pressionado,
      ]}
    >
      <Text style={botoes.primarioTexto}>{titulo}</Text>
    </Pressable>
  );
}

function TelaSenha({ onLiberar }) {
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');

  function entrar() {
    if (senhaCorreta(senha)) {
      onLiberar();
    } else {
      setErro('Senha incorreta');
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.containerSenha}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <Text style={styles.titulo} accessibilityRole="header">
        🔒 Painel do abrigo
      </Text>
      <Text style={styles.subtitulo}>
        Área restrita aos abrigos parceiros. Digite a senha para cadastrar animais.
      </Text>
      <Campo
        rotulo="Senha"
        erro={erro}
        value={senha}
        onChangeText={(valor) => {
          setSenha(valor);
          setErro('');
        }}
        secureTextEntry
        autoFocus
        returnKeyType="go"
        onSubmitEditing={entrar}
      />
      <BotaoPrincipal titulo="Entrar" onPress={entrar} />
    </KeyboardAvoidingView>
  );
}

function Formulario({ navigation }) {
  const [dados, setDados] = useState(PET_VAZIO);
  const [outraEspecie, setOutraEspecie] = useState(false);
  const [erros, setErros] = useState({});
  const cadastro = useCadastrarPet();

  function alterar(campo, valor) {
    setDados((atual) => ({ ...atual, [campo]: valor }));
    setErros((atual) => ({ ...atual, [campo]: undefined }));
  }

  function escolherEspecie(valor) {
    if (valor === 'Outro') {
      setOutraEspecie(true);
      alterar('especie', '');
    } else {
      setOutraEspecie(false);
      alterar('especie', valor);
    }
  }

  const especieSelecionada = outraEspecie
    ? 'Outro'
    : ESPECIES_PRINCIPAIS.includes(dados.especie)
      ? dados.especie
      : '';

  function salvar() {
    const encontrados = validarPet(dados);
    if (Object.keys(encontrados).length > 0) {
      setErros(encontrados);
      Alert.alert('Confira o formulário', 'Preencha os campos obrigatórios marcados em vermelho.');
      return;
    }

    cadastro.mutate(limparDados(dados), {
      onSuccess: () => {
        Alert.alert('Pronto!', `${dados.nome} foi cadastrado(a) com sucesso.`);
        navigation.goBack();
      },
      onError: (erro) => {
        Alert.alert('Erro ao salvar', erro.message);
      },
    });
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
        <Text style={texto.legenda}>Campos com * são obrigatórios.</Text>

        <Text style={texto.secao} accessibilityRole="header">
          Sobre o animal
        </Text>

        <Campo
          rotulo="Nome *"
          placeholder="Ex: Thor"
          erro={erros.nome}
          value={dados.nome}
          onChangeText={(t) => alterar('nome', t)}
        />

        <Escolha
          rotulo="Espécie *"
          opcoes={OPCOES_ESPECIE}
          valor={especieSelecionada}
          onChange={escolherEspecie}
          erro={!outraEspecie ? erros.especie : undefined}
        />

        {outraEspecie && (
          <Campo
            rotulo="Qual espécie? *"
            placeholder="Ex: Coelho, Hamster, Calopsita"
            erro={erros.especie}
            value={dados.especie}
            onChangeText={(t) => alterar('especie', t)}
            autoFocus
          />
        )}

        <Campo
          rotulo="Raça"
          placeholder="Ex: SRD"
          dica="Se não souber, use SRD (sem raça definida)."
          value={dados.raca}
          onChangeText={(t) => alterar('raca', t)}
        />

        <Escolha
          rotulo="Porte *"
          opcoes={OPCOES_PORTE}
          valor={dados.porte}
          onChange={(v) => alterar('porte', v)}
          erro={erros.porte}
        />

        <Campo
          rotulo="Idade *"
          placeholder="Ex: 2 anos"
          erro={erros.idade}
          value={dados.idade}
          onChangeText={(t) => alterar('idade', t)}
        />
        <Campo
          rotulo="Temperamento e histórico"
          placeholder="Ex: Dócil, brincalhão, foi resgatado em 2025..."
          multiline
          numberOfLines={4}
          textAlignVertical="top"
          value={dados.descricao}
          onChangeText={(t) => alterar('descricao', t)}
        />
        <Campo
          rotulo="URL da foto"
          placeholder="https://..."
          dica="Opcional. Cole o link de uma imagem da internet."
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          erro={erros.fotoURL}
          value={dados.fotoURL}
          onChangeText={(t) => alterar('fotoURL', t)}
        />

        <Text style={texto.secao} accessibilityRole="header">
          Abrigo e contato
        </Text>

        <Campo
          rotulo="Abrigo *"
          placeholder="Ex: Abrigo Municipal Patas Felizes"
          erro={erros.abrigo}
          value={dados.abrigo}
          onChangeText={(t) => alterar('abrigo', t)}
        />
        <Campo
          rotulo="WhatsApp para contato *"
          placeholder="(81) 99999-1234"
          dica="Com DDD. É para este número que o botão de adoção vai mandar mensagem."
          keyboardType="phone-pad"
          erro={erros.contato}
          value={dados.contato}
          onChangeText={(t) => alterar('contato', t)}
        />

        <BotaoPrincipal
          titulo={cadastro.isPending ? 'Salvando...' : 'Cadastrar animal'}
          onPress={salvar}
          desativado={cadastro.isPending}
        />

        <Pressable
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          style={({ pressed }) => [
            botoes.secundario,
            { marginTop: espacos.m },
            pressed && botoes.pressionado,
          ]}
        >
          <Text style={botoes.secundarioTexto}>Cancelar</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export default function CadastroScreen({ navigation }) {
  const [liberado, setLiberado] = useState(false);

  if (!liberado) return <TelaSenha onLiberar={() => setLiberado(true)} />;
  return <Formulario navigation={navigation} />;
}
