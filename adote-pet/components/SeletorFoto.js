import { useState } from 'react';
import { ActivityIndicator, Alert, Image as Foto, Pressable, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { enviarFoto } from '../services/api';
import { base, botoes, cores, texto } from '../styles/tema';
import styles from '../styles/seletorFoto';

// Escolhe uma foto (galeria ou câmera), envia ao Back4App e devolve a URL em onChange.
export default function SeletorFoto({ valor, onChange, onEnviando, erro }) {
  const [enviando, setEnviando] = useState(false);

  async function escolher(origem) {
    if (origem === 'camera') {
      const permissao = await ImagePicker.requestCameraPermissionsAsync();
      if (!permissao.granted) {
        Alert.alert('Sem permissão', 'Libere o acesso à câmera nas configurações do celular.');
        return;
      }
    }

    const opcoes = { mediaTypes: ['images'], allowsEditing: true, aspect: [4, 3], quality: 0.5, base64: true };
    const resultado =
      origem === 'camera'
        ? await ImagePicker.launchCameraAsync(opcoes)
        : await ImagePicker.launchImageLibraryAsync(opcoes);

    if (resultado.canceled) return;

    const foto = resultado.assets[0];
    setEnviando(true);
    onEnviando?.(true);
    try {
      const url = await enviarFoto(foto.base64, foto.mimeType || 'image/jpeg');
      onChange(url);
    } catch (e) {
      Alert.alert('Erro ao enviar a foto', e.message);
    } finally {
      setEnviando(false);
      onEnviando?.(false);
    }
  }

  return (
    <View style={styles.campo}>
      <Text style={texto.rotulo}>Foto do animal</Text>

      <View style={styles.previa}>
        {enviando ? (
          <ActivityIndicator size="large" color={cores.primaria} />
        ) : valor ? (
          <Foto source={{ uri: valor }} style={styles.imagem} resizeMode="cover" />
        ) : (
          <Text style={styles.semFoto}>📷 Nenhuma foto escolhida</Text>
        )}
      </View>

      <View style={styles.botoes}>
        <Pressable
          style={({ pressed }) => [botoes.secundario, styles.botao, pressed && botoes.pressionado]}
          onPress={() => escolher('galeria')}
          disabled={enviando}
          accessibilityRole="button"
        >
          <Text style={botoes.secundarioTexto}>🖼️ Galeria</Text>
        </Pressable>
        <Pressable
          style={({ pressed }) => [botoes.secundario, styles.botao, pressed && botoes.pressionado]}
          onPress={() => escolher('camera')}
          disabled={enviando}
          accessibilityRole="button"
        >
          <Text style={botoes.secundarioTexto}>📷 Câmera</Text>
        </Pressable>
      </View>

      <TextInput
        style={[base.input, styles.link, erro && base.inputErro]}
        placeholder="ou cole o link de uma imagem (https://...)"
        placeholderTextColor={cores.suave}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="url"
        value={valor}
        onChangeText={onChange}
        editable={!enviando}
        accessibilityLabel="Link da foto"
      />
      {erro ? <Text style={texto.erro}>{erro}</Text> : null}
    </View>
  );
}