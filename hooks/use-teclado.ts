import { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';

/**
 * Altura do teclado aberto (0 quando fechado).
 * No Android a tela é edge-to-edge e a janela não encolhe com o teclado, então quem tem
 * botão embaixo precisa somar esta altura para o botão continuar visível.
 */
export function useAlturaTeclado() {
  const [altura, setAltura] = useState(0);

  useEffect(() => {
    const abrir = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const fechar = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const subAbrir = Keyboard.addListener(abrir, e => setAltura(e.endCoordinates.height));
    const subFechar = Keyboard.addListener(fechar, () => setAltura(0));
    return () => {
      subAbrir.remove();
      subFechar.remove();
    };
  }, []);

  return altura;
}
