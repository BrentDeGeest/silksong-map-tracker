# Area audit report: Act 1 areas and the Citadel

**Date:** 11 October 2026
**Scope:** every Act 1 area and every Citadel area, each run through the full Area audit procedure.
**Field reports:** none. No pictures, markers or backup codes were sent, so everything is checked against hollowknight.wiki (area pages, item pages, marked and clean maps, mapshots) and the game's own object list.

**Builds:** every area has its own `[no release]` commit on `main`, and every Android build passed. Nothing has been published. That's yours to do after you've tested.

---

## Act 1 areas

| Area | What was wrong, now fixed |
|---|---|
| Moss Grotto & Bonegrave | Routes and the Act 3 chapel corrected; gauntlet added; Shaman Crest pin added; spots made clearer. |
| Bone Bottom & Mosshome | NPC conditions and wish unlocks corrected; Shakra's stock fixed; the rosary string needs Silkspear. |
| The Marrow | Silk Heart (Bell Beast) added; Sherma's stone gate is a one-way gate with its switch; the way in corrected; the way east now needs the Bell Beast. |
| Deep Docks | Everything east of the Marrow needs the Bell Beast; Skarr camp and Swift Step route rebuilt (with Hunter's March). |
| Far Fields | The way in needs Swift Step; Weavenest Cindril route and the bottom road added; bench fixes. |
| Weavenest Atla | The lift and Eva's rewards. |
| Hunter's March | Swift Step is first reached through the Skarr camp (gauntlet); east side, Chapel of the Beast, Shakra and Gilly. |
| Greymoor & Craw Lake | Craw gauntlet is Act 1/2, not Act 3; balloon area needs the Craw gauntlet; two Frayed Rosary String texts were swapped; Shakra's duel; Moorwing's second spot. |
| Bellhart | The Bellhome bench needs the Bellhome Key; Silver Bell spots; the Bell Hermit's location; Shakra's map costs 40. |
| Shellwood | The Bellshrine bench moved to the real Bellshrine; the paid west bench; Rite of Rebirth section; the gauntlet route from Bellhart. |
| Wormways | The one-way wall lets you up without Cling Grip; trapdoor and key-door rooms; map on its spot (70). |
| Blasted Steps | Cling Grip is needed to get in at all; positions moved onto the wiki icons; NPC conditions; first bench costs 60. |
| Sinner's Road | Lace's entrance encounter moved here; NPC conditions; every extra needs Cling Grip; map 90. |
| Wisp Thicket | A duplicate flea merged into the Underworks flea (your tick carries over); missing shell shard spot; Faydown for the Bone Scroll. |
| The Slab | Every spot has its own pin; the key doors (Indolent, Heretic, Apostate); missing Shard Bundle; map and NPCs; duplicate bench merged. |
| Grand Gate | Map machine at the bottom of the scales hall; Pollen Heart; Sherma and Seth on the walkway; Flea Caravan's third spot. |

## The Citadel

| Area | What was wrong, now fixed |
|---|---|
| Underworks | Ventrica (80), map board and both fleas on their spots; the Drill's location; Loam added; Cauldron gauntlet; deposits moved onto the wiki icons. The imported deposits and levers in every Citadel area sat 50–90 px off; that is now corrected in every area. |
| Choral Chambers | Ventrica, both map machines, Grindle's chest and both fleas on their spots; the second flea needs no Drifter's Cloak; the "Rosary String" is a Rosary Necklace; Grindle, Jubilana, Garmond & Zaza, Green Prince, Lace, Second Sentinel and Sherma pins added. |
| Whiteward | The bench is in the entrance hall above the White Key lift, so it doesn't need the key; lift and sluice gate on their spots; Sherma's Spool Fragment is handed over in Whiteward; the Act 3 Choral Commandment by the Silk Siphon needs Faydown, not Silk Soar. |
| High Halls | The Rosary Bank door (Simple Key) is next to the Forum, and the bank loot now carries the Snitchfly warning; Grindle's two chests; the west-tower spool needs Faydown; Clawmaiden control room; Forum ally pin. |
| Cogwork Core | Map (free) by the retractable bench; the Mask Shard comes after the Cogwork Dancers; gauntlet arenas; Act 3 gauntlet; dormant Second Sentinel; Green Prince. |
| Memorium | Ventrica, map machine and Rhinogrund on their spots; the spool needs Clawline too; Jubilana's Lost Merchant spot (the wish now points there). |
| Songclave | The two benches were swapped: the bell bench is the one under the great bell. Ventrica moved into its alcove (80); the White Key is only on the corpse until Songclave becomes a town; Caretaker, Sherma and Garmond & Zaza added with their conditions; Wishwall on its spot. |
| Whispering Vaults | The roof east of Songclave belongs to the Vaults (Garmond's duel, the roof flea, a new Heavy Rosary Necklace). The roof-shortcut lever was in the app twice: merged, and your tick carries over. The duel needs the shortcut open and is missable. The lower Vaults (Sacred Cylinder, lower bench) need Trobbio and Clawline. Cardinius, map, fleas, quill, deposits and levers on their spots; new shell shard spot; Pious Isamor. |
| Exhaust Organ | Phantom and Cross Stitch are in the Organ's main room, not the rooms above it; Phantom's lift needs Phantom; the flea is on its spot; Shard Bundle 8 and the passage above the Organ are Underworks (wiki). |
| The Cradle | Lace blocks every way out of the lift room. The Terminus can be ridden to any time, but it's a dead end until the rubble is cleared from the Cradle side (new one-way gate). Map machine and Silkeater on their spots; new shell shard spot; GMS text explains the endings; Border Caves bench and Mr. Mushroom's last stop (Act 3) added. |

### Fixes outside the Citadel found during these runs
- **Silk and Soul wish added.** This is the Caretaker's wish that leads into Act 3. The Maiden's Soul and Hermit's Soul were marked "Act 3"; they're handed out during this wish, late in Act 2. The Chapel Maid, Bell Hermit and Snare Setter texts are fixed to match.
- The Heavy Rosary Necklace text in the Choral Chambers now says it is reached through a breakable ceiling grate left of the Citadel Spa.
- Clean-up: 44 outdated bench route hints were removed. The app was already ignoring them.

---

## Still a guess, or not shown by any source

**Positions marked approximate (`ap:1`):**
- Most one-way levers, sliding blocks and breakable walls. They sit on the game's own object spots, but the app's map and the game's coordinates only line up to about 10–15 px.
- The Rosary Bank loot is pinned at the bank door, because the bank's inside isn't drawn on the map.
- The Terminus Ventrica sits next to its bench (the wiki map shows the two icons side by side).
- The breakable ceiling to Pious Isamor (the wiki says "above the lower bench").

**Unverified:**
- **Choral Chambers:** two white cocoon-like icons on the wiki map that nothing identifies (one in the west Choral Chambers, one in the Cogwork Core). The Grand Bellway map machine and Ventrica are 1 px apart. One unmatched one-way lever (csc54).
- **Whiteward:** the "Whiteward lever" and the one-way lever next to it may be the same thing.
- **High Halls:** where the Clawline column starts.
- **Whispering Vaults:** two one-way doors by the entrance (no game object found). The route lines into the lower Vaults still go straight down from the Cogheart room. In the game you get there from below (the Underworks after Trobbio, with Clawline), and the items show that requirement, but the drawn route doesn't follow it.
- **Exhaust Organ:**
  - The passage above the Organ isn't linked to the eastern Underworks or to the lower Vaults in the route network.
  - Bilewater and the Mist have no route network, so the way to the Organ stays an "unsure" link.
- **The Cradle:**
  - The app's map shows the Cradle as it looks in Act 3. The Act 2 map machine (west alcove) therefore sits in an undrawn spot.
  - One one-way lever (csc62) is unconfirmed.
  - Mr. Mushroom's last stop and the Surface Memento are really far above the top of the map; their pins sit at the top edge.
- **Act 1 areas:** the per-area unverified items from the earlier runs still stand:
  - Hunter's March and Sinner's Road one-way levers left as point gates.
  - The Craw lever spot.
  - Shellwood cage lifts.
  - Blasted Steps levers.
  - The Slab front-door rules.
  - Grand Gate walkway gate.

**Gaps (not in the app at all):**
- Wishes: Trail's End, My Missing Brother, Bellhart's Glory, Old Hearts, Fatal Resolve, Passing of the Age, and the supply/delivery wishes.
- The Throwing Ring (Shakra's reward for Trail's End).
- The Seeker's Soul (Bilewater).
- Pilgrim NPCs in Songclave, lore tablets, and Act 3 Void Masses.

---

## Checklist
completeness ✓ · positions ✓ · way in ✓ · locks ✓ · doors & levers ✓ · one-way & routes ✓ (lower Vaults route noted above) · connections ✓ (Bilewater not mapped) · NPCs & benches ✓ · duplicates ✓ (3 merged with progress kept) · texts ✓ · tests ✓ · build ✓
