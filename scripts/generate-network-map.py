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
    return (lon + 20) * 6, (75 - lat) * 6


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
        fill = "#fff2d7" if feature["properties"]["ADM0_A3"] in markets else "#16161624"
        paths.append(f'<path d="{"".join(segments)}" fill="{fill}"/>')
    return "".join(paths)


def archipelagos():
    # Natural Earth's 110m geometry omits small islands; mark group locations.
    groups = [("HOÀNG SA", 111.6, 16.5), ("TRƯỜNG SA", 114.3, 10.5)]
    markers = []
    for name, lon, lat in groups:
        x, y = project(lon, lat)
        markers.append(f'<g><circle cx="{x:.1f}" cy="{y:.1f}" r="3" '
                       f'fill="#fff2d7" stroke="#161616" stroke-width="1.2"/>'
                       f'<text x="{x + 12:.1f}" y="{y + 4:.1f}">{name}</text></g>')
    return "".join(markers)


svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 500" role="img" aria-labelledby="title desc">
<title id="title">TH Entertainment markets</title>
<desc id="desc">Bản đồ kết nối Anh, Đức, Ba Lan, Séc, Áo, Slovakia và Việt Nam, với dấu vị trí và nhãn quần đảo Hoàng Sa, Trường Sa. Ranh giới nền từ Natural Earth.</desc>
<g stroke="#16161645" stroke-width=".8" stroke-linejoin="round">{countries()}</g>
<g fill="none" stroke="#161616" stroke-width="1"><path d="M108 126 L74 102 H28"/><path d="M180 144 L180 106 H140"/><path d="M234 138 L248 105 H270"/><path d="M210 151 L236 175 H278"/><path d="M200 165 L176 190 H128"/><path d="M237 158 L270 188 H326"/><path d="M768 354 L810 322 H900"/></g>
<g fill="#161616" font-family="sans-serif" font-size="12" font-weight="700"><text x="28" y="98">ANH</text><text x="140" y="102">ĐỨC</text><text x="270" y="101">BA LAN</text><text x="278" y="179">SÉC</text><text x="128" y="204">ÁO</text><text x="326" y="192">SLOVAKIA</text><text x="810" y="317">VIỆT NAM</text></g>
<g fill="#161616" font-family="sans-serif" font-size="12" font-weight="700">{archipelagos()}</g>
</svg>'''
Path("templates/img/network-map.svg").write_text(svg, encoding="utf-8")
