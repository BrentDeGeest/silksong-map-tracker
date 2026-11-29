# Area audit report: Sands of Karak

Date: 20 October 2026. Asked for: "check levers and icons and places in Sands of Karak".

## Sources
- The wiki's marked map of the Sands of Karak (`Sands_of_Karak_Map_Marked.png`), lined up with the app map by `tools/check_area.py` (scale 0.8705, 187 matched points).
- The wiki's area page (How to Access, Area Features, Voltnest, Coral Tower), and the pages of Raging Conchfly, Watcher at the Edge, Voltvyrm, Crust King Khann and Conchcutter (cached in `ref/wiki-text/`).

## What was wrong and is now fixed
**Shortcuts and the lift (the "levers" of this area).** The wiki names two shortcuts, both opened from inside the Sands of Karak:
1. **Coral stalactite in the central shaft** (`stalBS`). The pin existed but was not on its passage, so directions treated the drop between the Blasted Steps Bellway and Karak as open from the start. It now sits on that passage and opens only from the Karak side; once ticked it works both ways. Its text now says this plainly.
2. **The lift down to the Grand Gate** (new pin `kklift`). It was missing completely. It sits in the shaft that goes down from the long east corridor, with a "Controls" line saying what it is for. Two route points and the passage down were added (`kk_lt`, `kk_lb`).
3. **Coral crust wall by the Grand Gate** (`crustBS`). It is now on the passage at the bottom of the lift and opens only from the Karak side. Its text explains the way there.

Directions tested: from the Bellway or the Grand Gate the route goes the long way in (through the Pinstress's rings) and asks "Already opened the stalactite / coral crust?"; once ticked, it goes through the shortcut. From inside Karak it uses them directly.

## Checked and correct
- **Icons and places:** all 13 icons on the wiki's marked map have an app pin on the right spot (within 16 px): Voltvyrm with Volt Filament and Nuu, the Coral Tower bench with Khann and the Encrusted Heart, Raging Conchfly, the Crustnut, the Simple Key at the eastern bench, the flea, Shakra and her map, the Watcher at the Edge, the Memory Locket and all five shell shard deposits. The two "icons without a pin" the tool reported are letters of the "Coral Tower" label.
- **Way in:** every item needs Clawline and the Great Conchflies (the only first entrance); Coral Tower items also need the Raging Conchfly; Voltnest needs Faydown Cloak or Silk Soar; the Watcher zone needs Silk Soar.
- **Locks in front of items:** the flea's coral crust (`kkflea`) and the Crustnut's breakable walls (`w_crustnut`) are linked to their items.
- **No duplicates** of benches, Shakra or bosses.

## Still a guess
- The lift's exact spot (`kklift`, marked approximate): the wiki only says "the lift beside the Sands' eastern bench"; it was placed in the shaft the map shows going down from the east corridor. The route points of that shaft are read off the app map.
- The stalactite and crust wall positions were already approximate and stay so.
- The Coral Tower memory (Act 3) has its own stalactite shortcut between floors. It is inside the memory, not on the map, so it has no pin.

## Checklist
completeness ✓ · positions ✓ · way in ✓ · locks ✓ · doors & levers ✓ · one-way & routes ✓ · connections ✓ · NPCs & benches ✓ · duplicates ✓ · texts ✓ · tests ✓ · build ✓ (see the release note below)
