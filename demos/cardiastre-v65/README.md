# Cardiastre V65 · Inverse coronary flow experiment

[English](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/cardiastre-v65/index.html?lang=en) · [Français](https://yeonathan.github.io/Philippe_Bouaziz_portfolio/demos/cardiastre-v65/index.html?lang=fr) · [V2 forward simulator and equations](../cardiastre-v2/README.md)

V65 implements the inverse PINN milestone directly. It does not imply completion of V3–64. Both waveforms are synthetic. No patient inference, ECG inversion or clinical validation.

## Try it / Expérience

Start with one flow point, switch to a flow waveform, then add outlet pressure. Keep the case and noise fixed. Reveal the original values and compare the number of near fits. CSV exports all 240 phases including the role of each point. Reset restores the default seeded case.

Essayez un seul point, puis le débit sur un cycle et enfin le débit avec pression de sortie. Gardez le même bruit et la même artère. Révélez les valeurs initiales pour vérifier la reconstruction. Une seule mesure peut admettre de nombreuses solutions. Ce jumeau est synthétique et sans usage diagnostique.

## Profiled inverse PINN

The V2 generator uses midpoint integration on 2,048 cells and bisection. The inverse routine receives only the noisy observations and known inlet waveform at 76 bpm. It never uses the hidden diameter or resistance as inputs. Noise is independent Gaussian with the same absolute standard deviation on both relative channels.

For each diameter loss s from 0 to 85% in one-point steps, the 48-unit fixed-feature PINN fits the two spatial loss functions by regularized least squares at 256 collocation points. See [physics](pinn.js) and [inverse search](inverse.js). The network weights are solved conditionally on s, then an outer grid search selects s and resistance R from 0.30 to 1.30 in steps of 0.01. This is a nested inverse problem, without joint gradient training.

    P_in = (R + F_s(1)) Q + G_s(1) Q²
    P_out = R Q
    J = sum (Q - Q_obs)² + sum (P_out - P_obs)²

The second term is used only in paired mode. Outlet pressure helps constrain R through the ratio P_out/Q. The fit uses index 0 or the 120 even indices. Odd indices measure flow RMSE on the same beat, not independent patients. Mint cells satisfy J − min J ≤ max(1e−8, 5.99 σ²), a sensitivity visualization inspired by the two-parameter likelihood ratio. No coverage guarantee applies, especially for a single observation, finite grid or model mismatch. Ties use the first grid point.

## Reproduction

Run node check.cjs in this folder. Tests use s = 15, 35, 55, 65, 75, 85% and R = 0.35, 0.70, 1.00, 1.25. All 24 clean paired cases recover the exact grid pair. At σ = 0.02 and seeds 1–5, 120 paired trials give mean absolute errors of 0.3333 percentage points and 0.00683 resistance units. Changing held-out measurements leaves the fit unchanged. The generator and estimator share the same idealized physiology and on-grid parameters. Real-world errors are unknown.

Default case (65%, R = 0.85, seed 65, σ = 0.02)

| Measurements | Estimated loss | R | Near fits | Held-out flow RMSE |
|---|---:|---:|---:|---:|
| First flow sample | 60% | 0.87 | 4033 | 0.08116 |
| Flow | 65% | 0.86 | 7 | 0.02119 |
| Flow and pressure | 65% | 0.86 | 2 | 0.02119 |

The pressure observations narrow the set of plausible pairs in this example even though the best estimate stays unchanged.
