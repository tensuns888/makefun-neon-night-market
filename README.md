# 霓虹夜市·红牌保底 Neon Night Market — Red Card

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)


A neon night-market card duel under strings of lanterns. You and the stall
keeper each hold **3 cards**. Every round you both throw one card into the
middle — higher rank wins the round and lights a lantern. **First to light
3 lanterns wins the match.**

![Neon Night Market — Red Card](screenshots/2-play.jpg)

## How to play

Open `game/index.html` in any modern browser — fully offline, single file,
no network, no external assets. Or serve it with `node serve.ts`.

| Action | Input |
| --- | --- |
| Play a card | **Click a hand card** 点击手牌， or press `1` / `2` / `3` |
| Start / next | `Enter` or the on-screen button |
| Restart match | `R` |
| Mute | `M` |

## Rules (fixed)

- **Hands are consumed, never refilled inside a set**: 3 cards, 3 rounds.
  Holding your big card for the key round is the real decision. When a set
  runs out, a fresh set of 3 is dealt and the lanterns stay lit.
- **Higher rank wins the round** (A high). The winner's lantern lights up;
  the losing card greys out and cracks, the winning card glows.
- **Red wins ties 同点红牌胜**: on equal rank, a red card （♥ ♦) beats a black
  card （♠ ♣). Red cards are never colour alone — they carry a **gold border
  and a ★** mark. Equal rank and equal colour is a draw, no lantern.
- **The opponent counts cards 记牌**: it remembers every card you have shown.
  Show a big card early and it keeps its own big card for the key round;
  fall behind it and it presses its biggest card early to chase; at match
  point — yours or its — it throws its biggest card. Its hand stays face
  down, but its remaining count and played cards are always visible, and a
  memory board （记牌板） tracks what you have revealed.
- **First to 3 lanterns wins**, shown on the victory screen with the final
  lantern score, rounds played and sets dealt.

Synthesized WebAudio blips (win chime, loss thud, draw tone) — no audio files.

## Screenshots

Staged scenes rendered by the real game code via URL parameters:

- `?shot=title` — title, lantern scoreboard, one-line rules, red-wins-tie demo
- `?shot=play` — the table mid-set: opponent backs + remaining count, both
  played cards, your hand, memory board, one lantern lit
- `?shot=duel` — the tie-break moment: Q♥ vs Q♠, “同点 · 红牌胜”, winner
  glowing, loser greyed and cracked
- `?shot=victory` — all 3 lanterns lit, victory screen with match stats

## Tech

One self-contained `game/index.html` (vanilla HTML/CSS/JS, one 1280×800
canvas, zero dependencies, zero external resources). The night market —
lantern strings, moon, stall silhouettes, felt table — is drawn
procedurally. The pure rules/AI logic sits in a marked block inside the
file; `?autotest=1` runs it in the browser and `node check.mjs` runs the
same autotest plus offline-reference and screenshot-spec checks in Node.
`window.__game` exposes state and actions for automated playthroughs.

## License

MIT — see [LICENSE](LICENSE).
[![rank](https://make.fun/badge/best-card-game-20261218-0000/tensuns888/makefun-neon-night-market/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/tensuns888/makefun-neon-night-market/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
