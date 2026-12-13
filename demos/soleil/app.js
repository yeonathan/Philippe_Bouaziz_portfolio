import { measure, nearest, prepare, route, solar } from "./engine.js";
import { draw } from "./map.js";

const params = new URLSearchParams(location.search);
const english = params.get("lang") === "en";
const shade = params.get("mode") === "frais";
const settings = new URLSearchParams(params);
const t = (fr, en) => english ? en : fr;
const $ = (id) => document.getElementById(id);
const label = (id, fr, en) => { $(id).textContent = t(fr, en); };
const labels = [
  ["intro", "Comparez deux balades autour du canal Saint-Martin et voyez quelle part du chemin est au soleil.",
    "Compare two walks around Canal Saint-Martin and see how much of each route is in sunlight."],
  ["short-legend", "Trajet court", "Shortest route"],
  ["sun-legend", "Priorité au soleil", "Prefer sunlight"],
  ["shadow-legend", "Ombre des bâtiments", "Building shadows"],
  ["route-title", "Votre balade", "Your walk"],
  ["origin-label", "Départ", "From"],
  ["destination-label", "Arrivée", "To"],
  ["date-label", "Date", "Date"],
  ["time-label", "Heure à Paris", "Paris time"],
  ["run", "Calculer", "Calculate"],
  ["surprise", "Surprenez-moi", "Surprise me"],
  ["route-column", "Trajet", "Route"],
  ["distance-column", "Distance", "Distance"],
  ["sun-column", "Au soleil", "In sun"],
  ["status", "Chargement de la carte…", "Loading the map…"],
  ["method", "Estimations par ciel dégagé, à l’heure choisie. Les hauteurs manquantes sont estimées. Le calcul ne tient pas compte des arbres ni des fermetures temporaires.",
    "Clear-sky estimates at the selected time. Missing heights are estimated. Trees and temporary closures are outside the model."],
];
for (const words of labels) label(...words);
if (shade) {
  document.documentElement.classList.add("shade-mode");
  label("intro", "Repérez les rues à l’ombre des bâtiments et comparez deux balades autour du canal Saint-Martin.",
    "Find streets shaded by buildings and compare two walks around Canal Saint-Martin.");
  label("sun-legend", "Priorité à l’ombre", "Prefer shade");
  label("sun-column", "À l’ombre", "In shade");
  label("method", "L’ombre des bâtiments est estimée à l’heure choisie. Le modèle ne mesure pas la température et ne tient pas compte des arbres.",
    "Building shade is estimated at the selected time. The model does not measure temperature or account for trees.");
}
document.documentElement.lang = t("fr", "en");
$("back").href = t("../../#demos", "../../index-en.html#demos");
label("back", "← Démos", "← Demos");
label("language", "English", "Français");
settings.set("lang", t("en", "fr"));
$("language").href = "?" + settings.toString();
const alternate = document.createElement("a");
const alternateParams = new URLSearchParams(params);
if (shade) alternateParams.delete("mode");
else alternateParams.set("mode", "frais");
alternate.href = "?" + alternateParams.toString();
alternate.textContent = shade ? t("Paris au soleil", "Sunny walks in Paris") : t("Paris au frais", "Shaded walks in Paris");
$("language").before(alternate);
$("language").lang = t("en", "fr");
$("map").setAttribute("aria-label", t("Carte de Canal Saint-Martin avec ombres des bâtiments et deux itinéraires",
  "Canal Saint-Martin map with building shadows and two routes"));
const title = shade ? t("Paris au frais", "Shaded walks in Paris") : t("Paris au soleil", "Sunny walks in Paris");
document.querySelector("h1").textContent = title;
document.title = title + " | Philippe Bouaziz";

const spots = [
  [t("Quai de Valmy · nord", "Quai de Valmy · north"), 48.8749, 2.3628],
  [t("Quai de Jemmapes · centre", "Quai de Jemmapes · central"), 48.8718, 2.3656],
  [t("Canal · secteur sud", "Canal · south"), 48.8696, 2.3641],
  [t("Rue du Faubourg Saint-Martin", "Rue du Faubourg Saint-Martin"), 48.8722, 2.3594],
  [t("Rue Bichat · est", "Rue Bichat · east"), 48.8700, 2.3673],
];

const format = new Intl.NumberFormat(t("fr-FR", "en-GB"));
function minutesText(value) {
  return String(Math.floor(value / 60)).padStart(2, "0") + ":" + String(value % 60).padStart(2, "0");
}

function results(short, sunny) {
  const body = document.querySelector("tbody");
  body.replaceChildren();
  for (const [name, trip] of [[$("short-legend").textContent, short], [$("sun-legend").textContent, sunny]]) {
    const row = body.insertRow();
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = name;
    row.append(heading);
    row.insertCell().textContent = format.format(Math.round(trip.length)) + " m";
    row.insertCell().textContent = format.format(Math.round(100 * trip.sunny / trip.length)) + " %";
  }
  $("results").hidden = false;
  const gain = Math.round(sunny.sunny - short.sunny);
  const extra = Math.round(sunny.length - short.length);
  const gainText = format.format(gain);
  const extraText = format.format(extra);
  $("comparison").textContent = gain || extra
    ? shade
      ? t(`Environ ${gainText} m de plus à l’ombre pour ${extraText} m de marche en plus.`,
          `About ${gainText} m more in shade for ${extraText} m more walking.`)
      : t(`Sur le trajet soleil, environ ${format.format(gain)} m de plus au soleil pour ${format.format(extra)} m de marche en plus.`,
        `The sunlight route adds about ${format.format(gain)} m in the sun and ${format.format(extra)} m of walking.`)
    : t("Les deux options donnent la même distance et la même exposition.", "Both options give the same distance and sun exposure.");
}

async function start() {
  try {
    const response = await fetch("./quartier.json");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = prepare(await response.json());
    for (const [name, lat, lon] of spots) {
      const id = nearest(data, lat, lon);
      for (const select of [$("origin"), $("destination")]) select.add(new Option(name, id));
    }
    $("origin").selectedIndex = shade ? 0 : 1;
    $("destination").selectedIndex = shade ? 3 : 2;
    $("date").value = "2026-06-21";
    $("date").min = "2020-01-01";
    $("date").max = "2050-12-31";
    $("controls").hidden = false;
    let cachedKey;
    let fractions;
    $("time").addEventListener("input", () => { $("clock").value = minutesText(Number($("time").value)); });

    function run() {
      const from = Number($("origin").value);
      const to = Number($("destination").value);
      const minutes = Number($("time").value);
      const date = $("date").value;
      const sun = solar(date, minutes, data.lat, data.lon);
      $("sun").textContent = t("Hauteur du soleil", "Sun elevation") + " · " + Math.round(sun.elevation) + "°";
      if (from === to) {
        draw($("map"), data, sun);
        $("results").hidden = true;
        label("status", "Choisissez une arrivée différente du départ.", "Choose a destination different from your starting point.");
        return;
      }
      const key = date + "/" + minutes;
      if (cachedKey !== key) {
        const sunlight = measure(data, sun);
        fractions = shade ? sunlight.map((fraction) => 1 - fraction) : sunlight;
        cachedKey = key;
      }
      const short = route(data, from, to, fractions, 0);
      const preferred = route(data, from, to, fractions, 3);
      draw($("map"), data, sun, short, preferred, shade ? "#127a80" : "#e49a13");
      if (!short || !preferred) {
        $("results").hidden = true;
        label("status", "Aucun trajet dans le secteur entre ces points.", "No route in this area connects these points.");
        return;
      }
      $("status").textContent = sun.elevation <= 0
        ? t("Le soleil est sous l’horizon.", "The sun is below the horizon.")
        : "";
      results(short, preferred);
    }

    $("controls").addEventListener("submit", (event) => {
      event.preventDefault();
      run();
    });
    $("surprise").addEventListener("click", () => {
      const from = Math.floor(Math.random() * spots.length);
      const next = 1 + Math.floor(Math.random() * (spots.length - 1));
      $("origin").selectedIndex = from;
      $("destination").selectedIndex = (from + next) % spots.length;
      if ($("date").reportValidity()) run();
    });
    run();
  } catch (error) {
    label("status", "La carte n’a pas pu être chargée. Rechargez la page pour réessayer.",
      "The map could not load. Reload the page to retry.");
    console.error(error);
  }
}

start();
