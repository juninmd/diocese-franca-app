// Utilitários de dados dos horários de missa (sem dependência de UI).
import { dioceseClock } from '../../utils/massTime';
import type { Mass } from '../../types';

export const DAY_NAMES = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'] as const;
export const DAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'] as const;

export type DayName = (typeof DAY_NAMES)[number];

export interface WeekDay {
  key: DayName;
  short: string;
  num: number;
  isToday: boolean;
}

// Domingo..sábado da semana corrente em Franca/SP, com dia do mês e flag de "hoje".
export function weekDays(now: Date = new Date()): WeekDay[] {
  const clock = dioceseClock(now);
  const today = new Date(Date.UTC(clock.year, clock.month - 1, clock.date));
  return DAY_NAMES.map((name, i) => {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - clock.day + i);
    return { key: name, short: DAY_SHORT[i], num: d.getUTCDate(), isToday: i === clock.day };
  });
}

// Título da seção: "Hoje, quarta-feira" quando é o dia atual em Franca/SP.
export function dayTitle(dayName: string, now: Date = new Date()): string {
  return dayName === DAY_NAMES[dioceseClock(now).day] ? `Hoje, ${dayName.toLowerCase()}` : dayName;
}

// Agrupa por dia da semana (ordem de domingo a sábado) e ordena por horário.
export function groupByDay<M extends Mass>(list: M[]): { day: DayName; data: M[] }[] {
  return DAY_NAMES.map((day) => ({
    day,
    data: list.filter((m) => m.dayOfWeek === day).sort((a, b) => a.time.localeCompare(b.time)),
  })).filter((s) => s.data.length > 0);
}

// Id da próxima missa de hoje (primeiro horário ainda não passado), no relógio de Franca/SP.
export function findNextMassId(masses: Mass[], now: Date = new Date()): number | null {
  const clock = dioceseClock(now);
  const upcoming = masses
    .filter((m) => m.dayOfWeek === DAY_NAMES[clock.day] && m.time >= clock.hhmm)
    .sort((a, b) => a.time.localeCompare(b.time));
  return upcoming.length ? upcoming[0].id : null;
}

// Separa as missas de hoje que já começaram das que ainda dão tempo ("HH:MM" no relógio de Franca/SP).
export function splitPast<M extends Mass>(list: M[], hhmm: string): { past: M[]; upcoming: M[] } {
  return { past: list.filter((m) => m.time < hhmm), upcoming: list.filter((m) => m.time >= hhmm) };
}
