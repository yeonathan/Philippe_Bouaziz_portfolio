# Robot-it

[English](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/robot-it/index.html?lang=en) · [Français](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/robot-it/index.html?lang=fr)

## Experiment / Expérience

Replay the first episode. Train in batches of 100 or loop one episode at a time. Compare the first exploratory attempt with a greedy test. Switching tasks preserves independent tables until the page reloads. Reset clears only the current task. CSV contains training episodes only. The chart displays the last 300 episodes, with a trailing average of up to 20 visible points.

Rejouez le premier essai, puis lancez trois séries de 100 répétitions. Le test choisit la meilleure action connue sans modifier la mémoire. Comparez les réussites, le nombre d’actions et les blocages. Les tâches ont chacune leur mémoire pour la durée de la page.

## Tabular Q-learning

State consists of cell and next checkpoint. Actions are north, east, south and west. A blocked move costs 3, an ordinary step costs 1. An intermediate target gives 10 and completion gives 30. Each episode starts at the same cell and stops after completion or 100 actions. The final reward has no bootstrap term on completion.

    Q(s,a) ← Q(s,a) + α [reward + 0.96 max Q(next,·) − Q(s,a)]
    ε = max(0.03, exploration × exp(−previous episodes / 90))

Default learning rate 0.32, initial exploration 0.8, pseudorandom seed 65. Ties use the first action. An episode is computed before animation. Replay and greedy tests leave learning and training randomness unchanged. Layouts are fixed, with automatic pickup and drop-off on entry. This demonstrates repeated practice in a simulator, without physical robot control or tests of transfer.

Run node check.cjs to reproduce the 300-episode checks. First exploratory episodes each took 100 actions. Greedy tests after training took 10, 14 and 27 actions respectively with zero blocked moves. These results describe one deterministic seed.
