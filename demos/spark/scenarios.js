function groupBy(rows, key) {
  const groups = new Map();
  for (const row of rows) {
    const id = key(row);
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(row);
  }
  return groups;
}

function sortedRows(rows) {
  return rows.sort((a, b) => a[0].localeCompare(b[0]) ||
    (typeof a[1] === "string" ? a[1].localeCompare(b[1]) : 0));
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

export function iot(rows, temperature) {
  const latest = new Map();
  for (const event of rows) {
    if (event.event_id == null || event.capteur == null || event.sequence == null) continue;
    const previous = latest.get(event.event_id);
    if (!previous || event.sequence > previous.sequence) latest.set(event.event_id, event);
  }
  const valid = Array.from(latest.values(), (event) => ({
    ...event,
    temperature: event.event_id === "c" ? Number(temperature) : event.temperature,
    time: Date.parse(event.horodatage),
  })).filter((event) => Number.isFinite(event.time) && typeof event.temperature === "number" &&
    event.temperature >= -40 && event.temperature <= 85);
  const hourly = groupBy(valid, ({ capteur, time }) =>
    JSON.stringify([capteur, new Date(time).toISOString().slice(0, 13).replace("T", " ") + ":00"]));
  return sortedRows(Array.from(hourly, ([key, events]) => [
    ...JSON.parse(key),
    events.length,
    round2(events.reduce((sum, event) => sum + event.temperature, 0) / events.length),
  ]));
}

export function api(rows, status) {
  const valid = rows.map((row) => row.route === "/commandes" && row.duree_ms === 600
    ? { ...row, statut: Number(status) } : row
  ).filter((row) => row.route != null && row.statut >= 100 && row.statut <= 599 &&
    typeof row.duree_ms === "number" && row.duree_ms >= 0);
  return sortedRows(Array.from(groupBy(valid, (row) => row.route), ([route, logs]) => {
    const durations = logs.map((row) => row.duree_ms).sort((a, b) => a - b);
    const errors = logs.filter((row) => row.statut >= 500).length;
    // The demo uses nearest rank on the small fixture, matching its Spark p95.
    const p95 = durations[Math.ceil(0.95 * durations.length) - 1];
    return [route, logs.length, p95, errors, round2(100 * errors / logs.length)];
  }));
}

export function livraisons(rows, time) {
  const scans = rows.map((row) => row.colis === "P2" && row.evenement === "livre"
    ? { ...row, horodatage: "2025-03-01T" + time + ":00Z" } : row
  ).filter((row) => row.colis != null && row.transporteur != null);
  const parcels = groupBy(scans, (row) => JSON.stringify([row.colis, row.transporteur]));
  const totals = new Map();
  for (const events of parcels.values()) {
    const deadlines = new Set(events.map((row) => Date.parse(row.echeance)).filter(Number.isFinite));
    if (deadlines.size !== 1) continue;
    const carrier = events[0].transporteur;
    if (!totals.has(carrier)) totals.set(carrier, [carrier, 0, 0, 0, 0]);
    const result = totals.get(carrier);
    const delivered = events.filter((row) => row.evenement === "livre")
      .map((row) => Date.parse(row.horodatage)).filter(Number.isFinite);
    result[1]++;
    if (!delivered.length) result[4]++;
    else if (Math.min(...delivered) <= deadlines.values().next().value) result[2]++;
    else result[3]++;
  }
  return sortedRows(Array.from(totals.values()));
}
