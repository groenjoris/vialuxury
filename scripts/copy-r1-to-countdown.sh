#!/usr/bin/env bash
# Eenmalige kopie van Release 1 (R1) naar het Countdown-prototype.
#
#   scripts/copy-r1-to-countdown.sh            kopieer R1 -> Countdown
#   scripts/copy-r1-to-countdown.sh --dry-run  alleen tonen wat er zou gebeuren
#   scripts/copy-r1-to-countdown.sh --force    een bestaande kopie overschrijven
#
# Countdown is een losstaande kopie met een eigen namespace (components-countdown,
# Countdown*, useCountdown*, /countdown/..., cd-*.css) en wordt NIET automatisch
# meegesynct met R1, net als "Multi Hotel Trip - Jesse".
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

R1_PATHS=(
  app/components-first-release
  app/composables-first-release
  app/stores-first-release
  app/utils-first-release
  app/pages/first-release
  app/assets/css/fr-variant-6.css
  app/assets/css/fr-home-variants.css
  app/assets/css/fr-checkout.css
)

rename_text() {
  perl -pe '
    s/FirstRelease/Countdown/g;
    s/first-release/countdown/g;
    s/firstRelease/countdown/g;
    s/FrNavVariant/CdNavVariant/g;
    s/\bfr([A-Z])/cd$1/g;
    s/data-fr-/data-cd-/g;
    s/--fr-/--cd-/g;
    s/\bfr-variant-6/cd-variant-6/g;
    s/\bfr-home-variants/cd-home-variants/g;
    s/\bfr-checkout/cd-checkout/g;
    s/vl_fr_/vl_cd_/g;
    s/'"'"'vl_partner'"'"'/'"'"'vl_cd_partner'"'"'/g;
  '
}

map_path() { printf '%s' "$1" | rename_text; }

dry=0
force=0
for arg in "$@"; do
  case "$arg" in
    --dry-run) dry=1 ;;
    --force) force=1 ;;
    -h|--help) sed -n '2,10p' "$0"; exit 0 ;;
    *) echo "Onbekend argument: $arg" >&2; exit 2 ;;
  esac
done

if [ -d app/components-countdown ] && [ "$force" -ne 1 ]; then
  echo "Countdown bestaat al (app/components-countdown). Gebruik --force om te overschrijven." >&2
  exit 1
fi

n=0
for p in "${R1_PATHS[@]}"; do
  if [ -d "$p" ]; then files=$(find "$p" -type f | sort); elif [ -f "$p" ]; then files="$p"; else continue; fi
  while IFS= read -r src; do
    [ -n "$src" ] || continue
    tgt="$(map_path "$src")"
    if [ "$dry" -eq 1 ]; then echo "COPY  $src -> $tgt"; continue; fi
    mkdir -p "$(dirname "$tgt")"
    rename_text < "$src" > "$tgt"
    n=$((n + 1))
  done <<< "$files"
done
[ "$dry" -eq 0 ] && echo "Klaar: $n bestanden gekopieerd."
