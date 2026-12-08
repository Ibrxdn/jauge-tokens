<div align="center">

<img src="assets/banner.svg" alt="Jauge Tokens : trois jauges en arc (contexte, limite 5 h, limite 7 jours) affichées au-dessus de la barre de saisie de Claude" width="100%">

<br>

[![Claude Code](https://img.shields.io/badge/Claude%20Code-mod-d97757?style=flat-square)](https://code.claude.com)
[![Version](https://img.shields.io/badge/version-0.1.0-22c55e?style=flat-square)](.claude-plugin/plugin.json)
[![Licence MIT](https://img.shields.io/badge/licence-MIT-8a8a8a?style=flat-square)](LICENSE)

**Sache en un coup d'œil si ta session est large ou si tu consommes trop vite.**

[Installation](#installation) · [Lire les jauges](#lire-les-jauges) · [Alertes](#alertes) · [FAQ](#faq)

</div>

---

## Pourquoi

Claude Code ne montre pas en continu où tu en es. On découvre trop tard que le contexte est plein ou que la limite d'usage est atteinte en plein milieu d'une tâche.

**Jauge Tokens** affiche trois jauges discrètes juste au-dessus de la barre de saisie. Elles se mettent à jour après chaque réponse, et leur repère de rythme avance chaque minute.

## Fonctionnalités

| | |
| :-- | :-- |
| **Contexte** | La part de la fenêtre de contexte déjà remplie, avec les tokens (`82k / 200k`). |
| **Limite 5 h et 7 jours** | Tes limites d'usage d'abonnement, avec un repère de rythme en pointillés. |
| **Projection** | « à court dans 1 h 20 » : quand ta limite serait épuisée au rythme actuel. |
| **Alertes** | Une notification au bon moment, jamais en boucle. |
| **Partout** | Jauges dans l'app de bureau et sur mobile, barre texte dans le terminal. |
| **Léger** | Lit seulement les compteurs de la session. Rien n'est envoyé nulle part. |

## Lire les jauges

<img src="assets/etats.svg" alt="Trois exemples : limite 5 h large (sous le repère), limite 5 h consommée trop vite (part en rouge au-delà du repère), contexte chargé en orange" width="100%">

**Le repère en pointillés** suit le temps écoulé dans la fenêtre de limite. Il montre où tu devrais en être si tu consommais régulièrement jusqu'au reset.

- L'arc reste **vert jusqu'au repère**.
- Ce qui **dépasse le repère est rouge** : tu consommes plus vite que la fenêtre ne le permet.

**Sous chaque jauge de limite :**

| Texte | Signification |
| :-- | :-- |
| `✓ repère 35% · reset 4 j 13 h` | Tu es sous le rythme, la limite tiendra jusqu'au reset. |
| `⚠ à court dans 1 h 20` | À ce rythme, la limite sera vide avant le reset. |

**La jauge Contexte** passe au vert, à l'orange (dès 50 %) puis au rouge (dès 80 %).

## Alertes

| Quand | Message |
| :-- | :-- |
| Le contexte atteint **80 %** | Propose `/compact` ou une nouvelle session. |
| Tu passes **nettement devant le rythme** d'une limite | Dit dans combien de temps tu serais à court, et quand arrive le reset. |

Une alerte ne se répète pas : elle revient seulement après être repassé sous le seuil.

## Installation

Dans une session Claude Code, dans un terminal :

```
/plugin install jauge-tokens --marketplace Ibrxdn/jauge-tokens
```

Réponds `y` pour ajouter le marketplace, puis `Entrée` pour l'installer sur ton compte. Les jauges apparaissent tout de suite.

<details>
<summary><b>Depuis un shell</b></summary>

```
claude plugin install jauge-tokens --marketplace Ibrxdn/jauge-tokens
```

</details>

<details>
<summary><b>Dans l'app de bureau Claude</b></summary>

1. Clique sur **+** à côté de la zone de saisie, puis sur **Plugins**.
2. **Add marketplace** : `Ibrxdn/jauge-tokens`.
3. **Add plugin** : `jauge-tokens`.

Un mod installé depuis un terminal pour ton compte s'affiche aussi dans l'onglet Code de l'app de bureau.

</details>

<details>
<summary><b>Désinstaller</b></summary>

```
/plugin uninstall jauge-tokens
```

</details>

## FAQ

<details>
<summary><b>Les jauges de limite affichent « — »</b></summary>

Les limites 5 h et 7 jours n'existent qu'avec un abonnement Claude (Pro, Max…), et n'arrivent qu'après la première réponse de la session. Avec une clé API, seule la jauge Contexte est remplie.

</details>

<details>
<summary><b>Comment est calculé « à court dans » ?</b></summary>

Le mod prend ce que tu as consommé depuis le début de la fenêtre, en déduit ton rythme moyen, et le prolonge jusqu'au reset. Juste après un gros pic d'usage, l'estimation peut être pessimiste un moment.

</details>

<details>
<summary><b>Et dans le terminal ?</b></summary>

Le terminal ne dessine pas de graphiques : une barre texte fine prend la place des jauges (`━━━━━╌╌╌╌╌╌╌ 41%`). La limite 5 h n'y apparaît qu'au-delà de 50 %.

</details>

<details>
<summary><b>Est-ce que le mod envoie mes données ?</b></summary>

Non. Il lit seulement les compteurs d'usage que Claude Code connaît déjà, et n'appelle aucun service. Le code est court et lisible dans [`hooks/`](hooks).

</details>

## Développement

```
hooks/register.tsx    mesures, dessin des jauges, alertes
hooks/calc.ts         calculs purs : rythme, projection, alertes
tests/calc.test.ts    tests
types/index.d.ts      état partagé du mod
```

Pour lancer les tests :

```
claude plugin test .
```

## Licence

[MIT](LICENSE) © Ibrxdn
