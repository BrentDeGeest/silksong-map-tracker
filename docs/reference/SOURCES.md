# Reference sources and checking tools

Everything needed to check or fix pin positions without searching for it again.

## Where the truth comes from

1. **Brent's in-game information** (markers, backup codes, screenshots) beats everything else.
2. **The wiki's area maps** (hollowknight.wiki). Each area has:
   - `<Area>_Map_Marked.png`: the in-game map with an icon on every collectible, boss, bench and character;
   - `<Area>_Map_Clean.png`: the same picture without icons (so marked minus clean = the icons);
   - sometimes `<Area>_Map.png` (small) and composite maps of real room renders, e.g. `Wormways_Tunnels_Composite_Map.png`.
3. Wiki pages for the text (what a thing is, what it needs, which side a door opens from).

## How to get them

- The wiki **pages** refuse `curl` (403). Read them through Claude in Chrome, or ask Brent.
- The wiki **images** download fine from the image host:
  `https://cdn.wikimg.net/en/hkwiki/images/<m[0]>/<m[0:2]>/<File_name>` where `m` = md5 of the file name (spaces → underscores).
- `bash tools/fetch-wiki-maps.sh` downloads the marked, clean and small map of every area into `ref/wiki-maps/` (about 14 MB, 100 files). Extra file names can be passed as arguments. `ref/` is a local cache and is not committed; run the script again on a fresh clone.

Wiki map names (38): Moss_Grotto, Bonegrave, Bone_Bottom, Mosshome, The_Marrow, Deep_Docks, Far_Fields, Hunter's_March, Greymoor, Craw_Lake, Halfway_Home, Shellwood, Bellhart, Wormways, Sinner's_Road, Weavenest_Atla, Weavenest_Cindril, Chapel_of_the_Beast, Wisp_Thicket, Blasted_Steps, The_Slab, Grand_Gate, Choral_Chambers, High_Halls, Cogwork_Core, The_Cradle, Memorium, Songclave, Whispering_Vaults, Whiteward, Underworks, Exhaust_Organ, Mount_Fay, Sands_of_Karak, Putrified_Ducts, Bilewater, Verdania, The_Abyss (clean only; no marked map).

## The app map and the wiki maps are the same drawing

`www/img/map.jpg` is the in-game map at about 0.872× the wiki's pixel size, not rotated. For every wiki map:
`app = s × wiki + (tx, ty)`. `tools/check_area.py` finds `s`, `tx`, `ty` automatically (image feature matching) and stores them in `ref/transforms.json`.

## Tools (in `tools/`)

Run from the repo root in Git Bash. Node needs `NODE_PATH="$(npm root -g)"` for Playwright; Python is `%USERPROFILE%\AppData\Local\Programs\Python\Python313\python.exe` with `opencv-python-headless` and `numpy` installed.

| Tool | What it does |
|---|---|
| `fetch-wiki-maps.sh` | Downloads the wiki maps into `ref/wiki-maps/`. |
| `export-pins.cjs` | Writes every pin's current position to `ref/pins.json`. Run it again after changing data. |
| `check_area.py <Wiki_Name>…` | Lines the wiki map up with the app map; writes `ref/check/<Wiki_Name>.png` (the marked map with the app's pins drawn on it) and `.json` (icons without a pin, pins without an icon). |
| `offsets.py` | For every wiki icon: the closest app pin and the distance. Writes `ref/offsets.json`, prints a summary. |
| `snap_pins.py [min] [max]` | Proposes moving pins onto their wiki icon where the match is unambiguous → `ref/snap.json`. |
| `apply-snap.cjs [--dry]` | Applies `ref/snap.json` to the data files; each move must match exactly once. |
| `overlay.cjs <areaId> <out.png> [zoom]` | Draws an area of the **app** map with every pin labelled by id. |

Typical run: `export-pins` → `check_area` for the maps → `offsets` → look at `ref/check/*.png` for anything flagged.

## What the numbers looked like (12 October 2026)

517 wiki icons across all maps. Before the first correction pass: 181 had a pin within 6 px, 133 at 6–12, 70 at 12–20, 26 at 20–30, 33 at 30–60, 74 further. That pass moved 195 pins (median 9 px, at most 28). After it: 350 within 6 px.

Still open:
- about 35 icons with the closest pin 12–30 px away, and 33 at 30–60 px: ambiguous matches (two icons or two pins close together), to be checked by eye on `ref/check/*.png`;
- the 74 far ones are almost all in areas the app hasn't filled in yet: Bilewater, Mount Fay, Putrified Ducts, Verdania, Sands of Karak, and parts of Exhaust Organ and Songclave;
- gates (locks, levers, walls) are not on the wiki's marked maps, so they can only be checked against composite maps, screenshots or Brent's reports.

## Consistency checks (no sources needed)

| Tool | What it does |
|---|---|
| `load-data.cjs` | Loads the data files in Node: `const { IT, G, GATES, NV, NE, WISH, AREAS } = require('./tools/load-data.cjs')`. |
| `check-links.cjs [kinds\|refs\|levers\|walls\|acts]` | Broken references; levers and switches with no door, passage or hidden item; items whose text describes a breakable wall with no wall pin linked; simple act wording check. |
| `check-acts.cjs` | Act requirement vs. wording, following requirements through other items (needing Silk Soar implies Act 3). |

Run both after any data change. Known state on 12 October 2026: 0 broken references; of 120 lever pins, 5 open a separate door pin, 10 open a passage or reveal an item, 83 are one-way gates where lever and gate are the same pin, and 28 switch something that has no pin of its own (fans, platforms, floors, a door elsewhere).

## Wiki text (for descriptions, tips and skips)

| Tool | What it does |
|---|---|
| `fetch-wiki-pages.cjs <Page>… \| --from-data` | Saves wiki pages as plain text in `ref/wiki-text/` by opening them in a real Chrome window through Playwright (curl gets 403). `--from-data` fetches every page the app's data links to (272 pages on 12 October 2026, all cached). |
| `wiki-section.cjs "<Section>" [--tail] [--last=N] [--max=N] <Page>…` | Prints one section of cached pages. Boss pages keep their attacks and advice under "Behaviour and Tactics"; the advice, when there is any, is usually at the end (`--last=700`). |
| `check-text.cjs [--list]` | Lists thin descriptions: bosses without tips, arenas with a short text, items and gates whose text barely says where they are. |
| `add-tips.cjs <tips.json> [--replace]` | Writes `tip:"…"` for items from a `{itemId: "tip"}` file. |

Rules for texts: write them in our own plain words (never copy wiki sentences), only state what a source says, and keep "Where & how" free to be detailed. Tips are for bosses, arenas, jumping puzzles, tricky rooms and things to watch out for. Tricks that skip or shorten something are welcome as long as they aren't glitches.

State on 12 October 2026: 30 of 36 bosses have tips (missing: Craggler, Moss Mother (Act 3), both Covetous Pilgrims, Moss Mothers, Gurr, Karmelita, Second Sentinel, Lace (The Cradle), Grand Mother Silk, Broodmother, Garmond & Zaza, Trobbio, Tormented Trobbio, The Unravelled, Phantom: run `check-text.cjs --list` for the current list). About 330 thin texts remain, most in Greymoor, Far Fields, the Marrow, Bellhart and the Underworks. No gate has tips yet (gates only have one text, `h`).

## Area-by-area content pass (Act 1 first, in story order)

Order: Moss Grotto & Bonegrave → Bone Bottom & Mosshome → The Marrow → Deep Docks → Far Fields → Hunter's March → Greymoor & Craw Lake → Bellhart → Shellwood → Wormways → Weavenest Atla → Sinner's Road → Wisp Thicket → Blasted Steps → Grand Gate.

Per area: `node tools/area-dump.cjs <areaId>` (what the app says) → read the cached wiki pages for the area, its sub-areas, bosses and notable items (`wiki-section.cjs`, or plain `sed`/`grep` on `ref/wiki-text/`) → fix wrong or thin "where & how" texts, add tips (`add-tips.cjs`), add difficulty modifiers (`DIFF.mod` in `www/data/difficulty.js`) → run `check-links.cjs`, `check-acts.cjs`, `check-text.cjs` → show Brent the changes.

Done: Moss Grotto & Bonegrave (12 October 2026). Note: on the wiki, Bonegrave, Mosshome, the Ruined Chapel and the Chapel of the Wanderer are sub-areas on the **Bone Bottom** page.

### Content pass progress (12 October 2026)

Done to the beginner standard: Moss Grotto & Bonegrave, Bone Bottom & Mosshome, The Marrow, Deep Docks, Far Fields, Hunter's March, Greymoor & Craw Lake, Bellhart. Each area's hand-written texts are in `docs/content/<areaId>.json`, its generated deposit texts in `docs/content/deposits-<areaId>.json`.

Also done (same day): Shellwood, Wormways, Weavenest Atla, Sinner's Road, Wisp Thicket, Blasted Steps, Grand Gate (nothing thin there). All Act 1 areas have had the pass. Still open: entries that already had a longer text were not rewritten; no unofficial skips researched except Sharpdart without Clawline; difficulty modifiers for Act 1; Act 2 and 3 areas.

Helpers added for the pass:

| Tool | What it does |
|---|---|
| `area-thin.cjs <areaId> [maxLen]` | Lists the area's entries that still have a short text, with their position inside the area. |
| `set-text.cjs <file.json>` | Applies a content file (items `s`/`h`/`tip`/`n`, gates `n`/`h`/`side`, groups `n`/`d`). |
| `gen-deposit-text.cjs <areaId>…` | Writes a location line for deposits that only have the generic text, from where the pin sits (part of the area + nearest recognisable thing). Re-run after moving pins. |
| `std-lines.cjs` | Replaces the terse stock short lines ("Bench.", "Lost flea." …) with one beginner-friendly line per kind, game-wide. |
| `std-oneway.cjs` | Rewrites the stock one-way gate sentences, saying which side they open from. |
| `std-ability.cjs` | Puts "what this ability does and where you get it" in front of "<Ability> needed here" gates. |
| `wiki-intro.cjs <Page>…` | First "X is a …" sentence and "How to Acquire" of cached wiki pages. |

Open questions noted in the texts ("still needs to be checked in the game"): what the levers `a1g633` (west Deep Docks), `a1g752` (Far Fields wind tunnel) and `a1g774` (Craw Lake stand lever) switch.

## Filling in a whole area fast (added 12 October 2026)

1. `python tools/check_area.py <Wiki_Name>` then `python tools/number_map.py <Wiki_Name>`: a numbered copy of the wiki's marked map (`ref/check/<Wiki_Name>_num.png`) and each icon's app position. Look at the picture once to identify the icons.
2. `node tools/area-facts.cjs <Wiki_Area_Page>`: the area page plus every line on other cached pages that mentions the area (pipe it to a file and grep; it is long). `--names` lists pages to fetch first with `fetch-wiki-pages.cjs`. Wiki page names that are disambiguations need the `_(Silksong)` suffix (The_Abyss, Mask_Maker).
3. Write one spec `docs/content/add-<areaId>.json` (items, groups, gates, waypoints, passages, difficulty) and apply it with `node tools/add-content.cjs <spec>` (`--dry` first). It refuses ids that exist and fills in the standard short lines.
4. `NODE_PATH="$(npm root -g)" node tools/verify-area.cjs <areaId>`: page errors, duplicate ids, pins outside the area's box (fix with `areaRects` in a spec), status, and directions to every pin.
5. `python tools/missing_montage.py`: one picture of every wiki icon in the whole game that still has no pin within 30 px.

Icon key learnt so far: red ring = boss or character · red ring with a bench = bench · brown ring bench = Shakra's temporary bench · white leaf-shape on black = Shakra · grey swoosh = Bellway · white blob with antennae = flea · silver shards = shell shard deposit · pink beads = rosary deposit · red bead string = rosary string · grey swirl = Memory Locket · white cocoon = Silkeater · dark crystal cluster = Craftmetal · grey helmet in a red ring = enemy arena (appears in the Marrow, Far Fields, Sands of Karak) · text labels on the map are picked up as "icons" and can be ignored.

State after this pass: every area has content. Sands of Karak, Bilewater, Putrified Ducts, Verdania and the Abyss were empty and are filled in from the wiki (specs in `docs/content/add-*.json`). 405 of 517 wiki icons have a pin within 6 px, 9 have none within 60 px.

Open questions (no source found, or the sources disagree with the app):
- Choral Chambers: the wiki map shows Silkeaters at about [2570,935] and [1862,1045]; the app's two (`ccSilk1`, `ccSilk2`) sit about 300 px from those. Not moved.
- Choral Chambers: two Garmond & Zaza icons at about [1991,905] and [2066,1233] with no pin nearby.
- Shellwood: two dark hooded red-ring icons at about [1637,1834] and [1663,2100], and a grey coil icon at [1789,2202], not identified.
- Cogwork Core [2509,1096], the Slab [1286,1218], Deep Docks [2734,2789] (orange blob), Hunter's March map [2132,2450]: red-ring or item icons not identified.
- Grand Gate: a silver item icon at [1570,1398], 68 px from `ggSpool`. Not moved.
- The Abyss: the Arcane Egg and the Abyss map are not pinned (no location found); everything there is approximate because the wiki has no marked map for it.
- Sands of Karak: the Watcher at the Edge is placed on an "arena" icon in the east; approximate.
- Bilewater: which flea is "above the secret bench room" is unclear; the Trail's End spot is taken from a Shakra-style icon at the far north-east tip.
- Mount Fay / Karak / Bilewater / Ducts / Verdania routes follow the map outline; abilities per passage are only set where a source says so.

## Pictures of pins (added 12 October 2026)

- `www/js/pics.js` shows a picture for a pin: floating above the pin ("On the map", the default), inside the card ("In the description"), or off. Setting key `pic` in `SETDEF` (`tap` / `card` / `off`).
- `www/data/pics.js` (`PICS`) is generated: `PICS.w` maps a wiki page to a file in `www/img/pins/`; `PICS.it` / `g` / `gate` can give one specific pin its own picture (kept in `ref/pics-pins.json`). A gate without its own picture uses the picture of the thing it hides.
- Build: `NODE_PATH="$(npm root -g)" node tools/fetch-wiki-images.cjs --from-data` (collects picture addresses into `ref/wiki-images.json`; run again after adding pins with new wiki pages), then `python tools/build_pics.py` (downloads, shrinks to WebP, rewrites `www/data/pics.js`).
- Which picture: pages that only one pin links to get an in-game screenshot of the place when the wiki has one with a caption about the location; everything else gets the page's main picture (the item, boss or character itself). Area pages (benches, Bellways) get the area's first screenshot.
- State: 274 pictures, 1.7 MB. 736 of 756 items and 128 of 129 characters have one; only 98 of 443 gates (levers, walls, one-way doors have no wiki page). Things with many pins (fleas, Mask Shards, deposits) all share one picture of the thing, not of each place.
- Not done: a location screenshot per pin for the many-pin kinds. The wiki mostly has "mapshots" (map crops) for those, not screenshots; 64 table rows pair a screenshot with a mapshot (mainly arenas on area pages) and could be matched to pins by lining the mapshot up with the app map.
- The pictures are Team Cherry's game art taken from the wiki. Fine among friends; a risk for a Play Store release.

### Per-pin pictures (13 October 2026)

`python tools/match_pics.py` gives single pins their own picture and writes `ref/pics-pins.json`; run it before `build_pics.py` (and after `export-pins.cjs`). It ties a wiki screenshot to a pin in three ways: (1) the screenshot is paired with a "mapshot" (a wide crop of the in-game map), the mapshot is lined up with the app map, and the one fitting pin inside that crop gets the screenshot; (2) a gallery caption names an area and exactly one pin of that page is in it; (3) a pin with no picture at all gets the map crop itself. Lesson learnt: a mapshot's centre is NOT the thing's spot (they are wide crops), so match by "inside the crop", never by distance to the centre.

State: 331 pins have their own location picture (260 items, 64 characters, 7 arenas); 285 of 287 wiki pages have a picture. Pictures total about 3.5 MB. `ref/pics-report.json` lists how each was matched and what stayed unmatched. Still without any picture: about 340 gates (levers, walls, one-way doors: the wiki has nothing per gate).

## Levers, crowded pins and old features (13 October 2026)

- **Levers.** Every lever, switch, chain and rope now has a `ctl` text ("Controls: …" on its card), a door it `opens`, an item it `hides` or a passage. `node tools/link-levers.cjs --apply` sets `ctl` (edit the `CTL` table in it for new levers); `node tools/check-links.cjs levers` must report 0 without a connection. Three levers are marked "Not confirmed yet" because no source says what they do: `a1g633` (west Deep Docks), `a1g752` (Far Fields wind tunnel), `a1g774` (Craw Lake stand lever).
- **One-way gates are NOT put on route passages.** `tools/attach-oneway.cjs` can do it, but it was not applied: the route network is coarse, a one-way gate is usually a side shortcut beside the main way, and putting it on the main passage would make directions think the main way is shut. Doing this properly needs extra waypoints for each shortcut.
- **Crowded pins.** `python tools/classify_icons.py` recognises the kind of each wiki icon from icons that already have a pin on them, and moves the right pin onto unmatched icons. It moved 10; 3 more were moved by hand (`fleaG2`, `frsSl2`, `tpin`). The leftover "unmatched" icons were all looked at: they are arena markers (gates), Wood Wasp hives (gates), map labels, clusters, the Green Prince's spots inside Lost Verdania, or the four below.
- **Still unidentified on the wiki maps:** two white cocoon icons in the Choral Chambers at about [1862,1045] and [2570,935] (the wiki lists only two Silkeaters there and the app has both, so these are something else); a grey coil icon in Shellwood at [1789,2202]; a round one-eyed red-ring icon in the Cogwork Core at [2509,1096].
- **Duplicate removed:** `a1g763` (Craw court switch) was the same lever as `crawl` (balloon lever); it is merged into `crawl` through `MERGED` in app.js, which now sits on the real spot.
- **Old features checked:** story guide (14 Act 1 steps), wishes, requirements: no broken references. Every card opens (1330). Tabs, search, backup codes, settings, fog, report form work. Leftovers of the removed orange "pogo" status were cleaned out of the settings preview. `TRACKED` in areas.js is not used by the app.
- **Witch Crest** now requires the Rite of Rebirth (the Twisted Bud is only reachable through the Whispering Vaults with the Clawline, so it is Act 2).

### Picture behaviour (13 October 2026, Brent's request)

Every card ends with the pin's picture (added to the end of the card by `picTap` in `www/js/pics.js`, not by the card templates). In the "On the map too" setting the picture also floats above the pin, and disappears as soon as the description is opened (card pulled up or a section unfolded). Tapping either picture shows it on the whole screen (`picZoom`); tap anywhere, the ✕, Escape or the Android back button closes it. Screenshots are stored 640 px wide and item pictures 360 px so they hold up when enlarged; all pictures together are about 7 MB.

## Boss tiers (13 Oct 2026)

`BOSS_T` in `www/js/app.js` sorts bosses into must beat (gold ring + crown), main (solid ring) and optional (dashed ring). The lists were written from general knowledge of the game, not checked against the wiki boss by boss. To confirm: is Trobbio needed for the Vaultkeeper's Melody, and is the Last Judge best called "main" (the Phantom route goes around it) or "must"?

Bosses never fold into a numbered bubble (`drawOv`), same as benches.

## Boss portraits (13 Oct 2026)

Boss pins show the boss's face: `www/img/boss/<Wiki_Page>.webp`, made by `python tools/build_boss_faces.py [preview.png]` from the wiki's boss artwork (the first infobox picture of each boss page, `B_<Name>.png`; addresses are in `ref/wiki-images.json` under `info`, download them to `ref/boss-art/<Wiki_Page>.png`). Where the face sits in each picture is the `FACE` table in that tool, picked by eye. A new boss needs its artwork downloaded, a line in `FACE`, and a re-run.

Boss pins are drawn bigger (must beat > main > optional, `BOSS_R` in `app.js`), never join a row or bubble, and sit on top of the other pins at their spot. Must-beat and main bosses stay on the map when "hide collected" is on.

## "Get stronger" guide (13 Oct 2026)

`www/js/tips.js`, shown in the Guide tab. The lists (easiest Mask Shards, Spool Fragments, strings, deposits, most-needed abilities) are worked out from the data and the player's progress. The fixed texts come from:
- the wiki pages Rosaries, Rosary String, Shell Shards, Shard Bundle, Mask Shard, Spool Fragment, Silk Heart and each tool's "Effect" line (all cached in `ref/wiki-text/`);
- rosary farming spots: https://www.nintendolife.com/guides/hollow-knight-silksong-best-rosary-farming-spots and https://www.shacknews.com/article/145813/farm-rosaries-silksong (amounts are those guides' estimates, not checked in the game).

Not found in a reliable source, so left out: a dedicated shell shard farming spot. The four builds are simple groupings by what each tool does, not tested "best" builds.

## Shops and missable things (14 Oct 2026)

- Shop stock, prices and where a seller is when: the "Goods" and "In-game Events" sections of each merchant's wiki page (cached in `ref/wiki-text/`), plus the cost lists on the Rosaries page. In `groups.js` a seller has `shop:1`, `when` (shown as "When and where") and `sells` (extra or repeatable stock that has no pin of its own).
- Not on the map yet, no position found: Vaultkeeper Cardinius (buys Psalm Cylinders), Skynx (buys Silkeaters), Kratt (spa). Vog's pin is approximate.
- Missable things: `www/data/missable.js`, shown in the Guide tab under "Don't miss" and as a warning on the pin's card. Built from the app's own pin texts and the wiki pages Lumble the Lucky, Magnetite Dice, Mottled Skarr, Pebb, Mort, Grindle, Pinmaster's Oil, Materium and Silk and Soul. The Lace achievement entry comes from a fan trophy guide (https://allthings.how/silksong-achievements-and-trophies-what-they-are-whats-missable-and-how-to-plan-your-runs/) and is marked as unconfirmed. No complete, reliable list of missables was found, so this list is surely not complete.

## Builds (14 Oct 2026)

`www/data/builds.js` (8 builds), shown in the Guide tab under "Builds" by `buildsTab()` in `www/js/tips.js`.

- Crest slots: read from the infobox of each wiki crest page (slot icons, locked ones included): Hunter 1 skill/2 red/2 blue/2 yellow, Reaper 1/2/2/2, Wanderer 1/1/2/3, Beast 1/2/0/2, Witch 1/2/3/0, Architect 0/3/2/2, Shaman 3/0/2/0. Fan guides disagree with each other on these, so do not use them.
- How each crest works, and which tools combine with it: the Mechanics, Usefulness and Synergies sections of the crest pages (`ref/wiki-text/<Crest>.txt`; Hunter_Crest, Beast_Crest, Bind and Silk_Skill were fetched for this).
- What each tool and Silk Skill does, with numbers: the Usefulness section of its wiki page.
- The 1 to 5 ratings and the build names are our own judgement, not from a source, and the page says so. Fan build guides were looked at (gamereactor.eu, dualshockers.com, silksong.codes) but not used: they contradict each other and some name crests that do not exist.
- Egg of Flealia (skills cost 3 silk at full health) and Rune Rage are left out: the app has no pin for the Egg and no wiki text for Rune Rage yet.
