#!/usr/bin/env bash
# Downloads the wiki's area maps into ref/wiki-maps/ (a local cache, not committed). Safe to re-run: existing files are skipped.
# For every area there is a "Marked" map (with item icons) and usually a "Clean" one (same picture, no icons).
# Address formula: https://cdn.wikimg.net/en/hkwiki/images/<m[0]>/<m[0:2]>/<File_name>, m = md5 of the file name (spaces -> underscores).
# The wiki pages themselves (hollowknight.wiki) refuse curl with 403; the image host does not.
set -u
cd "$(dirname "$0")/.."
mkdir -p ref/wiki-maps
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36"
AREAS="Moss_Grotto Bonegrave Bone_Bottom Mosshome The_Marrow Deep_Docks Far_Fields Hunter's_March Greymoor Craw_Lake Halfway_Home
Shellwood Bellhart Wormways Sinner's_Road Weavenest_Atla Weavenest_Cindril Chapel_of_the_Beast Wisp_Thicket Blasted_Steps The_Slab Grand_Gate
Choral_Chambers High_Halls Cogwork_Core The_Cradle Memorium Songclave Whispering_Vaults Whiteward Underworks Exhaust_Organ
Mount_Fay Sands_of_Karak Putrified_Ducts Bilewater Verdania The_Abyss"
get(){ n="$1"; [ -s "ref/wiki-maps/$n" ] && return 0
  m=$(printf '%s' "$n" | md5sum | cut -c1-32)
  c=$(curl -s -m 60 -A "$UA" -o "ref/wiki-maps/$n" -w "%{http_code}" "https://cdn.wikimg.net/en/hkwiki/images/${m:0:1}/${m:0:2}/$n")
  if [ "$c" = 200 ]; then echo "got      $n"; else rm -f "ref/wiki-maps/$n"; echo "missing  $n ($c)"; fi; }
for a in $AREAS; do get "${a}_Map_Marked.png"; get "${a}_Map_Clean.png"; get "${a}_Map.png"; done
# extra files passed on the command line, e.g.  tools/fetch-wiki-maps.sh Wormways_Tunnels_Composite_Map.png
for n in "$@"; do get "$n"; done
