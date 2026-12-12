export function prepareLayers(layers) {
  return layers.map(({ weights, bias }) => {
    const bytes = Uint8Array.from(atob(weights), (character) => character.charCodeAt(0));
    const view = new DataView(bytes.buffer);
    const coefficients = Float32Array.from(
      { length: bytes.length / 4 },
      (_, index) => view.getFloat32(4 * index, true),
    );
    return { coefficients, bias };
  });
}

export function predict(pixels, model, layers) {
  let values = pixels.map((pixel, index) => (pixel - model.mean[index]) / model.scale[index]);
  for (const [layerIndex, { coefficients, bias }] of layers.entries()) {
    values = bias.map((intercept, output) => {
      const total = values.reduce(
        (sum, value, input) => sum + value * coefficients[input * bias.length + output],
        intercept,
      );
      return layerIndex === layers.length - 1 ? total : Math.max(0, total);
    });
  }

  const max = Math.max(...values);
  const weights = values.map((value) => Math.exp(value - max));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  return model.classes.map((digit, index) => ({
    digit,
    probability: weights[index] / total,
  })).sort((first, second) => second.probability - first.probability);
}

async function start() {
  const english = document.documentElement.lang === "en";
  const grid = document.querySelector("#pixels");
  const status = document.querySelector("#status");
  const results = document.querySelector("#results");
  const example = document.querySelector("#example");
  const classify = document.querySelector("#classify");
  const clear = document.querySelector("#clear");
  const format = new Intl.NumberFormat(document.documentElement.lang, {
    style: "percent",
    maximumFractionDigits: 1,
  });
  const pixels = Array(64).fill(0);

  try {
    const response = await fetch("./modele.json");
    if (!response.ok) throw new Error(response.statusText);
    const model = await response.json();
    const layers = prepareLayers(model.layers);

    function refresh() {
      for (const [index, cell] of Array.from(grid.children).entries()) {
        const shade = Math.round(255 * (1 - pixels[index] / 16));
        cell.style.backgroundColor = `rgb(${shade} ${shade} ${shade})`;
        cell.setAttribute("aria-pressed", String(pixels[index] > 0));
      }
      classify.disabled = !pixels.some(Boolean);
      status.textContent = "";
      results.replaceChildren();
    }

    for (const index of pixels.keys()) {
      const cell = document.createElement("button");
      cell.type = "button";
      const row = Math.floor(index / 8) + 1;
      const column = index % 8 + 1;
      cell.setAttribute("aria-label", english ? `Row ${row}, column ${column}` : `Ligne ${row}, colonne ${column}`);
      cell.addEventListener("click", () => {
        pixels[index] = pixels[index] ? 0 : 16;
        refresh();
      });
      grid.append(cell);
    }

    for (const { label } of model.examples) {
      example.add(new Option(String(label), String(label)));
    }

    example.addEventListener("change", () => {
      const selected = model.examples.find(({ label }) => String(label) === example.value);
      pixels.splice(0, pixels.length, ...(selected?.pixels ?? Array(64).fill(0)));
      refresh();
    });

    clear.addEventListener("click", () => {
      example.value = "";
      pixels.fill(0);
      refresh();
    });

    classify.addEventListener("click", () => {
      const predictions = predict(pixels, model, layers);
      status.textContent = english
        ? `Predicted digit: ${predictions[0].digit}`
        : `Chiffre prédit : ${predictions[0].digit}`;
      results.replaceChildren(...predictions.slice(0, 3).map(({ digit, probability }) => {
        const item = document.createElement("li");
        item.textContent = `${digit} — ${format.format(probability)}`;
        return item;
      }));
    });

    example.disabled = false;
    clear.disabled = false;
    example.value = String(model.examples[0].label);
    example.dispatchEvent(new Event("change"));
  } catch (error) {
    status.textContent = english ? "The model could not load. Reload to retry." : "Impossible de charger le modèle. Rechargez la page pour réessayer.";
    console.error(error);
  }
}

if (typeof document !== "undefined") start();
