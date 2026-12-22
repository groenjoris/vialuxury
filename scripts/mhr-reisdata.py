#!/usr/bin/env python3
"""Haalt de gegevens van MHR-reizen (rondreizen met meerdere hotels) van
vialuxury.com en schrijft ze naar email-designs/lib/mhr-reizen.json, zodat de
MHR-mails met echte titels, prijzen, inclusies en foto's werken.

    python3 scripts/mhr-reisdata.py <slug> [<slug> ...]      # voegt toe/werkt bij
    python3 scripts/mhr-reisdata.py --alles                  # alle slugs in het bestand opnieuw

De pagina is een Nuxt-app; alles staat in de payload onder id="__NUXT_DATA__"
(devalue: een platte lijst waarin velden naar elkaar verwijzen).
De routekaartjes komen er niet uit: die maakt scripts/mhr-routekaarten.mjs.
"""
from __future__ import annotations

import json
import re
import sys
import urllib.request
from pathlib import Path

UIT = Path(__file__).resolve().parent.parent / "email-designs" / "lib" / "mhr-reizen.json"
SOORT = {"car": "Autovakantie", "bike": "Fietsvakantie", "train": "Treinvakantie"}


def payload(slug: str) -> dict:
    """De route-node uit de Nuxt-payload van de vakantiepagina."""
    url = f"https://vialuxury.com/nl-NL/vakanties/{slug}"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    html = urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")
    flat = json.loads(re.search(r'id="__NUXT_DATA__"[^>]*>(.*?)</script>', html, re.S).group(1))

    def deref(i, diepte=0):
        if diepte > 12 or not isinstance(i, int) or i >= len(flat):
            return i
        v = flat[i]
        if isinstance(v, dict):
            return {k: deref(x, diepte + 1) for k, x in v.items()}
        if isinstance(v, list):
            if v and v[0] in ("ShallowReactive", "Reactive", "Ref", "EmptyRef"):
                return deref(v[1], diepte + 1)
            return [deref(x, diepte + 1) for x in v]
        return v

    return deref(5)


def asset(url: str | None) -> str | None:
    """Asset-URL omzetten naar de uitsnede die de mail gebruikt (key=card)."""
    if not url:
        return None
    return re.sub(r"\?key=.*$", "?key=card", url)


def reis(slug: str) -> dict:
    r = payload(slug)
    legs = r.get("legs") or []
    hotels = []
    for i, leg in enumerate(legs, start=1):
        h = leg.get("hotel") or {}
        foto = (leg.get("photos") or [{}])[0]
        hotels.append({
            "nr": i,
            "name": h.get("name"),
            "place": h.get("city"),
            "nights": f"{leg.get('nights')} nacht" + ("en" if (leg.get("nights") or 0) != 1 else ""),
            "image": asset(foto.get("full") or foto.get("thumbnail")),
            "driveMinutes": leg.get("driveMinutes"),
        })
    photos = [asset(p.get("full")) for p in (r.get("photos") or []) if p.get("full")]
    laagste = r.get("lowestRateDetails") or {}
    nachten = r.get("totalNights")
    soort = SOORT.get(r.get("travelMode") or "car", "Autovakantie")
    return {
        "slug": r.get("permalink") or slug,
        "title": r.get("title"),
        "tripType": f"{soort} met {len(hotels)} hotels",
        "places": " · ".join([h["place"] for h in hotels if h.get("place")]),
        "nights": nachten,
        "priceFor": f"2 personen, {nachten} nachten",
        "price": laagste.get("price"),
        "original": laagste.get("oldPrice"),
        "discount": r.get("discount"),
        "includes": [i.get("title") for i in (r.get("includes") or [])][:4],
        "allIncludes": [i.get("title") for i in (r.get("includes") or [])],
        "image": photos[0] if photos else None,
        "photos": photos,
        "hotels": hotels,
        "itinerary": [d.get("title") for d in (r.get("itinerary") or [])],
        "url": f"https://vialuxury.com/nl-NL/vakanties/{r.get('permalink') or slug}",
    }


def main(args):
    data = json.loads(UIT.read_text()) if UIT.exists() else {}
    slugs = list(data) if args == ["--alles"] else args
    if not slugs:
        print(__doc__)
        return
    for slug in slugs:
        r = reis(slug)
        data[r["slug"]] = r
        print(f"✓ {r['slug']}: {r['title']} ({r['price']})")
    UIT.parent.mkdir(parents=True, exist_ok=True)
    UIT.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    print(f"{len(data)} reizen → {UIT}")


if __name__ == "__main__":
    main(sys.argv[1:])
