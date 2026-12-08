import { expect, test } from 'claude-code/testing'

import { aCourtDans, duree, franchit, H5, rythme } from '../hooks/calc'

test('rythme : 2 h écoulées sur 5 h = 40 %', async () => {
  const now = Date.parse('2026-12-09T10:00:00Z')
  expect(Math.round(rythme({ pct: 10, resetsAt: '2026-12-09T13:00:00Z' }, H5, now) ?? -1)).toBe(40)
  expect(rythme({ pct: 10, resetsAt: null }, H5, now)).toBe(null)
  expect(rythme(null, H5, now)).toBe(null)
  // fenêtre déjà réinitialisée : borné à 100
  expect(rythme({ pct: 10, resetsAt: '2026-12-09T09:00:00Z' }, H5, now)).toBe(100)
})

test("franchit : une seule alerte jusqu'au retour sous le seuil", async () => {
  let arme = true
  const pas = (v: number) => {
    const r = franchit(arme, v, 80, 70)
    arme = r.arme
    return r.alerte
  }
  expect([pas(50), pas(82), pas(90), pas(75), pas(85), pas(60), pas(81)]).toEqual([false, true, false, false, false, false, true])
})

test('à court dans : projection au rythme actuel', async () => {
  const now = Date.parse('2026-12-09T10:00:00Z')
  const reset = '2026-12-09T13:00:00Z' // 2 h écoulées, 3 h restantes
  // 60 % en 2 h → 40 % restants en 1 h 20, avant le reset
  expect(duree(aCourtDans({ pct: 60, resetsAt: reset }, H5, now) ?? -1)).toBe('1 h 20')
  // 30 % en 2 h → tient jusqu'au reset
  expect(aCourtDans({ pct: 30, resetsAt: reset }, H5, now)).toBe(null)
  expect(duree(40 * 60000)).toBe('40 min')
  expect(duree((53 * 60) * 60000)).toBe('2 j 5 h')
})
