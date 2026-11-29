# Area audit report: Mount Fay

**Date:** 12 October 2026
**Scope:** Mount Fay (area id `fay`), including the Brightvein cave inside it.
**Field reports:** none. Everything is checked against hollowknight.wiki: the Mount Fay area page, the pages for the Faydown Cloak, Fayforn, Shakra, Mask Maker, Pinstress, Mister Mushroom, Flea, Mask Shard, Memory Crystal, Silkshot and Pin Badge, and the marked and clean maps of Mount Fay and Brightvein.

## What was wrong, now fixed

Before this audit the app had exactly one thing on Mount Fay: the Faydown Cloak. The wiki's map shows 14 icons, plus one in Brightvein.

**Added (29 pins):**

| Kind | What |
|---|---|
| Benches (4) | Shakra's camp bench (temporary), the cliff bench, the lower bench in the west, the summit bench |
| Collectibles (5) | The frozen flea, the Mask Shard west of the lower bench, the Mask Shard in Brightvein (Act 3), the Memory Crystal, the Silkshot you repair at the summit workbench |
| Act 3 (2) | The Pinstress duel at the peak and its reward, the Pin Badge |
| Shop (1) | Shakra's Mount Fay map, 40 rosaries |
| Characters (4) | Shakra's camp, the Fayforn, the Mask Maker, Mr. Mushroom's sixth spot |
| Deposits (5) | 3 rosary deposits, 2 shell shard deposits |
| In the way (5) | The Clawline entrance from the Slab, the breakable wall to the Memory Crystal, the Silk Soar launch into Brightvein, and two "Faydown Cloak needed" spots (Mask Maker path, Mask Shard) |
| Routes | 16 waypoints and 20 passages, so directions now work on the mountain, plus a waypoint at the Slab's Bellway that links it to the rest of the map |

**Corrected:**

- **Faydown Cloak:** moved onto its icon at the summit. It now also requires the Drifter's Cloak (the wiki says the climb needs it) and the Needolin (you play it at the tuning fork to call the Fayforn). Its text now explains the cold, the heat sources and what helps.
- **Area box:** Shakra's camp sat inside the Sands of Karak's box; Mount Fay's box now covers it.
- **Difficulty:** Mount Fay stays "Very hard", and drops two steps once you have the Faydown Cloak, because the cold no longer hurts you.

## Still a guess or unverified

- **Pinstress, Pin Badge and Mr. Mushroom** are placed at the peak from the wiki's text ("the peak"), not from a map icon. They are marked approximate.
- **The breakable wall to the Memory Crystal** and the **Silk Soar launch into Brightvein** are drawn next to the thing they lead to, not on their exact spot. Marked approximate.
- **The route passages** follow the corridors drawn on the map. Which stretches need which ability beyond the entrance is not written down anywhere, so only three requirements are on the routes: Clawline to get in, and the Faydown Cloak for the Mask Maker path and the western Mask Shard.
- **Heat sources** are not pinned. No source shows where they are.
- **Levers, one-way doors and other breakable walls:** the wiki mentions none besides the Memory Crystal wall. If there are more on the mountain, they are missing.
- **The Slab link:** the new passage from the Choral Chambers bridge to the Slab's Bellway is one straight line. The wiki says that way gives "a direct path to the Bellway station"; the Slab's own rooms are not in the route network yet.
- **Fatal Resolve** is described on the Pinstress card but is not in the Wishes tab.
- **The Magnetite Materium entry** in Brightvein is not pinned. The wiki says it does not count towards 100%.
- **The lore tablet** is left out on purpose (no readable signboards).

## Field reports

None were sent.

## Build

Committed with `[no release]` and pushed to `main`; the Android build passed. Not published: it waits for Brent to test.

## Checklist

completeness ✓ (14 of 14 map icons plus Brightvein have a pin) · positions ✓ (from the marked maps; three marked approximate) · way in ✓ · locks ✓ · doors & levers ✓ (none known) · one-way & routes ✓ (network added; abilities per passage only where a source says so) · connections ✓ (the Slab, the only way in) · NPCs & benches ✓ · duplicates ✓ · texts ✓ · tests ✓ · build ✓ (run 38253562436 passed)
