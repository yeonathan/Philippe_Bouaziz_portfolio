export function unpack({ data, scale, bits }) {
  const bytes = Uint8Array.from(atob(data), (character) => character.charCodeAt(0));
  const view = new DataView(bytes.buffer);
  return bits === 8
    ? Float32Array.from(bytes, (_, index) => view.getInt8(index) * scale)
    : Float32Array.from({ length: bytes.length / 2 }, (_, index) => view.getInt16(index * 2, true) * scale);
}

export function dense(input, layers) {
  return layers.reduce((values, { weights, bias }, layer) => (
    bias.map((intercept, output) => {
      const sum = values.reduce((total, value, index) => total + value * weights[index * bias.length + output], intercept);
      return layer < layers.length - 1 ? Math.max(0, sum) : sum;
    })
  ), input);
}

function convolution(input, size, channels, { weights, bias }) {
  const width = size - 2;
  const filters = bias.length;
  const output = new Float32Array(width * width * filters);

  for (let row = 0; row < width; row++) {
    for (let column = 0; column < width; column++) {
      for (let filter = 0; filter < filters; filter++) {
        let sum = bias[filter];
        for (let y = 0; y < 3; y++) {
          for (let x = 0; x < 3; x++) {
            const pixel = ((row + y) * size + column + x) * channels;
            const kernel = (y * 3 + x) * channels;
            for (let channel = 0; channel < channels; channel++) {
              sum += input[pixel + channel] * weights[(kernel + channel) * filters + filter];
            }
          }
        }
        output[(row * width + column) * filters + filter] = Math.max(0, sum);
      }
    }
  }
  return output;
}

export function classifyClothing(pixels, model) {
  const [first, second] = model.convolutions;
  const channels = first.bias.length;
  const features = convolution(pixels, 28, 1, first);
  const pooled = new Float32Array(13 * 13 * channels);
  for (let row = 0; row < 13; row++) {
    for (let column = 0; column < 13; column++) {
      const origin = (row * 2 * 26 + column * 2) * channels;
      for (let channel = 0; channel < channels; channel++) {
        const offset = origin + channel;
        pooled[(row * 13 + column) * channels + channel] = Math.max(
          features[offset], features[offset + channels],
          features[offset + 26 * channels], features[offset + 27 * channels],
        );
      }
    }
  }
  const filtered = convolution(pooled, 13, channels, second);
  const averages = second.bias.map((_, channel) => {
    let total = 0;
    for (let i = channel; i < filtered.length; i += second.bias.length) total += filtered[i];
    return total / 121;
  });
  return dense(averages, model.layers);
}

export function reviewScores(review, model) {
  const words = review.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g)?.slice(0, 400) ?? [];
  const indices = words.map((word) => Object.hasOwn(model.vocabulary, word) ? model.vocabulary[word] : 0);
  if (!indices.some(Boolean)) return null;
  const averages = Array.from({ length: model.dimensions }, (_, column) =>
    indices.reduce((total, index) => total + model.embedding[index * model.dimensions + column], 0) / indices.length
  );
  return dense(averages, model.layers);
}

export function ticketScores(ticket, model) {
  const words = new Set(ticket.toLowerCase().match(/\p{L}+/gu) ?? []);
  const features = model.vocabulary.map((word) => Number(words.has(word)));
  return features.some(Boolean) ? dense(features, model.layers) : null;
}

export function forecast(history, model) {
  return Math.max(0, dense(history.map((value) => value / model.scale), model.layers)[0] * model.scale);
}

export function clamp(value) {
  return Math.max(0, Math.min(1, value));
}

export function addNoise(pixels, amount) {
  let seed = 42;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return (seed + 1) / 4294967297;
  };
  return pixels.map((pixel) => clamp(pixel + amount *
    Math.sqrt(-2 * Math.log(random())) * Math.cos(2 * Math.PI * random())));
}

export function prepare(model) {
  for (const layer of [...model.layers, ...(model.convolutions ?? [])]) {
    layer.weights = unpack(layer.weights);
  }
  if (model.embedding) model.embedding = unpack(model.embedding);
  return model;
}
