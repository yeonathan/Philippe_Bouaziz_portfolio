const radians = Math.PI / 180;
const timezone = new Intl.DateTimeFormat("en", { timeZone: "Europe/Paris", timeZoneName: "shortOffset" });

export function solar(date, minutes, lat, lon) {
  const midnight = Date.parse(date + "T00:00:00Z");
  const offsetText = timezone.formatToParts(midnight + 12 * 3600000)
    .find((part) => part.type === "timeZoneName").value;
  const offset = Number(offsetText.slice(3)) || 0;
  const instant = new Date(midnight + (minutes - offset * 60) * 60000);
  const year = instant.getUTCFullYear();
  const day = (instant - Date.UTC(year, 0, 1)) / 86400000;
  const angle = 2 * Math.PI * (day - 0.5) / 365;
  const equation = 229.18 * (0.000075 + 0.001868 * Math.cos(angle) - 0.032077 * Math.sin(angle)
    - 0.014615 * Math.cos(2 * angle) - 0.040849 * Math.sin(2 * angle));
  const declination = 0.006918 - 0.399912 * Math.cos(angle) + 0.070257 * Math.sin(angle)
    - 0.006758 * Math.cos(2 * angle) + 0.000907 * Math.sin(2 * angle)
    - 0.002697 * Math.cos(3 * angle) + 0.00148 * Math.sin(3 * angle);
  const hour = ((minutes - offset * 60 + equation + 4 * lon) / 4 - 180) * radians;
  const latitude = lat * radians;
  const east = -Math.cos(declination) * Math.sin(hour);
  const north = Math.cos(latitude) * Math.sin(declination)
    - Math.sin(latitude) * Math.cos(declination) * Math.cos(hour);
  const up = Math.sin(latitude) * Math.sin(declination)
    + Math.cos(latitude) * Math.cos(declination) * Math.cos(hour);
  const horizontal = Math.hypot(east, north);
  return { x: east / horizontal, y: -north / horizontal, slope: up / horizontal,
    elevation: Math.asin(up) / radians };
}

export function prepare(data) {
  data.buildings = data.buildings.map(([height, estimated, footprint]) => ({
    height, estimated, footprint,
    minX: Math.min(...footprint.map(([x]) => x)), maxX: Math.max(...footprint.map(([x]) => x)),
    minY: Math.min(...footprint.map(([, y]) => y)), maxY: Math.max(...footprint.map(([, y]) => y)),
  }));
  data.graph = data.nodes.map(() => []);
  data.edges = data.edges.filter(([a, b]) => Math.hypot(
    data.nodes[b][0] - data.nodes[a][0], data.nodes[b][1] - data.nodes[a][1],
  ) > 0).map(([a, b], index) => {
    const length = Math.hypot(data.nodes[b][0] - data.nodes[a][0], data.nodes[b][1] - data.nodes[a][1]);
    data.graph[a].push({ node: b, index });
    data.graph[b].push({ node: a, index });
    return { a, b, length };
  });
  return data;
}

export function exposure(x, y, sun, buildings) {
  if (sun.elevation <= 0) return 0;
  for (const building of buildings) {
    const reach = Math.min(building.height / sun.slope, 1600);
    const endX = x + reach * sun.x;
    const endY = y + reach * sun.y;
    if (Math.max(x, endX) < building.minX || Math.min(x, endX) > building.maxX ||
        Math.max(y, endY) < building.minY || Math.min(y, endY) > building.maxY) continue;
    const polygon = building.footprint;
    for (let i = 0; i < polygon.length; i++) {
      const [px, py] = polygon[i];
      const [qx, qy] = polygon[(i + 1) % polygon.length];
      const dx = qx - px;
      const dy = qy - py;
      const denominator = sun.x * dy - sun.y * dx;
      if (Math.abs(denominator) < 1e-9) continue;
      const distance = ((px - x) * dy - (py - y) * dx) / denominator;
      const segment = ((px - x) * sun.y - (py - y) * sun.x) / denominator;
      if (distance >= 0 && distance <= reach && segment >= 0 && segment <= 1) return 0;
    }
  }
  return 1;
}

export function measure(data, sun) {
  return data.edges.map(({ a, b, length }) => {
    const [ax, ay] = data.nodes[a];
    const [bx, by] = data.nodes[b];
    const samples = Math.max(1, Math.ceil(length / 10));
    let sunny = 0;
    for (let i = 0; i < samples; i++) {
      const ratio = (i + 0.5) / samples;
      sunny += exposure(ax + (bx - ax) * ratio, ay + (by - ay) * ratio, sun, data.buildings);
    }
    return sunny / samples;
  });
}

export function route(data, from, to, fractions, penalty) {
  const costs = data.nodes.map(() => Infinity);
  const previous = [];
  const visited = new Set();
  costs[from] = 0;
  while (true) {
    let node = -1;
    for (let i = 0; i < costs.length; i++) {
      if (!visited.has(i) && Number.isFinite(costs[i]) && (node < 0 || costs[i] < costs[node])) node = i;
    }
    if (node < 0) return null;
    if (node === to) break;
    visited.add(node);
    for (const next of data.graph[node]) {
      const length = data.edges[next.index].length;
      const cost = costs[node] + length * (1 + penalty * (1 - fractions[next.index]));
      if (cost < costs[next.node]) {
        costs[next.node] = cost;
        previous[next.node] = { node, index: next.index };
      }
    }
  }
  const nodes = [to];
  let length = 0;
  let sunny = 0;
  for (let node = to; node !== from;) {
    const link = previous[node];
    const distance = data.edges[link.index].length;
    length += distance;
    sunny += distance * fractions[link.index];
    node = link.node;
    nodes.push(node);
  }
  return { nodes: nodes.reverse(), length, sunny };
}

export function nearest(data, lat, lon) {
  const x = (lon - data.lon) * 111320 * Math.cos(data.lat * radians);
  const y = (data.lat - lat) * 111320;
  return data.nodes.reduce((best, point, index) =>
    Math.hypot(point[0] - x, point[1] - y) < Math.hypot(data.nodes[best][0] - x, data.nodes[best][1] - y)
      ? index : best, 0);
}
