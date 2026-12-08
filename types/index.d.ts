export type Fenetre = { pct: number; resetsAt: string | null }

export type Mesure = {
  contextPct: number | null
  tokens: number | null
  window: number
  h5: Fenetre | null
  j7: Fenetre | null
}

declare module 'claude-code' {
  interface PluginState {
    'jauge-tokens': { mesure: Mesure | null; maintenant: number }
  }
}
