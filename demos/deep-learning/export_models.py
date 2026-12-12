"""Train the compact browser models and export their parameters to JSON."""

import argparse
import base64
import gzip
import json
from pathlib import Path
import random
import runpy
from statistics import mean

import numpy as np

HERE = Path(__file__).resolve().parent


def pack(array, bits=16):
    values = np.asarray(array, dtype=np.float32)
    limit = 2 ** (bits - 1) - 1
    scale = max(float(np.max(np.abs(values))) / limit, 1e-10)
    integers = np.rint(values / scale).astype("<i2" if bits == 16 else "i1")
    return {"data": base64.b64encode(integers.tobytes()).decode(), "scale": scale, "bits": bits}


def dense(weights, bias):
    return {"weights": pack(weights), "bias": np.asarray(bias).tolist()}


def torch_dense(model):
    from torch import nn
    return [dense(layer.weight.detach().T.numpy(), layer.bias.detach().numpy())
            for layer in model if isinstance(layer, nn.Linear)]


def save(name, payload):
    (HERE / f"{name}.json").write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )


def fashion(data):
    import os
    os.environ.setdefault("KERAS_BACKEND", "torch")
    from keras import Input, Sequential, layers, losses, utils

    def read(name, offset, shape):
        return np.frombuffer(gzip.decompress((data / (name + ".gz")).read_bytes()),
                             dtype=np.uint8, offset=offset).reshape(shape)

    utils.set_random_seed(42)
    train = read("train-images-idx3-ubyte", 16, (-1, 28, 28, 1))
    labels = read("train-labels-idx1-ubyte", 8, (-1,))
    test = read("t10k-images-idx3-ubyte", 16, (-1, 28, 28, 1))
    targets = read("t10k-labels-idx1-ubyte", 8, (-1,))
    model = Sequential([
        Input(shape=(28, 28, 1)), layers.Rescaling(1 / 255),
        layers.Conv2D(32, 3, activation="relu"), layers.MaxPooling2D(),
        layers.Conv2D(64, 3, activation="relu"), layers.GlobalAveragePooling2D(),
        layers.Dense(10),
    ])
    model.compile(optimizer="adam", loss=losses.SparseCategoricalCrossentropy(from_logits=True),
                  metrics=["accuracy"])
    model.fit(train, labels, epochs=3, batch_size=128, validation_split=0.1, verbose=2)
    picks = [int(np.flatnonzero(targets == label)[0]) for label in range(10)]
    predictions = model.predict(test[picks], verbose=0).argmax(axis=1)
    convolutions = []
    for layer in model.layers:
        if isinstance(layer, layers.Conv2D):
            weights, bias = layer.get_weights()
            convolutions.append(dense(weights, bias))
    save("fashion", {
        "convolutions": convolutions,
        "layers": [dense(*model.layers[-1].get_weights())],
        "examples": [{"label": i, "pixels": pack(test[pick], 8), "expected": int(predictions[i])}
                     for i, pick in enumerate(picks)],
    })


def imdb(data):
    import torch
    from torch import nn

    # The Keras archive contains the original IMDb train/test split and word IDs.
    # Keep a compact vocabulary for the browser and map rare words to index zero.
    word_index = json.loads((data / "imdb_word_index.json").read_text(encoding="utf-8"))
    vocabulary = {word: index for word, index in word_index.items() if index <= 3000}
    with np.load(data / "imdb.npz", allow_pickle=True) as archive:
        reviews, labels = archive["x_train"], archive["y_train"]

    def batch(indices):
        words = [[word if 1 <= word <= 3000 else 0 for word in reviews[i][:400]] or [0]
                 for i in indices]
        offsets = torch.tensor([0, *(len(review) for review in words[:-1])]).cumsum(0)
        return torch.tensor([word for review in words for word in review]), offsets

    embedding = nn.EmbeddingBag(3001, 16, mode="mean")
    model = nn.Sequential(nn.Linear(16, 32), nn.ReLU(), nn.Linear(32, 2))
    optimizer = torch.optim.Adam([*embedding.parameters(), *model.parameters()], lr=0.003)
    for epoch in range(8):
        order = np.random.default_rng(42 + epoch).permutation(len(labels))
        for indices in np.array_split(order, 196):
            optimizer.zero_grad()
            logits = model(embedding(*batch(indices)))
            nn.functional.cross_entropy(logits, torch.tensor(labels[indices])).backward()
            optimizer.step()
    samples = [
        "The acting was excellent and the story was moving. I loved this film.",
        "A boring movie with terrible acting. It was a complete waste of time.",
    ]
    import re
    with torch.inference_mode():
        expected = [
            int(model(embedding(torch.tensor([vocabulary.get(word, 0) for word in
                re.findall(r"[a-z]+(?:'[a-z]+)?", sample.lower())]), torch.tensor([0]))).argmax())
            for sample in samples
        ]
    save("imdb", {"vocabulary": vocabulary, "embedding": pack(embedding.weight.detach(), 8),
                  "dimensions": 16, "layers": torch_dense(model),
                  "examples": samples, "expected": expected})


def support(source):
    import torch
    from torch import nn

    project = runpy.run_path(str(source / "support-triage" / "main.py"))
    train = project["examples"](project["TRAIN_TOPICS"], project["TRAIN_STATUS"])
    tokenize, features = project["tokenize"], project["features"]
    vocabulary = sorted({word for message, _, _ in train for word in tokenize(message)})
    x = torch.tensor([features(message, vocabulary) for message, _, _ in train])
    teams = torch.tensor([team for _, team, _ in train])
    urgency = torch.tensor([urgent for _, _, urgent in train])
    model = nn.Sequential(nn.Linear(len(vocabulary), 48), nn.ReLU(), nn.Linear(48, 5))
    optimizer = torch.optim.Adam(model.parameters(), lr=0.02)
    for _ in range(100):
        optimizer.zero_grad()
        scores = model(x)
        loss = (nn.functional.cross_entropy(scores[:, :3], teams)
                + nn.functional.cross_entropy(scores[:, 3:], urgency))
        loss.backward()
        optimizer.step()
    examples = [next(message for message, team, urgent in train if team == i and urgent == i % 2)
                for i in range(3)]
    save("support", {"vocabulary": vocabulary, "layers": torch_dense(model), "examples": examples})


def forecast(source):
    import torch
    from torch import nn

    project = runpy.run_path(str(source / "sales-forecast" / "main.py"))
    values = project["demand_series"](None)
    window = project["WINDOW"]
    scale = max(1.0, mean(values))
    x = torch.tensor([values[i - window:i] for i in range(window, len(values))]) / scale
    y = torch.tensor(values[window:]) / scale
    model = nn.Sequential(nn.Linear(window, 32), nn.ReLU(), nn.Linear(32, 1))
    optimizer = torch.optim.Adam(model.parameters(), lr=0.01)
    for _ in range(120):
        optimizer.zero_grad()
        loss = nn.functional.smooth_l1_loss(model(x).squeeze(1), y)
        loss.backward()
        optimizer.step()
    with torch.inference_mode():
        expected = max(0.0, model(x.new_tensor(values[-window:]) / scale).item() * scale)
    save("forecast", {"scale": scale, "layers": torch_dense(model),
                      "examples": [values[-window:], values[-2 * window:-window]], "expected": expected})


def denoise():
    import sys

    projects = HERE.parents[1] / "portfolio-python" / "projets"
    sys.path.insert(0, str(projects))
    result = runpy.run_path(str(projects / "11_autoencodeur.py"))
    model = result["modele"]
    rng = random.Random(42)
    picks = rng.sample(range(len(result["test"])), 10)
    save("denoise", {
        "layers": [dense(weights, bias) for weights, bias in zip(model.coefs_, model.intercepts_)],
        "examples": [result["test"][i].tolist() for i in picks],
        "reference": {"input": result["test_bruite"][0].tolist(),
                      "output": result["reconstruction"][0].tolist()},
    })


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("project", choices=["fashion", "imdb", "support", "forecast", "denoise"])
    parser.add_argument("--data", type=Path, default=Path("data"))
    parser.add_argument("--source", type=Path, default=Path("deep-learning-projects"))
    args = parser.parse_args()
    if args.project == "denoise":
        denoise()
    else:
        import torch
        torch.set_num_threads(2)
        torch.manual_seed(42)
        if args.project in {"fashion", "imdb"}:
            {"fashion": fashion, "imdb": imdb}[args.project](args.data)
        else:
            {"support": support, "forecast": forecast}[args.project](args.source)
