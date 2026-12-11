import argparse


def main():
    parser = argparse.ArgumentParser(description="Entraîner un CNN sur Fashion-MNIST.")
    parser.add_argument("--epochs", type=int, default=5)
    args = parser.parse_args()
    if args.epochs < 1:
        parser.error("--epochs doit être supérieur ou égal à 1")

    from tensorflow import keras

    keras.utils.set_random_seed(42)
    (train_images, train_labels), (test_images, test_labels) = (
        keras.datasets.fashion_mnist.load_data()
    )
    model = keras.Sequential([
        keras.Input(shape=(28, 28, 1)),
        keras.layers.Rescaling(1 / 255),
        keras.layers.Conv2D(32, 3, activation="relu"),
        keras.layers.MaxPooling2D(),
        keras.layers.Conv2D(64, 3, activation="relu"),
        keras.layers.GlobalAveragePooling2D(),
        keras.layers.Dense(10),
    ])
    model.compile(
        optimizer="adam",
        loss=keras.losses.SparseCategoricalCrossentropy(from_logits=True),
        metrics=["accuracy"],
    )
    model.fit(
        train_images[..., None], train_labels, epochs=args.epochs,
        batch_size=128, validation_split=0.1,
    )
    _, accuracy = model.evaluate(test_images[..., None], test_labels, verbose=0)
    print(f"Exactitude (test) : {accuracy:.2%}")


if __name__ == "__main__":
    main()
