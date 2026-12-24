import { getLiturgicalSeason } from '../liturgy';

const on = (y: number, m: number, d: number) => getLiturgicalSeason(new Date(y, m - 1, d, 10));

describe('getLiturgicalSeason', () => {
  // Páscoa de 2027: 28 de março.
  it.each([
    [20, 'Quaresma'],
    [21, 'Domingo de Ramos'],
    [22, 'Semana Santa'],
    [24, 'Semana Santa'],
    [25, 'Quinta-feira Santa'],
    [26, 'Sexta-feira Santa'],
    [27, 'Sábado Santo'],
    [28, 'Tempo Pascal'],
  ])('nomeia cada dia da Semana Santa (%i de março de 2027)', (day, name) => {
    expect(on(2027, 3, day).name).toBe(name);
  });

  it('veste vermelho em Ramos, na Sexta-feira Santa e em Pentecostes', () => {
    const red = on(2027, 5, 16);
    expect(red.name).toBe('Pentecostes');
    expect(on(2027, 3, 21).light).toBe(red.light);
    expect(on(2027, 3, 26).light).toBe(red.light);
  });

  it('nunca chama de Tempo Pascal um dia antes do domingo de Páscoa', () => {
    // [ano, mês, dia] da Páscoa, tabela oficial.
    for (const [y, m, d] of [[2024, 3, 31], [2025, 4, 20], [2026, 4, 5], [2027, 3, 28], [2028, 4, 16], [2038, 4, 25]]) {
      expect(on(y, m, d).key).toBe('easter');
      for (let back = 1; back <= 7; back += 1) expect(on(y, m, d - back).key).not.toBe('easter');
    }
  });

  it('termina o Natal no Batismo do Senhor, na segunda quando a Epifania cai em 7 ou 8', () => {
    expect(on(2023, 1, 9).name).toBe('Tempo do Natal'); // Epifania no domingo 8
    expect(on(2023, 1, 10).name).toBe('Tempo Comum');
    expect(on(2027, 1, 10).name).toBe('Tempo do Natal'); // Epifania no domingo 3
    expect(on(2027, 1, 11).name).toBe('Tempo Comum');
  });

  it('mantém os outros tempos', () => {
    expect(on(2026, 12, 24).name).toBe('Advento');
    expect(on(2026, 12, 25).name).toBe('Tempo do Natal');
    expect(on(2027, 2, 9).name).toBe('Tempo Comum');
    expect(on(2027, 2, 10).name).toBe('Quaresma');
    expect(on(2027, 5, 17).name).toBe('Tempo Comum');
  });
});
