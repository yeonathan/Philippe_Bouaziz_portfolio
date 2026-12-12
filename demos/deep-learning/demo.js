import {
  addNoise, clamp, classifyClothing, dense, forecast, prepare, reviewScores, ticketScores, unpack,
} from "./inference.js";

const params = new URLSearchParams(location.search);
const english = params.get("lang") === "en";
const t = (french, translation) => english ? translation : french;
const project = params.get("project");
const titles = {
  fashion: [t("Classification de vêtements", "Clothing image classification"),
    t("Choisissez une image de test Fashion-MNIST et lancez le réseau convolutif.",
      "Choose a Fashion-MNIST test image and run the convolutional network.")],
  imdb: [t("Analyse de sentiments", "Sentiment analysis"),
    t("Essayez un exemple ou saisissez un avis de film en anglais. Le modèle PyTorch utilise un vocabulaire réduit.",
      "Try a sample or enter a movie review in English. The PyTorch model uses a compact vocabulary.")],
  support: [t("Tri des tickets de support", "Support ticket triage"),
    t("Saisissez un ticket en français. Le réseau entraîné sur des tickets fictifs prédit l’équipe et l’urgence.",
      "Enter a ticket in French. The network trained on synthetic tickets predicts the team and urgency.")],
  forecast: [t("Prévision des ventes", "Sales forecasting"),
    t("Modifiez les ventes des 14 derniers jours et comparez la demande prévue au stock disponible. Entraînement sur historique fictif.",
      "Edit sales for the past 14 days and compare predicted demand with current stock. Trained on synthetic history.")],
  denoise: [t("Débruitage d’images", "Image denoising"),
    t("Ajoutez du bruit à un chiffre du jeu Digits et comparez l’entrée avec la reconstruction de l’autoencodeur.",
      "Add noise to a digit from Digits and compare the input with the autoencoder reconstruction.")],
};

const $ = (selector) => document.querySelector(selector);
const fields = $("#fields");
const form = $("#form");
const status = $("#status");
const output = $("#output");
const number = new Intl.NumberFormat(english ? "en" : "fr", { maximumFractionDigits: 2 });

function field(tag, id, label, attributes = {}) {
  const caption = document.createElement("label");
  const control = Object.assign(document.createElement(tag), attributes, { id });
  caption.htmlFor = id;
  caption.textContent = label;
  fields.append(caption, control);
  return control;
}

function selectExamples(examples, change, labels) {
  const select = field("select", "examples", t("Exemple", "Sample"));
  examples.forEach((_, index) => select.add(new Option(labels?.[index] ?? String(index + 1), index)));
  select.addEventListener("change", () => change(examples[select.selectedIndex]));
  change(examples[0]);
  return select;
}

function image(pixels, size, label) {
  const figure = document.createElement("figure");
  const caption = document.createElement("figcaption");
  const canvas = document.createElement("canvas");
  caption.textContent = label;
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  const frame = context.createImageData(size, size);
  pixels.forEach((value, index) => {
    const shade = Math.round(clamp(value) * 255);
    frame.data.set([shade, shade, shade, 255], 4 * index);
  });
  context.putImageData(frame, 0, 0);
  figure.append(canvas, caption);
  return figure;
}

function ranked(scores) {
  const max = Math.max(...scores);
  const weights = scores.map((score) => Math.exp(score - max));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return weights.map((weight, index) => ({
    index, percent: weight * 100 / total,
  })).sort((left, right) => right.percent - left.percent);
}

function showClassification(scores, labels, count) {
  const predictions = ranked(scores).slice(0, count);
  status.textContent = `${t("Prédiction", "Prediction")} · ${labels[predictions[0].index]}`;
  const list = document.createElement("ol");
  for (const { index, percent } of predictions) {
    const item = document.createElement("li");
    item.textContent = `${labels[index]} · ${number.format(percent)} %`;
    list.append(item);
  }
  output.append(list);
}

const setup = {
  fashion(model) {
    const names = t(
      ["T-shirt", "Pantalon", "Pull", "Robe", "Manteau", "Sandale", "Chemise", "Basket", "Sac", "Bottine"],
      ["T-shirt", "Trouser", "Pullover", "Dress", "Coat", "Sandal", "Shirt", "Sneaker", "Bag", "Ankle boot"],
    );
    const samples = model.examples.map(({ pixels, label }) => ({
      pixels: Float32Array.from(unpack(pixels), (value) => value / 255), label,
    }));
    let sample;
    const preview = document.createElement("div");
    selectExamples(samples, (value) => {
      sample = value;
      preview.replaceChildren(image(value.pixels, 28, t("Image de test", "Test image")));
    });
    fields.append(preview);
    return () => {
      showClassification(classifyClothing(sample.pixels, model), names, 3);
      const actual = document.createElement("p");
      actual.textContent = `${t("Classe réelle", "Actual class")} · ${names[sample.label]}`;
      output.append(actual);
    };
  },
  imdb(model) {
    const text = field("textarea", "review", t("Avis en anglais", "Review in English"), {
      required: true, maxLength: 5000, lang: "en",
    });
    selectExamples(model.examples, (sample) => { text.value = sample; });
    return () => {
      const scores = reviewScores(text.value, model);
      if (!scores) {
        status.textContent = t("Saisissez un avis en anglais avec des mots reconnus par le modèle.",
          "Enter an English review with words the model recognizes.");
        return;
      }
      showClassification(scores, t(["Négatif", "Positif"], ["Negative", "Positive"]), 2);
    };
  },
  support(model) {
    const text = field("textarea", "ticket", t("Ticket en français", "Ticket in French"), {
      required: true, maxLength: 5000, lang: "fr",
    });
    selectExamples(model.examples, (sample) => { text.value = sample; });
    return () => {
      const scores = ticketScores(text.value, model);
      if (!scores) {
        status.textContent = t("Revue manuelle requise. Aucun mot reconnu.",
          "Manual review required. No recognized words.");
        return;
      }
      const teams = t(["Accès", "Facturation", "Technique"], ["Access", "Billing", "Technical"]);
      const urgent = scores[4] > scores[3];
      status.textContent = `${teams[ranked(scores.slice(0, 3))[0].index]} · ${urgent ? t("Urgent", "Urgent") : t("Non urgent", "Not urgent")}`;
    };
  },
  forecast(model) {
    const history = field("textarea", "history", t("Ventes du jour le plus ancien au plus récent", "Sales from oldest to newest day"), {
      required: true, maxLength: 250,
    });
    const stock = field("input", "stock", t("Stock disponible", "Available stock"), {
      type: "number", min: "0", max: "100000", step: "1", required: true, value: "55",
    });
    selectExamples(model.examples, (sample) => { history.value = sample.join(", "); });
    return () => {
      const values = history.value.trim().split(/[\s,;]+/);
      if (values.length !== 14 || values.some((item) => !/^\d{1,6}$/.test(item) || Number(item) > 100000)) {
        status.textContent = t("Entrez exactement 14 nombres entiers de 0 à 100 000, séparés par des virgules.",
          "Enter exactly 14 integers from 0 to 100,000, separated by commas.");
        return;
      }
      const demand = forecast(values.map(Number), model);
      const risk = demand > stock.valueAsNumber;
      status.textContent = `${t("Demande prévue", "Predicted demand")} · ${number.format(demand)} ${t("unités", "units")}`;
      const message = document.createElement("p");
      message.textContent = risk ? t("Risque de rupture", "Stockout risk") : t("Stock suffisant", "Sufficient stock");
      output.append(message);
    };
  },
  denoise(model) {
    let original;
    selectExamples(model.examples, (sample) => { original = sample; });
    const noise = field("input", "noise", t("Intensité du bruit (%)", "Noise level (%)"), {
      type: "range", min: "0", max: "70", step: "5", value: "30",
    });
    const level = document.createElement("output");
    level.htmlFor = "noise";
    const showLevel = () => { level.value = `${noise.value} %`; };
    noise.addEventListener("input", showLevel);
    showLevel();
    fields.append(level);
    return () => {
      const noisy = addNoise(original, noise.valueAsNumber / 100);
      const restored = dense(noisy, model.layers).map(clamp);
      const comparison = document.createElement("div");
      comparison.className = "images";
      comparison.append(
        image(original, 8, t("Original", "Original")),
        image(noisy, 8, t("Avec bruit", "Noisy")),
        image(restored, 8, t("Reconstruit", "Reconstructed")),
      );
      const mse = (sample) => sample.reduce((total, pixel, index) =>
        total + (pixel - original[index]) ** 2, 0) / original.length;
      status.textContent = `${t("Erreur quadratique avant et après", "Mean squared error before and after")} · ${mse(noisy).toFixed(4)} → ${mse(restored).toFixed(4)}`;
      output.append(comparison);
    };
  },
};

async function start() {
  document.documentElement.lang = t("fr", "en");
  $("#back").textContent = t("← Retour aux projets Deep Learning", "← Back to Deep Learning projects");
  $("#back").href = t("../../#deep-learning", "../../index-en.html#deep-learning");
  $("#run").textContent = t("Lancer la démo", "Run the demo");
  $("#result-title").textContent = t("Résultat", "Result");
  status.textContent = t("Chargement du modèle…", "Loading the model…");
  if (!Object.hasOwn(titles, project)) {
    status.textContent = t("Choisissez une démo depuis les projets Deep Learning.", "Choose a demo from the Deep Learning projects.");
    return;
  }

  const [title, description] = titles[project];
  document.title = `${title} | Philippe Bouaziz`;
  $("h1").textContent = title;
  $("#description").textContent = description;
  const language = $("#language");
  language.href = `?project=${project}&lang=${t("en", "fr")}`;
  language.textContent = t("English", "Français");
  language.lang = t("en", "fr");
  language.hidden = false;

  try {
    const response = await fetch(`./${project}.json`);
    if (!response.ok) throw new Error(response.statusText);
    const run = setup[project](prepare(await response.json()));
    const reset = () => {
      status.textContent = "";
      output.replaceChildren();
    };
    form.addEventListener("input", reset);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      reset();
      run();
    });
    status.textContent = t("Lancez la démo pour afficher le résultat.", "Run the demo to show the result.");
    form.hidden = false;
  } catch (error) {
    status.textContent = t("Impossible de charger le modèle. Rechargez la page pour réessayer.",
      "The model could not load. Reload to retry.");
    console.error(error);
  }
}

start();
