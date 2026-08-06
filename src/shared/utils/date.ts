import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import type { Timestamp } from 'firebase/firestore';

export const formatDate = (date: Date | Timestamp | string): string => {
  const d = toDate(date);
  if (isToday(d)) return 'Hoje';
  if (isYesterday(d)) return 'Ontem';
  return format(d, "d 'de' MMMM 'de' yyyy", { locale: ptBR });
};

export const formatDateTime = (date: Date | Timestamp | string): string => {
  const d = toDate(date);
  return format(d, "d MMM yyyy 'às' HH:mm", { locale: ptBR });
};

export const formatRelative = (date: Date | Timestamp | string): string => {
  return formatDistanceToNow(toDate(date), { addSuffix: true, locale: ptBR });
};

export const formatTime = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
};

export const toDate = (date: any): Date => {
  if (!date) return new Date();
  if (date instanceof Date) return date;
  if (typeof date === 'string' || typeof date === 'number') return new Date(date);
  if (typeof date.toDate === 'function') return date.toDate();
  if (typeof date.seconds === 'number') return new Date(date.seconds * 1000);
  return new Date();
};

export const getTodayString = (): string => {
  return format(new Date(), 'yyyy-MM-dd');
};

export const addMonthsToNow = (months: number): Date => {
  const d = new Date();
  d.setMonth(d.getMonth() + months);
  return d;
};

export const addYearsToNow = (years: number): Date => {
  const d = new Date();
  d.setFullYear(d.getFullYear() + years);
  return d;
};

export const capsuleIntervalToDate = (interval: string): Date => {
  switch (interval) {
    case '1m': return addMonthsToNow(1);
    case '3m': return addMonthsToNow(3);
    case '6m': return addMonthsToNow(6);
    case '1y': return addYearsToNow(1);
    case '2y': return addYearsToNow(2);
    case '5y': return addYearsToNow(5);
    case '10y': return addYearsToNow(10);
    default: return addMonthsToNow(1);
  }
};

export const formatCountdown = (targetDate: Date): string => {
  const now = new Date();
  const diff = targetDate.getTime() - now.getTime();
  if (diff <= 0) return 'Disponível!';

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
};
