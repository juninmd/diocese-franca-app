import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@diocese_mass_city';

/** Cidade escolhida na aba Missas (null = toda a diocese), lembrada no aparelho. */
export function useMassCity() {
  const [city, setCity] = useState<string | null>(null);
  // A que veio do aparelho: vai para o início da lista e não muda de lugar a cada toque.
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(KEY)
      .then((value) => { if (active && value) { setSaved(value); setCity((current) => current ?? value); } })
      .catch(() => undefined); // sem armazenamento, a tela só abre em "Todas as cidades"
    return () => { active = false; };
  }, []);

  const choose = useCallback((next: string | null) => {
    setCity(next);
    (next ? AsyncStorage.setItem(KEY, next) : AsyncStorage.removeItem(KEY)).catch(() => undefined);
  }, []);

  return { city, saved, choose };
}
