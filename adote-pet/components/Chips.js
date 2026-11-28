import { Pressable, Text, View } from 'react-native';
import { botoes, chips } from '../styles/tema';

export default function Chips({ opcoes, valor, onChange, rotulo }) {
  return (
    <View style={chips.linha} accessibilityRole="radiogroup" accessibilityLabel={rotulo}>
      {opcoes.map((opcao) => {
        const ativo = opcao.valor === valor;
        return (
          <Pressable
            key={opcao.rotulo}
            onPress={() => onChange(opcao.valor)}
            accessibilityRole="radio"
            accessibilityState={{ checked: ativo }}
            style={({ pressed }) => [
              chips.chip,
              ativo && chips.chipAtivo,
              pressed && botoes.pressionado,
            ]}
          >
            <Text style={[chips.texto, ativo && chips.textoAtivo]}>{opcao.rotulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
