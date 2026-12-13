"""Convert an OpenStreetMap extract for the Canal Saint-Martin walking demo."""
import json
import math
from pathlib import Path
import sys
from xml.etree import ElementTree

SOUTH, WEST, NORTH, EAST = 48.8685, 2.3587, 48.8755, 2.3695
LAT = (SOUTH + NORTH) / 2
LON = (WEST + EAST) / 2
WALKABLE = {
    "pedestrian", "footway", "path", "steps", "living_street", "residential",
    "unclassified", "tertiary", "secondary", "primary", "service",
}


def ways(path):
    if path.suffix == ".json":
        for way in json.loads(path.read_text())["elements"]:
            if way["type"] == "way" and "geometry" in way:
                yield way.get("tags", {}), list(zip(way["nodes"], (
                    (point["lat"], point["lon"]) for point in way["geometry"]
                )))
        return
    root = ElementTree.parse(path).getroot()
    nodes = {item.attrib["id"]: (float(item.attrib["lat"]), float(item.attrib["lon"]))
             for item in root.findall("node")}
    for way in root.findall("way"):
        tags = {tag.attrib["k"]: tag.attrib["v"] for tag in way.findall("tag")}
        refs = [node.attrib["ref"] for node in way.findall("nd")]
        if all(ref in nodes for ref in refs):
            yield tags, [(ref, nodes[ref]) for ref in refs]


def project(point):
    lat, lon = point
    return [round((lon - LON) * 111320 * math.cos(math.radians(LAT)), 1),
            round((LAT - lat) * 111320, 1)]


def height(tags):
    for key, factor in (("height", 1), ("building:levels", 3)):
        try:
            value = float(tags.get(key, "").removesuffix(" m").strip()) * factor
        except ValueError:
            continue
        if math.isfinite(value) and 1 <= value <= 140:
            return round(value, 1), key != "height"
    return (4 if tags["building"] in {"garage", "shed", "hut"} else 16), True


def export(path):
    buildings, edges, canals, nodes = [], [], [], {}
    for tags, shape in ways(path):
        if tags.get("waterway") == "canal":
            canals.append([project(point) for _, point in shape])
        if "building" in tags and len(shape) >= 4 and shape[0][0] == shape[-1][0]:
            meters, estimated = height(tags)
            buildings.append([meters, estimated, [project(point) for _, point in shape[:-1]]])
        if (tags.get("highway") not in WALKABLE or tags.get("foot") in {"no", "private"}
                or tags.get("access") in {"no", "private"} or tags.get("tunnel") == "yes"):
            continue
        for (first, a), (second, b) in zip(shape, shape[1:]):
            if first == second or not all(SOUTH <= lat <= NORTH and WEST <= lon <= EAST
                                          for lat, lon in (a, b)):
                continue
            nodes[first], nodes[second] = project(a), project(b)
            edges.append([first, second])
    ids = {key: index for index, key in enumerate(nodes)}
    assert len(buildings) > 100 and len(edges) > 100, "Incomplete neighborhood extract"
    return {"lat": LAT, "lon": LON, "nodes": list(nodes.values()),
            "edges": [[ids[a], ids[b]] for a, b in edges], "buildings": buildings, "canals": canals}


if __name__ == "__main__":
    destination = Path(__file__).with_name("quartier.json")
    destination.write_text(json.dumps(export(Path(sys.argv[1])), separators=(",", ":")) + "\n")
