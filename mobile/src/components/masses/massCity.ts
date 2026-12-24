// Filtro da aba Missas por cidade (sem dependência de UI).
import type { Church, Mass } from '../../types';

/** Cidade de cada igreja, por id. `/api/masses` não traz a cidade; ela vem da lista de igrejas. */
export function cityByChurch(churches: Pick<Church, 'id' | 'city'>[] | null | undefined): Map<number, string> {
  return new Map((churches || []).filter((c) => c.city).map((c) => [c.id, c.city]));
}

/** Cidades que têm missa: a salva primeiro, depois a mais atendida (Franca) e o resto em ordem alfabética. */
export function citiesWithMass(masses: Mass[], cityOf: Map<number, string>, saved?: string | null): string[] {
  const count = new Map<string, number>();
  masses.forEach((m) => {
    const city = cityOf.get(m.churchId);
    if (city) count.set(city, (count.get(city) || 0) + 1);
  });
  const names = [...count.keys()].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const busiest = names.reduce<string | null>((best, c) => (best === null || count.get(c)! > count.get(best)! ? c : best), null);
  const first = [saved, busiest].filter((c): c is string => !!c && count.has(c));
  return [...new Set([...first, ...names])];
}

export function filterByCity<M extends Mass>(masses: M[], cityOf: Map<number, string>, city: string | null): M[] {
  return city ? masses.filter((m) => cityOf.get(m.churchId) === city) : masses;
}
