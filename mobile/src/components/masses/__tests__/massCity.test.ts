import { citiesWithMass, cityByChurch, filterByCity } from '../massCity';

const mass = (id: number, churchId: number) => ({ id, churchId, dayOfWeek: 'Domingo', time: '09:00', type: 'Missa Dominical' });
const cityOf = cityByChurch([{ id: 1, city: 'Rifaina' }, { id: 2, city: 'Franca' }, { id: 3, city: 'Itirapuã' }, { id: 4, city: 'Orlândia' }]);
const masses = [mass(1, 1), mass(2, 2), mass(3, 2), mass(4, 3)];

describe('citiesWithMass', () => {
  it('traz a cidade mais atendida primeiro e omite cidade sem missa', () => {
    expect(citiesWithMass(masses, cityOf)).toEqual(['Franca', 'Itirapuã', 'Rifaina']);
  });
  it('põe a cidade salva na frente, sem repetir', () => {
    expect(citiesWithMass(masses, cityOf, 'Rifaina')).toEqual(['Rifaina', 'Franca', 'Itirapuã']);
    expect(citiesWithMass(masses, cityOf, 'Orlândia')).toEqual(['Franca', 'Itirapuã', 'Rifaina']);
  });
  it('fica vazia enquanto as igrejas não chegaram', () => {
    expect(citiesWithMass(masses, cityByChurch(null))).toEqual([]);
  });
});

describe('filterByCity', () => {
  it('sem cidade devolve a diocese inteira', () => expect(filterByCity(masses, cityOf, null)).toBe(masses));
  it('com cidade devolve só as missas dela', () => expect(filterByCity(masses, cityOf, 'Franca').map((m) => m.id)).toEqual([2, 3]));
});
