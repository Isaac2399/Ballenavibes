import type { Unit } from '../types'

const money = new Intl.NumberFormat('es-CR', {
  style: 'currency',
  currency: 'CRC',
  maximumFractionDigits: 0,
})

const qty = new Intl.NumberFormat('es-CR', {
  maximumFractionDigits: 2,
})

export function formatMoney(value: number): string {
  return money.format(Math.round(value))
}

export function formatQty(value: number, unit?: Unit): string {
  const n = qty.format(value)
  return unit ? `${n} ${unit}` : n
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('es-CR', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))
}

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('es-CR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(new Date(iso))
}

export function todayKey(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function isoDay(iso: string): string {
  return todayKey(new Date(iso))
}

export function uid(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
}
