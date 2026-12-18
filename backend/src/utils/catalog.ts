import { applyDepara } from './applyDepara';
import { readCached } from './fileStore';
import type { Catalog, Church, Depara, Mass, Priest } from '../types';

// Ids das missas de capela começam aqui (masses.json usa 1..N): nunca colidem.
export const CHAPEL_MASS_ID_BASE = 100000;

// Missas das capelas/comunidades (churches.json -> chapels[].masses) no formato de Mass.
export function chapelMasses(churches: readonly Church[]): Mass[] {
  const out: Mass[] = [];
  churches.forEach((church) => church.chapels.forEach((chapel) => (chapel.masses || []).forEach((m) => out.push({
    id: CHAPEL_MASS_ID_BASE + out.length + 1,
    churchId: church.id,
    dayOfWeek: m.dayOfWeek,
    time: m.time,
    type: m.dayOfWeek === 'Domingo' ? 'Missa Dominical' : 'Missa Semanal',
    chapel: { name: chapel.name, address: chapel.address },
  }))));
  return out;
}

// Catálogo servido pela API: dados base + de-para (data/depara.json), com índices por id.
// Reconstruído apenas quando algum dos JSONs muda no disco (ver fileStore.readCached).
let built: Catalog | null = null;

export function getCatalog(): Catalog {
  const rawChurches = readCached<Church[]>('churches.json', []);
  const rawPriests = readCached<Priest[]>('priests.json', []);
  const masses = readCached<Mass[]>('masses.json', []);
  const depara = readCached<Depara>('depara.json', {});
  const sources = [rawChurches, rawPriests, masses, depara];
  if (built && built.sources.every((source, i) => source === sources[i])) return built;

  const churches = applyDepara(rawChurches, depara.churches);
  const priests = applyDepara(rawPriests, depara.priests);
  const churchesById = new Map(churches.map((c) => [c.id, c]));
  const priestsById = new Map(priests.map((p) => [p.id, p]));
  const priestsByChurch = new Map<number, Priest[]>();
  priests.forEach((p) => {
    (p.churchIds || [p.churchId]).forEach((churchId) => {
      const list = priestsByChurch.get(churchId);
      if (list) list.push(p);
      else priestsByChurch.set(churchId, [p]);
    });
  });
  const massesByChurch = new Map<number, Mass[]>();
  masses.forEach((m) => {
    const list = massesByChurch.get(m.churchId);
    if (list) list.push(m);
    else massesByChurch.set(m.churchId, [m]);
  });
  built = { sources, churches, priests, masses, allMasses: [...masses, ...chapelMasses(churches)], churchesById, priestsById, priestsByChurch, massesByChurch };
  return built;
}
