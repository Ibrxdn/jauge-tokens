<div align="center">

# Jauge Tokens

**Ta consommation Claude, en direct, juste au-dessus de la barre de saisie.**

Un mod pour Claude Code qui affiche des jauges façon dashboard : le remplissage du contexte, et tes limites d'usage 5 h et 7 jours avec un repère qui te dit si tu vas trop vite.

<img src="assets/apercu.svg" alt="Aperçu : jauge Contexte à 41 %, limite 5 h à 63 % qui dépasse le repère, limite 7 jours à 22 % sous le repère" width="760">

</div>

---

## Ce que tu vois

| Jauge | Ce qu'elle montre |
| --- | --- |
| **Contexte** | La part de la fenêtre de contexte déjà remplie dans la session, et le nombre de tokens (`82k / 200k`). Vert sous 50 %, orange jusqu'à 80 %, rouge au-delà. |
| **Limite 5h** | La part de ta limite d'usage sur 5 heures déjà consommée. |
| **Limite 7 jours** | La même chose sur ta limite hebdomadaire. |

### Le repère en pointillés

Sur les jauges de limite, un fin anneau de points terminé par une perle avance avec le temps écoulé dans la fenêtre. Il indique **où tu devrais en être** si tu consommais régulièrement jusqu'au reset.

- L'arc est **vert jusqu'au repère**, et la partie qui le **dépasse est rouge**.
- Sous la jauge :
  - `✓ repère 35% · reset 4 j 13 h` : tu es sous le rythme, ça tiendra jusqu'au reset.
  - `⚠ à court dans 1 h 20` : à ce rythme, ta limite sera vide avant le reset.

Les repères avancent tout seuls chaque minute.

### Les alertes

Une notification discrète s'affiche :

- quand le **contexte atteint 80 %**, pour penser à `/compact` ou à une nouvelle session ;
- quand tu passes **nettement devant le rythme** d'une limite, avec le temps restant avant d'être à court.

Chaque alerte ne revient qu'après être repassé sous le seuil, pour ne pas te harceler.

---

## Installation

> Le dépôt est privé : il faut avoir accès au dépôt sur GitHub, et que ta machine ait déjà un identifiant Git pour github.com (une clé SSH, ou `gh auth login` puis `gh auth setup-git`). L'installation n'en demande jamais.

**Dans une session Claude Code en terminal**, tape :

```
/plugin install jauge-tokens --marketplace Ibrxdn/jauge-tokens
```

Réponds `y` pour ajouter le marketplace, puis choisis la portée (Entrée pour la portée utilisateur). Le mod est actif tout de suite.

**Depuis un shell :**

```
claude plugin install jauge-tokens --marketplace Ibrxdn/jauge-tokens
```

**Dans l'app de bureau Claude** : clique sur **+** à côté de la zone de saisie, puis **Plugins**, **Add marketplace** avec `Ibrxdn/jauge-tokens`, puis **Add plugin**.

Installé en portée utilisateur depuis un terminal, le mod s'affiche aussi dans l'onglet Code de l'app de bureau.

---

## Bon à savoir

- **Limites 5 h et 7 jours :** elles n'apparaissent qu'avec un abonnement Claude, après la première réponse de la session. Avant, la jauge affiche `—`.
- **Estimation « à court dans » :** elle prolonge ton rythme moyen depuis le début de la fenêtre. Juste après un gros pic, elle peut être pessimiste un moment.
- **Dans le terminal :** une barre texte fine remplace les jauges (`━━━━━╌╌╌╌╌╌╌ 41%`), et la limite 5 h n'apparaît qu'au-delà de 50 %.

## Développement

```
hooks/register.tsx   le mod : mesures, dessin des jauges, alertes
hooks/calc.ts        calculs purs : rythme, projection, alertes
tests/calc.test.ts   tests (claude plugin test .)
```

## Licence

MIT
