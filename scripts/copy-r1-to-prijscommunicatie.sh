#!/usr/bin/env bash
# Eenmalig: losstaande kopie van Release 1 (R1, het redesign) als prototype
# "Prijscommunicatie": varianten van de prijsweergave naast elkaar, van homepage
# t/m checkout. Zelfde aanpak als scripts/copy-mht-to-mvp.sh; wordt daarna
# zelfstandig aangepast en volgt R1 niet meer (geen sync).
#
#   scripts/copy-r1-to-prijscommunicatie.sh
#
# Namespace: componentprefix Prijscommunicatie, composables usePrijscommunicatie*,
# mappen *-prijscommunicatie, routes /prijscommunicatie/..., data pc-checkout,
# css pc-*.css, localStorage/cookies vl_pc_*, html-attribuut data-pc-variant.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

rename_text() {
  perl -pe '
    s/First Release/Prijscommunicatie/g;
    s/FirstRelease/Prijscommunicatie/g;
    s/first-release/prijscommunicatie/g;
    s/firstRelease/prijscommunicatie/g;
    s/FrNavVariant/PcNavVariant/g;
    s/\bfr([A-Z])/pc$1/g;
    s/data-fr-/data-pc-/g;
    s/--fr-/--pc-/g;
    s/\bfr-(variant-6|home-variants|checkout|mobile)/pc-$1/g;
    s/vl_fr_/vl_pc_/g;
    s/'"'"'vl_partner'"'"'/'"'"'vl_pc_partner'"'"'/g;
  '
}
map_path() { printf '%s' "$1" | rename_text; }

SRC=(
  app/components-first-release
  app/composables-first-release
  app/stores-first-release
  app/utils-first-release
  app/pages/first-release
  app/data/fr-checkout
  app/assets/css/fr-variant-6.css
  app/assets/css/fr-home-variants.css
  app/assets/css/fr-checkout.css
  app/middleware/fr-mobile.global.ts
)

n=0
for p in "${SRC[@]}"; do
  if [ -d "$p" ]; then files=$(find "$p" -type f | sort); else files="$p"; fi
  while IFS= read -r f; do
    dest="$(map_path "$f")"
    mkdir -p "$(dirname "$dest")"
    case "$f" in
      *.png|*.jpg|*.jpeg|*.webp|*.svg|*.avif) cp "$f" "$dest" ;;
      *) rename_text < "$f" > "$dest" ;;
    esac
    n=$((n + 1))
  done <<< "$files"
done
echo "gekopieerd: $n bestanden"
