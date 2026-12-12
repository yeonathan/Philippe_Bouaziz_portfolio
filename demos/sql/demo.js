const params = new URLSearchParams(location.search);
const en = params.get("lang") === "en";
const t = (fr, english) => en ? english : fr;
const project = params.get("project");
const $ = (id) => document.getElementById(id);

const projects = {
  reconciliation: {
    title: t("Rapprochement bancaire", "Bank reconciliation"),
    description: t("Modifiez le montant bancaire de T02 et observez l’écart avec le journal comptable.",
      "Change the bank amount for T02 and see how it compares with the ledger."),
    label: t("Montant bancaire de T02 (centimes)", "Bank amount for T02 (cents)"),
    input: { type: "number", min: "-1000000000", max: "1000000000", step: "1", defaultValue: "7500" },
    prepare(db, value) {
      db.run("UPDATE banque SET cents = ? WHERE ref = 'T02'", [Number(value)]);
    },
  },
  cohortes: {
    title: t("Rétention par cohorte", "Cohort retention"),
    description: t("Déplacez l’événement du client 4. Une activité en mars le rend actif à M+1 pour la cohorte de février.",
      "Move customer 4’s event. An event in March makes this customer active in month one for the February cohort."),
    label: t("Date d’activité du client 4", "Customer 4 activity date"),
    input: { type: "date", min: "2025-02-19", max: "2099-12-31", defaultValue: "2025-04-04" },
    prepare(db, value) {
      db.run("UPDATE activite SET jour = ? WHERE client_id = 4", [value]);
    },
  },
  factures: {
    title: t("Balance âgée des créances", "Accounts receivable aging"),
    description: t("Changez la date d’arrêté pour voir l’effet des paiements et du retard sur les soldes ouverts.",
      "Change the reporting date to see how payments and overdue days affect open balances."),
    label: t("Date d’arrêté", "Reporting date"),
    input: { type: "date", min: "2025-03-01", max: "2099-12-31", defaultValue: "2025-03-31" },
    bindings: (value) => ({ ":date_arrete": value }),
    query: (sql) => sql.replace("'2025-03-31'", ":date_arrete"),
  },
};

function render({ columns, values }) {
  const table = $("results");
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
    for (const value of valuesOfRow) row.insertCell().textContent = value ?? "—";
  }
  table.hidden = false;
}

async function readSql(name) {
  const response = await fetch(new URL("../../portfolio-python/sql-spark/sql/" + project + "/" + name, location.href));
  if (!response.ok) throw new Error("HTTP " + response.status);
  return response.text();
}

async function start() {
  document.documentElement.lang = t("fr", "en");
  $("back").href = t("../../#projets-sql-spark", "../../index-en.html#projets-sql-spark");
  $("back").textContent = t("← Projets SQL", "← SQL projects");
  $("results-title").textContent = t("Résultats SQLite", "SQLite results");
  $("status").textContent = t("Chargement de SQLite…", "Loading SQLite…");
  if (!Object.hasOwn(projects, project)) {
    $("status").textContent = t("Choisissez une démo depuis un projet SQL.", "Choose a demo from a SQL project.");
    return;
  }

  const options = projects[project];
  document.querySelector("h1").textContent = options.title;
  document.title = options.title + " | Philippe Bouaziz";
  $("description").textContent = options.description;
  $("language").href = "?project=" + project + "&lang=" + t("en", "fr");
  $("language").lang = t("en", "fr");
  $("language").textContent = t("English", "Français");
  $("language").hidden = false;
  $("parameter-label").textContent = options.label;
  $("source-label").textContent = t("Afficher la requête SQL", "View the SQL query");
  $("run").textContent = t("Exécuter la requête", "Run query");
  $("reset").textContent = t("Rétablir l’exemple", "Reset example");
  const input = Object.assign($("parameter"), options.input);

  try {
    if (!globalThis.initSqlJs) throw new Error("SQLite unavailable");
    const [SQL, schema, original] = await Promise.all([
      globalThis.initSqlJs({ locateFile: (name) => "https://cdn.jsdelivr.net/npm/sql.js@1.13.0/dist/" + name }),
      readSql("entree.sql"),
      readSql("analyse.sql"),
    ]);
    const query = options.query?.(original) ?? original;
    $("query").textContent = query.trim();
    $("source").hidden = false;

    function run() {
      const table = $("results");
      table.hidden = true;
      table.replaceChildren();
      const db = new SQL.Database();
      try {
        db.run(schema);
        options.prepare?.(db, input.value);
        const [result] = db.exec(query, options.bindings?.(input.value));
        if (result) render(result);
        $("status").textContent = result
          ? t(result.values.length + " ligne(s)", result.values.length + " row(s)")
          : t("Aucun résultat.", "No results.");
      } catch (error) {
        $("status").textContent = t("La requête a échoué.", "The query failed.");
        console.error(error);
      } finally {
        db.close();
      }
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
