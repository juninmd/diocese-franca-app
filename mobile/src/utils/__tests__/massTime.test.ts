import { computeNextMass, formatNextMass, massCountdown } from '../massTime';

const mass = (dayOfWeek: string, time: string) => ({ id: 1, churchId: 1, type: 'Missa', dayOfWeek, time });
// 2026-12-20 é domingo; horários no relógio de Franca (-03:00).
const next = (now: string, dayOfWeek: string, time: string) => computeNextMass([mass(dayOfWeek, time)], new Date(`${now}:00-03:00`))!;
const text = (now: string, dayOfWeek: string, time: string) => formatNextMass(next(now, dayOfWeek, time));

describe('formatNextMass', () => {
  it('conta dias do calendário, não blocos de 24h', () => {
    expect(text('2026-12-18T08:00', 'Domingo', '20:00')).toBe('Domingo às 20:00 (em 2 dias)'); // 60h
    expect(text('2026-12-18T22:00', 'Domingo', '09:00')).toBe('Domingo às 09:00 (em 2 dias)'); // 35h
    expect(text('2026-12-20T10:00', 'Domingo', '09:00')).toBe('Domingo às 09:00 (em 7 dias)');
  });

  it('diz "amanhã" para qualquer horário do dia seguinte', () => {
    expect(text('2026-12-19T08:00', 'Domingo', '20:00')).toBe('Domingo às 20:00 (amanhã)'); // 36h
    expect(text('2026-12-19T23:50', 'Domingo', '06:00')).toBe('Domingo às 06:00 (amanhã)');
    expect(text('2026-12-19T00:00', 'Domingo', '00:00')).toBe('Domingo às 00:00 (amanhã)');
  });

  it('mostra horas e minutos hoje, sem arredondar para cima', () => {
    expect(text('2026-12-20T17:30', 'Domingo', '19:00')).toBe('Domingo às 19:00 (em 1h30)');
    expect(text('2026-12-20T17:00', 'Domingo', '19:00')).toBe('Domingo às 19:00 (em 2h)');
    expect(text('2026-12-20T00:00', 'Domingo', '19:05')).toBe('Domingo às 19:05 (em 19h05)');
    expect(text('2026-12-20T18:45', 'Domingo', '19:00')).toBe('Domingo às 19:00 (em 15 min)');
    expect(text('2026-12-20T19:00', 'Domingo', '19:00')).toBe('Domingo às 19:00 (em 0 min)');
  });

  it('retorna null sem próxima missa', () => {
    expect(formatNextMass(null)).toBeNull();
  });

  it('concorda com o calendário em todos os horários da semana', () => {
    const start = Date.parse('2026-12-20T00:00:00-03:00');
    const quarter = 15 * 60000;
    const day = 86400000;
    for (let t = start; t < start + 7 * day; t += quarter) {
      const result = computeNextMass([mass('Quarta-feira', '19:30')], new Date(t))!;
      const days = Math.floor((t + result.startsInMinutes * 60000 - start) / day) - Math.floor((t - start) / day);
      const expected = days === 0 ? /\(em \d+(h\d{0,2}| min)\)$/ : days === 1 ? /\(amanhã\)$/ : new RegExp(`\\(em ${days} dias\\)$`);
      expect(formatNextMass(result)).toMatch(expected);
    }
  });
});

describe('massCountdown', () => {
  it('usa a mesma contagem no anel da Home', () => {
    expect(massCountdown(next('2026-12-20T18:45', 'Domingo', '19:00'))).toEqual({ value: '15', unit: 'min' });
    expect(massCountdown(next('2026-12-20T17:30', 'Domingo', '19:00'))).toEqual({ value: '1:30', unit: 'horas' });
    expect(massCountdown(next('2026-12-19T08:00', 'Domingo', '20:00'))).toEqual({ value: '1', unit: 'dia' });
    expect(massCountdown(next('2026-12-18T08:00', 'Domingo', '20:00'))).toEqual({ value: '2', unit: 'dias' });
  });
});
