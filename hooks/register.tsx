import { atom, read, update } from 'claude-code'
import type { Register, SessionMeasureInput, SessionUsage } from 'claude-code'

import type { Fenetre, Mesure } from '../types'
import { aCourtDans, duree as dureeTexte, franchit, H5, J7, resetDans, rythme } from './calc'

const mesure = atom({ plugin: 'jauge-tokens', key: 'mesure' } as const, null)
// l'heure lue au dessin : la changer chaque minute fait avancer les repères
const maintenant = atom({ plugin: 'jauge-tokens', key: 'maintenant' } as const, 0)

const fenetre = (u: SessionMeasureInput | SessionUsage, kind: string): Fenetre | null => {
  const r = u.rateLimits.find(r => r.kind === kind)
  return r ? { pct: r.percentUsed, resetsAt: r.resetsAt ?? null } : null
}

const versMesure = (u: SessionMeasureInput | SessionUsage): Mesure => ({
  contextPct: u.context.percent ?? null,
  tokens: u.context.tokens ?? null,
  window: u.context.window,
  h5: fenetre(u, 'five_hour'),
  j7: fenetre(u, 'seven_day'),
})

const VERT = '#22c55e'
const ORANGE = '#f59e0b'
const ROUGE = '#ef4444'
const GRIS = '#8a8a8a'
const couleur = (pct: number) => (pct < 50 ? VERT : pct < 80 ? ORANGE : ROUGE)
const k = (n: number) => (n >= 1000 ? `${Math.round(n / 1000)}k` : `${n}`)

// ---------- dessin SVG (desktop / mobile) ----------
const ARC = (x: number, r = 24) => `M ${x + 30 - r} 38 A ${r} ${r} 0 0 1 ${x + 30 + r} 38`
const segment = (x: number, de: number, a: number, c: string) =>
  `<path d="${ARC(x)}" pathLength="100" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 ${de} ${Math.max(a - de, 0.5)} 200"/>`

// anneau pointillé extérieur qui suit le temps écoulé, terminé par une perle
const repere = (x: number, f: number) => {
  const a = Math.PI * (1 - f / 100)
  const px = (x + 30 + 30 * Math.cos(a)).toFixed(1)
  const py = (38 - 30 * Math.sin(a)).toFixed(1)
  return `
    ${f < 2 ? '' : `<path d="M ${x} 38 A 30 30 0 0 1 ${px} ${py}" fill="none" stroke="${GRIS}" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round" stroke-dasharray="0 3.6"/>`}
    <circle cx="${px}" cy="${py}" r="2.6" fill="${GRIS}"/>
    <circle cx="${px}" cy="${py}" r="1.1" fill="#fff" fill-opacity=".9"/>`
}

const textes = (x: number, valeur: string, cv: string, titre: string, sous: string, cs: string) => `
    <text x="${x + 30}" y="37" text-anchor="middle" font-size="12" font-weight="600" fill="${cv}">${valeur}</text>
    <text x="${x + 64}" y="22" font-size="11" font-weight="600" fill="${GRIS}">${titre}</text>
    <text x="${x + 64}" y="36" font-size="10" fill="${cs}" opacity=".85">${sous}</text>`

const fond = (x: number) =>
  `<path d="${ARC(x)}" fill="none" stroke="rgba(128,128,128,.22)" stroke-width="6" stroke-linecap="round"/>`

const jaugeContexte = (x: number, m: Mesure) => {
  if (m.contextPct === null) return fond(x) + textes(x, '—', GRIS, 'Contexte', 'en attente', GRIS)
  const v = m.contextPct
  return fond(x) + segment(x, 0, v, couleur(v)) +
    textes(x, `${Math.round(v)}%`, couleur(v), 'Contexte', `${m.tokens === null ? '—' : k(m.tokens)} / ${k(m.window)}`, GRIS)
}

// Limite : vert jusqu'au rythme idéal, rouge pour ce qui le dépasse
const jaugeLimite = (x: number, titre: string, f: Fenetre | null, dureeFenetre: number, now: number) => {
  const cible = rythme(f, dureeFenetre, now)
  if (f === null) return fond(x) + textes(x, '—', GRIS, titre, 'pas de donnée', GRIS)
  const v = Math.min(f.pct, 100)
  if (cible === null) return fond(x) + segment(x, 0, v, couleur(v)) + textes(x, `${Math.round(f.pct)}%`, couleur(v), titre, 'rythme inconnu', GRIS)
  const court = aCourtDans(f, dureeFenetre, now)
  const reset = resetDans(f, now)
  const depasse = court !== null
  return fond(x) +
    segment(x, 0, Math.min(v, cible), VERT) +
    (depasse ? segment(x, cible, v, ROUGE) : '') +
    repere(x, cible) +
    textes(x, `${Math.round(f.pct)}%`, depasse ? ROUGE : VERT, titre,
      depasse ? `⚠ à court dans ${dureeTexte(court)}` : `✓ repère ${Math.round(cible)}%${reset === null ? '' : ` · reset ${dureeTexte(reset)}`}`, depasse ? ROUGE : VERT)
}

const svg = (m: Mesure, now: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="590" height="44" viewBox="0 0 590 44" font-family="system-ui,-apple-system,Segoe UI,sans-serif">` +
  jaugeContexte(0, m) +
  jaugeLimite(170, 'Limite 5h', m.h5, H5, now) +
  jaugeLimite(380, 'Limite 7 jours', m.j7, J7, now) +
  `</svg>`

// ---------- terminal ----------
const barre = (pct: number, largeur = 12) => {
  const plein = Math.round((Math.min(pct, 100) / 100) * largeur)
  return '━'.repeat(plein) + '╌'.repeat(largeur - plein)
}

export const register: Register = on => {
  // shortcut: l'état des alertes vit dans le module, donc un rechargement du mod peut rejouer une alerte une fois
  let armes = { ctx: true, h5: true, j7: true }

  const alertes = (toast: (texte: string) => void, m: Mesure, now: number) => {
    if (m.contextPct !== null) {
      const r = franchit(armes.ctx, m.contextPct, 80, 70)
      armes.ctx = r.arme
      if (r.alerte) toast(`Contexte à ${m.contextPct}% : pense à /compact ou à une nouvelle session`)
    }
    for (const [cle, f, duree, nom] of [['h5', m.h5, H5, '5 h'], ['j7', m.j7, J7, '7 jours']] as const) {
      const cible = rythme(f, duree, now)
      if (f === null || cible === null) continue
      // alerte quand on passe 5 pts devant le rythme, réarmée une fois revenu dessous
      const r = franchit(armes[cle], f.pct - cible, 5, 0)
      armes[cle] = r.arme
      const court = aCourtDans(f, duree, now)
      if (r.alerte && court !== null) toast(`Limite ${nom} : à ce rythme tu seras à court dans ${dureeTexte(court)}, avant le reset dans ${dureeTexte(resetDans(f, now) ?? 0)}`)
    }
  }

  on('session.start', async ($, e, next) => {
    const [now, u] = await Promise.all([$.clock.now(), $.session.usage()])
    await update($, maintenant, () => now)
    await update($, mesure, () => versMesure(u))
    $.clock.every(60_000, async () => {
      const t = await $.clock.now()
      await update($, maintenant, () => t)
    })
    return next(e)
  })

  on('session.measure', async ($, e, next) => {
    const m = versMesure(e)
    const now = await $.clock.now()
    await update($, mesure, () => m)
    await update($, maintenant, () => now)
    alertes(t => $.ui.toast(t), m, now)
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const m = await read($, mesure)
    if (e.props.hasSurvey || m === null) return next(e)

    if (e.surface === 'desktop' || e.surface === 'mobile') {
      const now = (await read($, maintenant)) || (await $.clock.now())
      const { Svg } = $.ui.resolve(e)
      const alt = `Contexte ${m.contextPct ?? 0}%` +
        (m.h5 ? `, limite 5h ${m.h5.pct}%` : '') + (m.j7 ? `, limite 7 jours ${m.j7.pct}%` : '')
      return <Svg source={svg(m, now)} alt={alt} width={590} height={44} />
    }

    const { Box, Text } = $.ui.resolve(e)
    const ctx = m.contextPct ?? 0
    const h5 = m.h5 !== null && m.h5.pct >= 50 ? m.h5.pct : null
    return (
      <Box>
        <Text color={couleur(ctx)}>{barre(ctx)}</Text>
        <Text dimColor> {ctx}%</Text>
        {h5 !== null && <Text color={couleur(h5)}>  5h {h5}%</Text>}
      </Box>
    )
  })
}
