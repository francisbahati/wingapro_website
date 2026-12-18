// app/lib/format.ts — small helpers shared by every page.
import { AxiosError } from 'axios';

export const OFFICE_PHONE = '0626280497';
export const OFFICE_PHONE_INTL = '+255 626 280 497';
export const SUPPORT_WHATSAPP = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || '255626280497';
export const MIN_DEPOSIT = 1000;
export const MIN_WITHDRAW = 25000;

export const NETWORKS = [
  { name: 'Vodacom', label: 'Vodacom', logo: '/images/vodacom.webp', color: '#E60000' },
  { name: 'Airtel', label: 'Airtel', logo: '/images/airtel.webp', color: '#ED1C24' },
  { name: 'Tigo', label: 'Mixx by Yas', logo: '/images/yas.webp', color: '#0066CC' },
  { name: 'Halotel', label: 'Halotel', logo: '/images/halotel.webp', color: '#F58220' },
] as const;

export function networkInfo(name?: string | null) {
  return NETWORKS.find((n) => n.name.toLowerCase() === String(name ?? '').toLowerCase());
}

export function networkLabel(name?: string | null) {
  return networkInfo(name)?.label ?? name ?? '';
}

export function toNum(v: unknown): number {
  const n = typeof v === 'number' ? v : parseFloat(String(v ?? ''));
  return Number.isFinite(n) ? n : 0;
}

export function money(v: unknown, locale = 'sw-TZ'): string {
  try {
    return Math.round(toNum(v)).toLocaleString(locale);
  } catch {
    return Math.round(toNum(v)).toLocaleString();
  }
}

export function fmtDate(v: unknown, locale = 'sw-TZ', withTime = true): string {
  const d = v ? new Date(String(v)) : null;
  if (!d || Number.isNaN(d.getTime())) return '—';
  try {
    return d.toLocaleString(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
    });
  } catch {
    return d.toLocaleString();
  }
}

export function timeAgo(v: unknown, locale = 'sw-TZ'): string {
  const d = v ? new Date(String(v)) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  const diff = (d.getTime() - Date.now()) / 1000;
  const abs = Math.abs(diff);
  try {
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    if (abs < 60) return rtf.format(Math.round(diff), 'second');
    if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
    if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
    if (abs < 86400 * 7) return rtf.format(Math.round(diff / 86400), 'day');
  } catch {
    /* fall through */
  }
  return fmtDate(v, locale, false);
}

/** 0712345678 from +255712345678 / 255712345678 / 712345678. */
export function normalizePhone(value: string): string {
  let v = String(value ?? '').replace(/[\s-]+/g, '');
  if (v.startsWith('+255')) v = '0' + v.slice(4);
  if (v.startsWith('255') && v.length === 12) v = '0' + v.slice(3);
  if (v.length === 9 && /^\d+$/.test(v)) v = '0' + v;
  return v;
}

/** Strict: Tanzanian mobile only (needed for mobile money payments). */
export const isValidPhone = (v: string) => /^0[67]\d{8}$/.test(normalizePhone(v));
export const isTanzanianPhone = isValidPhone;

const PHONE_CHARS = /^[+\d\s\-().]+$/;
export const PHONE_MIN_DIGITS = 6;
export const PHONE_MAX_DIGITS = 20;
export const phoneDigits = (v: string) => String(v ?? '').replace(/\D/g, '').length;

/** Any phone number (Tanzanian or not): digits, + - ( ) . spaces, 6–20 digits. */
export function isAcceptablePhone(v: string): boolean {
  const s = String(v ?? '').trim();
  if (!s || !PHONE_CHARS.test(s)) return false;
  const n = phoneDigits(s);
  return n >= PHONE_MIN_DIGITS && n <= PHONE_MAX_DIGITS;
}

/** What to send to the API: Tanzanian → 07XXXXXXXX, other numbers cleaned (00… → +…). */
export function phoneForApi(v: string): string {
  if (isTanzanianPhone(v)) return normalizePhone(v);
  let s = String(v ?? '').trim().replace(/[\s\-().]/g, '');
  if (s.startsWith('00')) s = '+' + s.slice(2);
  return s;
}

/** Keeps only characters a phone number can have while typing. */
export const phoneInputFilter = (v: string) => v.replace(/[^\d+\s\-()]/g, '').slice(0, 26);
export const isValidEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v ?? '').trim());
export const isValidPassword = (v: string) => /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/.test(v);
export const isValidUsername = (v: string) => /^[A-Za-z0-9_.]{3,30}$/.test(String(v ?? '').trim());

export function newIdempotencyKey(prefix = 'web'): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID();
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/** Best message from an API error. */
export function apiMessage(err: unknown, fallback: string, offline?: string): string {
  if (err instanceof AxiosError) {
    if (!err.response) return offline ?? fallback;
    const m = (err.response.data as { message?: unknown } | undefined)?.message;
    if (typeof m === 'string' && m.trim()) return m;
    return fallback;
  }
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export type OrderStatus = 'pending_payment' | 'waiting' | 'taken' | 'delivered' | 'completed' | 'cancelled';

export const STATUS_COLOR: Record<string, string> = {
  pending_payment: '#F59E0B',
  waiting: '#3B82F6',
  taken: '#8B5CF6',
  delivered: '#00B4D8',
  completed: '#10B981',
  cancelled: '#EF4444',
};

export const ACTIVE_STATUSES = ['pending_payment', 'waiting', 'taken', 'delivered'];

export function statusColor(s?: string | null) {
  return STATUS_COLOR[String(s ?? '')] ?? '#64748B';
}

/** Order steps for the progress bar, index of the current one. */
export const ORDER_STEPS = ['pending_payment', 'waiting', 'taken', 'delivered', 'completed'] as const;
export function stepIndex(s?: string | null) {
  const i = ORDER_STEPS.indexOf(String(s ?? '') as (typeof ORDER_STEPS)[number]);
  return i < 0 ? 0 : i;
}

export function initials(name?: string | null) {
  const n = String(name ?? '').trim();
  return n ? n[0].toUpperCase() : 'W';
}

export function whatsappLink(text: string) {
  return `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(text)}`;
}
