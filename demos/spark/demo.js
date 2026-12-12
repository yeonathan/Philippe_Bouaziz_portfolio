import { api, iot, livraisons } from "./scenarios.js";

const params = new URLSearchParams(location.search);
const project = params.get("project");
const t = (fr, en) => params.get("lang") === "en" ? en : fr;
const $ = (id) => document.getElementById(id);

const projects = {
  iot: {
    title: t("Télémétrie IoT par heure", "Hourly IoT telemetry"),
    description: t("Corrigez la mesure à 180 °C du capteur S1 pour observer l’effet du filtre sur la moyenne horaire.",
      "Correct the 180°C reading from sensor S1 to see how the filter affects the hourly average."),
    label: t("Température de l’événement c (°C)", "Temperature for event c (°C)"),
    input: { type: "number", min: "-273.15", max: "1000", step: "0.01", defaultValue: "180" },
    analyze: iot,
  },
  api: {
    title: t("Observabilité d’API", "API observability"),
    description: t("Changez le statut de la requête /commandes de 600 ms pour voir son effet sur le taux d’erreurs et la latence p95.",
      "Change the status of the 600 ms /commandes request to see how it affects the error rate and p95 latency."),
    label: t("Statut HTTP de la requête de 600 ms", "HTTP status for the 600 ms request"),
    input: { type: "number", min: "100", max: "599", step: "1", defaultValue: "503" },
    analyze: api,
  },
  livraisons: {
    title: t("Respect des délais de livraison", "On-time delivery"),
    description: t("Modifiez l’heure de livraison de P2 et comparez les résultats par transporteur. L’échéance est à 14 h UTC.",
      "Change P2’s delivery time and compare results by carrier. The deadline is 14:00 UTC."),
    label: t("Heure de livraison de P2 (UTC)", "P2 delivery time (UTC)"),
    input: { type: "time", defaultValue: "15:00" },
    analyze: livraisons,
  },
};

async function read(name) {
  const response = await fetch(new URL("../../portfolio-python/sql-spark/spark/" + project + "/" + name, location.href));
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.text();
}

function render(columns, values) {
  const table = $("results");
  table.replaceChildren();
  const header = table.createTHead().insertRow();
  for (const name of columns) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = name;
    header.append(cell);
  }
  const body = table.createTBody();
  for (const valuesOfRow of values) {
    const row = body.insertRow();
    for (const value of valuesOfRow) row.insertCell().textContent = value;
  }
  table.hidden = false;
  $("status").textContent = t(values.length + " ligne(s)", values.length + " row(s)");
}

async function start() {
  document.documentElement.lang = t("fr", "en");
  $("back").href = t("../../#spark-projects-title", "../../index-en.html#spark-projects-title");
  $("back").textContent = t("← Projets Spark", "← Spark projects");
  $("results-title").textContent = t("Résultats", "Results");
  $("status").textContent = t("Chargement des données…", "Loading data…");
  if (!Object.hasOwn(projects, project)) {
    $("status").textContent = t("Choisissez une démo depuis un projet Spark.", "Choose a demo from a Spark project.");
    return;
  }

  const options = projects[project];
  document.querySelector("h1").textContent = options.title;
  document.title = options.title + " | Philippe Bouaziz";
  $("description").textContent = options.description + " " + t(
    "La démo recalcule le scénario en JavaScript dans le navigateur. La requête Spark SQL d’origine est affichée sous le tableau.",
    "The demo recalculates the scenario in JavaScript in your browser. The original Spark SQL query is below the table.",
  );
  $("language").href = "?project=" + project + "&lang=" + t("en", "fr");
  $("language").lang = t("en", "fr");
  $("language").textContent = t("English", "Français");
  $("language").hidden = false;
  $("parameter-label").textContent = options.label;
  $("source-label").textContent = t("Afficher la requête Spark SQL", "View the Spark SQL query");
  $("run").textContent = t("Recalculer", "Recalculate");
  $("reset").textContent = t("Rétablir l’exemple", "Reset example");
  const input = Object.assign($("parameter"), options.input);

  try {
    const [raw, contract, query] = await Promise.all([
      read("entree.jsonl"), read("attendu.json"), read("analyse.sql"),
    ]);
    const rows = raw.trim().split(/\r?\n/).map((row) => JSON.parse(row));
    const { colonnes } = JSON.parse(contract);
    $("query").textContent = query.trim();
    $("source").hidden = false;

    function run() {
      render(colonnes, options.analyze(rows, input.value));
    }

    $("scenario").addEventListener("submit", (event) => {
      event.preventDefault();
      run();
    });
    $("scenario").addEventListener("reset", () => setTimeout(run, 0));
    $("scenario").hidden = false;
    run();
  } catch (error) {
    $("status").textContent = t("Impossible de charger la démo. Rechargez la page pour réessayer.",
      "The demo could not load. Reload the page to retry.");
    console.error(error);
  }
}

start();
