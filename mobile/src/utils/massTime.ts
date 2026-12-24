import type { Mass, NextMass } from '../types';

type NextMassWhen = Pick<NextMass, 'startsInMinutes' | 'time'>;

const pad = (n: number): string => String(n).padStart(2, '0');
const DAY_MINUTES = 24 * 60;

// Dias de calendário até a missa (0 = hoje). Contar blocos de 24h erra o dia: na sexta de manhã,
// a missa de domingo à noite está a 60h, mas é "em 2 dias", não 3.
function daysUntil({ startsInMinutes, time }: NextMassWhen): number {
  const [hours, minutes] = time.split(':').map(Number);
  return Math.ceil((startsInMinutes - (hours * 60 + minutes)) / DAY_MINUTES);
}

/**
 * Formata a próxima missa em um texto amigável, ex.: "Domingo às 09:00 (em 2 dias)",
 * "Domingo às 09:00 (amanhã)" ou "Domingo às 19:00 (em 1h30)".
 */
export const formatNextMass = (nextMass: (NextMassWhen & Pick<NextMass, 'dayOfWeek'>) | null | undefined): string | null => {
  if (!nextMass) return null;

  const minutes = Math.max(nextMass.startsInMinutes, 0);
  const days = daysUntil(nextMass);
  let when = `em ${days} dias`;
  if (days === 1) when = 'amanhã';
  else if (days < 1 && minutes < 60) when = `em ${minutes} min`;
  else if (days < 1) when = `em ${Math.floor(minutes / 60)}h${minutes % 60 ? pad(minutes % 60) : ''}`;

  return `${nextMass.dayOfWeek} às ${nextMass.time} (${when})`;
};

/** Contagem regressiva do anel da Home: "15 min", "1:30 horas", "1 dia", "2 dias". */
export function massCountdown(nextMass: NextMassWhen): { value: string; unit: string } {
  const minutes = Math.max(nextMass.startsInMinutes, 0);
  if (minutes < 60) return { value: String(minutes), unit: 'min' };
  if (minutes < DAY_MINUTES) return { value: `${Math.floor(minutes / 60)}:${pad(minutes % 60)}`, unit: 'horas' };
  const days = daysUntil(nextMass);
  return { value: String(days), unit: days === 1 ? 'dia' : 'dias' };
}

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
