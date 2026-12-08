// Calculs purs de la jauge, testés dans tests/calc.test.ts
import type { Fenetre } from '../types'

export const H5 = 5 * 3600 * 1000
export const J7 = 7 * 24 * 3600 * 1000

// % de la fenêtre déjà écoulé = où l'on devrait être en consommant régulièrement
export const rythme = (f: Fenetre | null, duree: number, now: number) => {
  const fin = f?.resetsAt ? Date.parse(f.resetsAt) : NaN
  if (!Number.isFinite(fin)) return null
  return Math.min(100, Math.max(0, 100 * (1 - (fin - now) / duree)))
}

// Alerte une fois au franchissement, réarmée seulement sous le seuil de retour (évite le clignotement)
export const franchit = (arme: boolean, valeur: number, seuil: number, retour: number) =>
  arme ? { alerte: valeur >= seuil, arme: valeur < seuil } : { alerte: false, arme: valeur < retour }

// À ce rythme, dans combien de ms la limite est vide ; null si elle tient jusqu'au reset (ou si on ne sait pas)
export const aCourtDans = (f: Fenetre | null, duree: number, now: number) => {
  const fin = f?.resetsAt ? Date.parse(f.resetsAt) : NaN
  if (f === null || !Number.isFinite(fin)) return null
  const ecoule = duree - (fin - now)
  if (ecoule <= 0 || f.pct <= 0) return null
  const reste = f.pct >= 100 ? 0 : ((100 - f.pct) / f.pct) * ecoule
  return reste < fin - now ? reste : null
}

export const resetDans = (f: Fenetre | null, now: number) => {
  const fin = f?.resetsAt ? Date.parse(f.resetsAt) : NaN
  return Number.isFinite(fin) ? Math.max(0, fin - now) : null
}

// 40 min · 1 h 20 · 2 j 5 h
export const duree = (ms: number) => {
  const min = Math.round(ms / 60000)
  if (min < 60) return `${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `${h} h${min % 60 ? ` ${String(min % 60).padStart(2, '0')}` : ''}`
  return `${Math.floor(h / 24)} j${h % 24 ? ` ${h % 24} h` : ''}`
}
