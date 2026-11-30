import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, Text, TextInput } from 'react-native';
import { senhaCorreta } from '../utils/validacao';
import { base, botoes, cores } from '../styles/tema';
import styles from '../styles/cadastro';

// Pede a senha do painel do abrigo e chama onLiberar quando estiver certa.
export default function TelaSenha({ onLiberar }) {
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [focado, setFocado] = useState(false);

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
        Área restrita aos abrigos parceiros. Digite a senha para gerenciar os animais.
      </Text>

      <Text style={styles.rotulo}>Senha</Text>
      <TextInput
        style={[styles.input, { marginTop: 6 }, focado && base.inputFocado, erro && styles.inputErro]}
        placeholderTextColor={cores.suave}
        value={senha}
        onChangeText={(valor) => {
          setSenha(valor);
          setErro('');
        }}
        onFocus={() => setFocado(true)}
        onBlur={() => setFocado(false)}
        secureTextEntry
        autoFocus
        returnKeyType="go"
        onSubmitEditing={entrar}
        accessibilityLabel="Senha"
      />
      {erro ? <Text style={[styles.erro, { marginTop: 6 }]}>{erro}</Text> : null}

      <Pressable
        onPress={entrar}
        accessibilityRole="button"
        style={({ pressed }) => [botoes.primario, { marginTop: 16 }, pressed && botoes.pressionado]}
      >
        <Text style={botoes.primarioTexto}>Entrar</Text>
      </Pressable>
    </KeyboardAvoidingView>
  );
}
