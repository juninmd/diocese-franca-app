import type { Mass, NextMass } from '../types';

/**
 * Formata o resultado de `findNextMass` (backend) em um texto amigável,
 * ex.: "Domingo às 09:00 (em 2 dias)".
 */
export const formatNextMass = (nextMass: Pick<NextMass, 'startsInMinutes' | 'dayOfWeek' | 'time'> | null | undefined): string | null => {
  if (!nextMass) return null;

  const minutes = nextMass.startsInMinutes;
  let when;
  if (minutes < 60) {
    when = `em ${Math.max(minutes, 0)} min`;
  } else if (minutes < 24 * 60) {
    when = `em ${Math.round(minutes / 60)}h`;
  } else {
    const days = Math.round(minutes / (24 * 60));
    when = `em ${days} dia${days > 1 ? 's' : ''}`;
  }

  return `${nextMass.dayOfWeek} às ${nextMass.time} (${when})`;
};

/**
 * Formata uma distância em km em um texto curto (ex.: "800 m" ou "3.2 km").
 */
export const formatDistance = (distanceKm: number | null | undefined): string | null => {
  if (distanceKm === undefined || distanceKm === null) return null;
  if (distanceKm < 1) return `${Math.round(distanceKm * 1000)} m`;
  return `${distanceKm.toFixed(1)} km`;
};

const DAY_INDEX: Record<string, number> = {
  Domingo: 0, 'Segunda-feira': 1, 'Terça-feira': 2, 'Quarta-feira': 3, 'Quinta-feira': 4, 'Sexta-feira': 5, 'Sábado': 6,
};
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WEEK_MINUTES = 7 * 24 * 60;
export const DIOCESE_TIMEZONE = 'America/Sao_Paulo';

export interface DioceseClock {
  /** 0 = domingo ... 6 = sábado */
  day: number;
  minutes: number;
  year: number;
  month: number;
  date: number;
  /** "HH:MM" no relógio de Franca */
  hhmm: string;
}

// Criar Intl.DateTimeFormat é caro e as telas calculam a próxima missa várias vezes por render.
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatterFor(timeZone: string): Intl.DateTimeFormat {
  let formatter = formatters.get(timeZone);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat('en-US', {
      timeZone, weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
    });
    formatters.set(timeZone, formatter);
  }
  return formatter;
}

const pad = (n: number): string => String(n).padStart(2, '0');

// Relógio de Franca/SP (os horários das missas são de lá); cai para o relógio do aparelho se o Intl falhar.
export function dioceseClock(now: Date = new Date(), timeZone: string = DIOCESE_TIMEZONE): DioceseClock {
  try {
    const parts = formatterFor(timeZone)
      .formatToParts(now)
      .reduce<Partial<Record<Intl.DateTimeFormatPartTypes, string>>>((acc, p) => ({ ...acc, [p.type]: p.value }), {});
    const day = WEEKDAYS.indexOf(parts.weekday ?? '');
    const hours = Number(parts.hour);
    const minutes = Number(parts.minute);
    if (day >= 0 && Number.isFinite(hours) && Number.isFinite(minutes)) {
      const hour = hours % 24;
      return {
        day,
        minutes: hour * 60 + minutes,
        year: Number(parts.year),
        month: Number(parts.month),
        date: Number(parts.day),
        hhmm: `${pad(hour)}:${pad(minutes)}`,
      };
    }
  } catch (error) {
    // usa o relógio local abaixo
  }
  const hours = now.getHours();
  const minutes = now.getMinutes();
  return {
    day: now.getDay(),
    minutes: hours * 60 + minutes,
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    date: now.getDate(),
    hhmm: `${pad(hours)}:${pad(minutes)}`,
  };
}

/**
 * Próxima missa de uma lista de missas da igreja, calculada no aparelho (mesma regra do backend).
 * Assim o dado em cache nunca mostra um "em 3h" desatualizado.
 */
export function computeNextMass<M extends Mass>(masses: M[] | null | undefined, now: Date = new Date()): (M & { startsInMinutes: number }) | null {
  if (!masses || masses.length === 0) return null;
  const clock = dioceseClock(now);
  const current = clock.day * 24 * 60 + clock.minutes;
  let best: (M & { startsInMinutes: number }) | null = null;
  masses.forEach((mass) => {
    const day = DAY_INDEX[mass.dayOfWeek];
    const [hours, minutes] = (mass.time || '').split(':').map(Number);
    if (day === undefined || Number.isNaN(hours) || Number.isNaN(minutes)) return;
    let until = day * 24 * 60 + hours * 60 + minutes - current;
    if (until < 0) until += WEEK_MINUTES;
    if (!best || until < best.startsInMinutes) best = { ...mass, startsInMinutes: until };
  });
  return best;
}
