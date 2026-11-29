"""Build the static map from Natural Earth's public-domain country geometry."""
import json
import sys
import urllib.request
from pathlib import Path

SOURCE = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_110m_admin_0_countries.geojson"
data = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8") if len(sys.argv) > 1
                  else urllib.request.urlopen(SOURCE, timeout=30).read())
markets = {"CZE", "DEU", "POL", "GBR", "AUT", "SVK", "VNM"}


def project(lon, lat):
    return 60 + (lon + 180) * 3, 32 + (85 - lat) * 3


def countries():
    paths = []
    for feature in data["features"]:
        if feature["properties"]["ADM0_A3"] == "ATA":
            continue
        geometry = feature["geometry"]
        polygons = geometry["coordinates"] if geometry["type"] == "MultiPolygon" else [geometry["coordinates"]]
        segments = []
        for polygon in polygons:
            for ring in polygon:
                points = [project(lon, lat) for lon, lat in ring]
                segments.append("M" + "L".join(f"{x:.1f},{y:.1f}" for x, y in points) + "Z")
        fill = "#c4492c" if feature["properties"]["ADM0_A3"] in markets else "#d2c9bb"
        paths.append(f'<path d="{"".join(segments)}" fill="{fill}"/>')
    return "".join(paths)


svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 500" role="img" aria-labelledby="title desc">
<title id="title">Europe and Vietnam</title>
<desc id="desc">One world map using Natural Earth country boundaries and an equirectangular projection. United Kingdom, Germany, Poland, Czechia, Austria, Slovakia and Vietnam are highlighted.</desc>
<rect width="1200" height="500" fill="#f3f0e9"/>
<g stroke="#f3f0e9" stroke-width=".8" stroke-linejoin="round">{countries()}</g>
<g fill="none" stroke="#94351f" stroke-width="1.2"><path d="M632 139 L555 182 H475"/><path d="M922 232 L957 194 H1052"/></g>
<g fill="#94351f" font-family="sans-serif" font-size="17" font-weight="600"><text x="475" y="174">Europe</text><text x="963" y="186">Vietnam</text></g>
</svg>'''
Path("templates/img/network-map.svg").write_text(svg, encoding="utf-8")
