import argparse
from collections import Counter
import re


def tokenize(text):
    return re.findall(r"[a-z]+(?:'[a-z]+)?", text.lower())


def main():
    parser = argparse.ArgumentParser(description="Classifier les avis IMDb.")
    parser.add_argument("--epochs", type=int, default=5)
    parser.add_argument("--limit", type=int, help="Nombre maximal d’avis par jeu.")
    args = parser.parse_args()
    if args.epochs < 1 or (args.limit is not None and args.limit < 1):
        parser.error("Les nombres d’époques et d’avis doivent être positifs.")

    import torch
    from datasets import load_dataset
    from torch import nn
    from torch.utils.data import DataLoader

    torch.manual_seed(42)
    dataset = load_dataset("stanfordnlp/imdb")
    train, test = dataset["train"], dataset["test"]
    if args.limit is not None:
        train = train.shuffle(seed=42).select(range(min(args.limit, len(train))))
        test = test.shuffle(seed=42).select(range(min(args.limit, len(test))))

    counts = Counter(token for review in train["text"] for token in tokenize(review))
    vocab = {token: index for index, (token, _) in enumerate(counts.most_common(20000), 1)}

    def encode(split):
        return [
            ([vocab.get(token, 0) for token in tokenize(review)[:400]] or [0], label)
            for review, label in zip(split["text"], split["label"])
        ]

    def collate(batch):
        words, labels = zip(*batch)
        offsets = torch.tensor([0, *(len(review) for review in words[:-1])]).cumsum(0)
        tokens = torch.tensor([token for review in words for token in review])
        return (tokens, offsets), torch.tensor(labels)

    train_loader = DataLoader(encode(train), batch_size=64, shuffle=True, collate_fn=collate)
    test_loader = DataLoader(encode(test), batch_size=64, collate_fn=collate)
    embedding = nn.EmbeddingBag(len(vocab) + 1, 64, mode="mean")
    classifier = nn.Sequential(nn.Linear(64, 32), nn.ReLU(), nn.Linear(32, 2))
    model = nn.ModuleList([embedding, classifier])
    optimizer = torch.optim.Adam(model.parameters(), lr=0.003)
    criterion = nn.CrossEntropyLoss()

    for epoch in range(args.epochs):
        model.train()
        loss_sum = 0.0
        for inputs, labels in train_loader:
            optimizer.zero_grad()
            loss = criterion(classifier(embedding(*inputs)), labels)
            loss.backward()
            optimizer.step()
            loss_sum += loss.item() * len(labels)
        print(f"Époque {epoch + 1} — perte : {loss_sum / len(train):.4f}")

    model.eval()
    with torch.inference_mode():
        correct = sum(
            (classifier(embedding(*inputs)).argmax(dim=1) == labels).sum().item()
            for inputs, labels in test_loader
        )
    print(f"Exactitude (test) : {correct / len(test):.2%}")


if __name__ == "__main__":
    main()
