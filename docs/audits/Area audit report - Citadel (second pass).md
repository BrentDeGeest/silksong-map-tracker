# Area audit report: the Citadel (second pass)

Date: 22 October 2026. Asked for: "Check the whole area of the citadel again… many sub-areas, make sure they look right and all content is available", and "check the art as well, it looks stretched or odd in some places".

Areas: Grand Gate, Choral Chambers, High Halls, Cogwork Core, The Cradle, Memorium, Songclave, Whispering Vaults, Whiteward, Underworks. The first full pass is in `Area audit report - Act 1 and Citadel.md` (11 October).

## Sources
- The wiki's marked and clean maps of all ten areas, lined up with the app map by `tools/check_area.py` (scale 0.870–0.877; the Cradle only loosely, see below).
- The wiki area pages cached in `ref/wiki-text/`.

## What was wrong and is now fixed
**The sub-area borders.**
- The dark cover over areas you haven't unlocked was made of rectangles, blurred. Around the Citadel, where ten areas sit close together, it cut rooms in half and left bits of open areas dim.
- It now follows the real rooms: new file `data/area-shapes.js`, made by `tools/build_area_shapes.py`. That file says which area every bit of the map's rooms belongs to.
- For Choral Chambers, High Halls, Cogwork Core, Memorium, Underworks and Grand Gate, the borders are taken from the wiki's own area maps (each one lights up its own area). The wiki maps of Whiteward, Songclave and the Vaults are lit too faintly to use, so those keep their rectangles.
- Each locked area's name and Unlock button now sit on that area's own rooms.
- Markers and "Tell me where I am" name the area from the same shapes.

**Area rectangles corrected:**
- **Choral Chambers:** its box east of the Spa reached down into the top floor of Whiteward. It now stops at the top of Whiteward, so the Whiteward Silkeater, the Surgeon's Key and the Act 3 Choral Commandment count as Whiteward on the map too.
- **Cogwork Core and Memorium:** the Cogwork Core box reached into the Memorium's west rooms. The Memorium now starts at its real west edge, so the west Spool Fragment's room belongs to the Memorium.

**The art.**
- **Leftover game buttons removed:** the map picture is a stitch of the game's map screen, and still had the game's L1/R1 tab buttons and the word "Map" in its top corners. Those are painted out. The frame, the logo and the stitcher's credit stay.
- **Silk threads redrawn:** in the Silksong style, the falling silk threads looked like stretched streaks or scratches over the map and the main menu. Each one now lowers from the top with a glowing bead on its end, sways a little and is pulled back up.
- **Broken heading fixed:** the Checklist heading "Also on the map (not counted in progress)" was squeezed between its ornaments. The note now sits on its own line under the heading.

## Checked and correct
- **Icons:** every wiki icon in the ten areas has a pin, apart from:
  - the area names drawn on the map;
  - two white cocoon-like icons, one in the west Choral Chambers and one by the Cogwork Core. No source says what they are (already noted in the first pass). They are not Silkeaters (those have an eye) and not Choral Commandments.
- **Directions:** with every ability, directions from the Grand Gate find a way to all 183 Citadel pickups.
- **Links:** every `lk`, `opens` and `hides` points to an existing entry, and there are no duplicate ids.
- **Area tags:**
  - Every pin's area matches the new shapes, except the High Halls rosary chest. The wiki's Choral Chambers map lights its room, but the High Halls page describes it as the High Halls' lowest floor, so its tag stays.
  - Jubilana's Lost Merchant spot sits on the Memorium–Vaults border; its tag stays too.

## Still a guess
- **The Cradle:** the wiki's map shows the Act 2 Cradle, while the app's map shows the Act 3 one. That is why it only lines up loosely, and its border comes from the rectangle.
- **Parts of the map cut off at a stitch edge:** a few rooms at the far left of the Sands of Karak and the Blasted Steps fade out where the map picture ends. That is the source picture itself; nothing is drawn there to restore.

## Checklist
completeness ✓ · positions ✓ · way in ✓ · locks ✓ · doors & levers ✓ · one-way & routes ✓ · connections ✓ · NPCs & benches ✓ · duplicates ✓ · texts ✓ · tests ✓ · build ✓ (see the release note below)
