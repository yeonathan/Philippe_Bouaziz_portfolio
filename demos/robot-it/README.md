# Robot-it · Humanoid movement practice

[English](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/robot-it/index.html?lang=en) · [Français](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/robot-it/index.html?lang=fr)

A planar humanoid imitates waving, alternating reaches and a synchronized squat. Use the orange teacher and mint learner to compare gestures. Replay does not modify weights or trajectories. Each exercise keeps its own 160-phase command sequence until reload or reset.

Le robot apprend un geste par répétition. La démonstration orange fournit les cibles des mains et du bassin. Après chaque cycle, les erreurs corrigent les commandes articulaires. Chaque tâche garde sa propre mémoire pendant la session.

## Iterative learning control

For each phase and arm, compute shoulder-relative hand position from shoulder angle a and elbow bend b using links of 30 and 28 cm. With Jacobian J, target error e and gain η, apply a damped least-squares correction.

    Δθ = η Jᵀ (J Jᵀ + 100 I)⁻¹ e

Clamp step length to 0.65 radians and enforce angle limits. Hip depth uses a scalar proportional correction. The legs illustrate the resulting depth. RMSE aggregates the two shoulder-relative hand distances and hip height error over 160 phases. A lower score measures imitation of a known target, without dynamics, balance, contact or generalization. CSV logs gain and error by repetition.

Run node verify.cjs. With gain 0.45, after 10 updates, errors for wave, reach and squat are approximately 0.565, 0.401 and 0.450 simulated cm. Playback speed does not affect a single update.

[Earlier grid Q-learning demo](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/robot-it/grid.html)

## [Guided workouts](workout.html?lang=en)

Choose mobility, full body or low impact. The animated coach uses articulated joint angles and timed rest intervals. Smaller movements reduce range and slow the demonstration. The coach counts its own cycles. No camera or body tracking is used.

[Even robots need to train](mirror.mp4) is a scripted mirror demonstration. The arm starts 32° below the target, moves into alignment and repeats the corrected raise. This clip illustrates feedback visually. The interactive learning lab computes its own updates separately.
